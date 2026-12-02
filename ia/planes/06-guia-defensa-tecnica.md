# 06 · Guía para la defensa técnica

Material de estudio para el candidato. Todo lo que se afirma aquí corresponde al código del repositorio; las rutas indican qué archivo leer. Tiempo sugerido de estudio: 60–90 min.

---

## 1. Arquitectura en un minuto

- **Monorepo** con `backend/` (NestJS 11), `frontend/` (Next.js 15), `data/`, `docker-compose.yml` (entregado, sin cambios) e `ia/`.
- **Backend modular por dominio:** `auth`, `users`, `catalog`, `products`, `load`, `health` y `common`. Los controladores solo traducen HTTP; las reglas viven en los servicios.
- **Persistencia:** TypeORM con `synchronize: false`; el esquema solo cambia con migraciones SQL (`backend/src/database/migrations/1764630000000-InitialSchema.ts`).
- **Front:** componentes cliente (el token está en `localStorage`, que solo existe en el navegador), con un único cliente HTTP (`frontend/src/lib/api.ts`) y un `AuthProvider` para la sesión.

## 2. Flujo completo de una petición: `POST /products`

1. `ProductForm.onSubmit` (`frontend/src/components/ProductForm.tsx`) valida los campos, consulta el listado para detectar un UPC duplicado (HU-02 #5) y llama a `api.createProduct`.
2. `request()` en `frontend/src/lib/api.ts` serializa `{ ...input, token }` (token en el body, como pide el PDF).
3. La request entra a Nest. Express parsea el JSON; si está mal formado, responde 400.
4. **Guards globales**, en el orden registrado en `backend/src/app.module.ts`:
   - `JwtAuthGuard` (`auth/jwt-auth.guard.ts`) toma el token del header Bearer o de `body.token`, **lo borra del body**, lo verifica con `algorithms: ['HS256']` y adjunta `request.user`. Si falla, responde 401.
   - `RolesGuard` (`auth/roles.guard.ts`) lee `@Roles('admin')`; si el rol es manager, responde 403.
5. **Pipes:** el `ValidationPipe` global (`app.setup.ts`) aplica `whitelist`, `forbidNonWhitelisted`, `transform` y `stopAtFirstError` sobre `ProductInputDto` (`products/dto/product.dto.ts`). Los errores salen como 400 con `errors` por campo.
6. **Controller** `ProductsController.create`: recibe el DTO y `@CurrentUser()`.
7. **Servicio** `ProductsService.create`:
   - `assertClassification`: verifica que la categoría exista, que la subcategoría exista y que pertenezca a esa categoría (400 si no).
   - `assertUpcAvailable`: 409 si el UPC ya existe.
   - Fija la auditoría a partir del token y del reloj del servidor, y luego `save`.
8. **BD:** la FK compuesta, el `UNIQUE(upc_code)` y los `CHECK` son la última barrera. Si dos requests compiten, el `23505` se traduce a 409 en el filtro.
9. **Respuesta:** 201 con `toResponse()` (UPC de 12 dígitos y fechas `YYYY-MM-DDTHH:mm:ssZ`). Cualquier excepción pasa por `AllExceptionsFilter` (`common/filters/all-exceptions.filter.ts`).
10. El Front navega a `/products?saved=created` y recarga el listado desde la API.

## 3. Ciclo de vida de la autenticación

| Paso | Dónde | Detalle |
|---|---|---|
| Login | `auth/auth.controller.ts` → `AuthService.login` | `GET /auth/login?username&password`. `bcrypt.compare` contra el hash; si el usuario no existe, compara contra `DUMMY_HASH` para que el tiempo de respuesta no lo delate |
| Firma | `auth/auth.module.ts` | `JwtModule` con `secret` = `JWT_SECRET` del entorno, `algorithm: 'HS256'` y `expiresIn` = `JWT_EXPIRES_IN` (1h). Payload: `{ sub, username, role, iat, exp }` |
| Almacenamiento | `frontend/src/lib/session.ts` | `localStorage['upc.accessToken']`. Los claims se decodifican **solo para la UI**; la autoridad siempre es la API |
| Envío | `frontend/src/lib/api.ts` | GET → `Authorization: Bearer`; POST/PUT/DELETE → `body.token` |
| Validación | `auth/jwt-auth.guard.ts` | Verifica firma, algoritmo y expiración |
| Expiración | `AuthProvider` + `onUnauthorized` | Cualquier 401 limpia la sesión y redirige a `/login?expired=1` |
| Logout | `AuthProvider.logout` | Borra el token y redirige al login. No hay revocación en el servidor (JWT sin estado) |

## 4. Modelo de datos

- Tablas: `categories(code)` → `subcategories(code, category_code)` → `products(..., category_code, subcategory_code)`. Además `users` y `product_import_rows`.
- **¿Por qué la FK es compuesta?** La regla "la subcategoría pertenece a la categoría" queda garantizada por la BD, no solo por el código. Para referenciar `(category_code, code)` se requiere `UNIQUE (category_code, code)` en `subcategories`.
- **UPC `bigint`:** cumple la nota del PDF (numérico). El cero inicial se recupera con `padStart(12,'0')` en el transformer de la entidad (`products/product.entity.ts`) porque la longitud es fija. La API usa un string para que el contrato muestre los 12 dígitos.
- **`timestamp(0) with time zone`:** precisión de segundos, igual que el formato exigido; Postgres guarda en UTC.
- **Ids que saltan (p. ej. 217):** `INSERT … ON CONFLICT DO NOTHING` consume valores de la secuencia aunque no inserte. Es normal y no afecta la integridad.

## 5. Carga inicial (`backend/src/load/`)

- `csv-row.validator.ts` es una función pura y fácil de probar. `load.service.ts` contiene la transacción. `load.cli.ts` es el comando (`NestFactory.createApplicationContext`, sin servidor HTTP).
- Parser `csv-parse` con `relax_column_count` (para detectar filas con columnas de más) y `raw`/`info` (para guardar la fila original y su número de línea).
- **Idempotencia:**
  - staging: `ON CONFLICT (line_number) DO UPDATE`;
  - productos: `ON CONFLICT (upc_code) DO NOTHING`, que no pisa ediciones;
  - usuarios: `ON CONFLICT (username) DO UPDATE`, que restablece las credenciales documentadas.
- Resultado: 120 filas → 108 LOADED, 2 DUPLICATE (líneas 11 y 17), 10 REJECTED.

## 6. DTOs, validación y errores

- **Doble validación:** el Front valida para dar una respuesta rápida (`ProductForm.validate`); la API es la autoridad (DTO); la BD es la última barrera (constraints).
- **Orden de los decoradores:** class-validator los evalúa de abajo hacia arriba. Con `stopAtFirstError`, `@IsNotEmpty` va al final para que "es obligatorio" se reporte primero. Este error se encontró en las pruebas (commit `5976075`).
- **Formato de error uniforme:** `{ statusCode, error, message, errors?, errorId?, path, timestamp }`.
- **Códigos:** 400 validación o regla · 401 autenticación · 403 rol · 404 inexistente · 405 GET delete · 409 UPC duplicado · 500 inesperado con `errorId` · 503 health con la BD caída.

## 7. Decisiones de seguridad (el tema más probable de la defensa)

Cada desviación del PDF: qué pide, qué riesgo trae y qué se hizo. La tabla está en `04-decisiones-tecnicas.md` y en el README. La idea central que conviene transmitir:

> "Respeté el contrato que el evaluador va a probar (rutas, parámetros, token en el body, localStorage), pero no implementé las partes cuyo único efecto es abrir una vulnerabilidad. La más grave era que la API firmara con el secreto enviado por el cliente: cualquiera podría generar un token de admin. Cada desviación está documentada, y la mayoría se puede revertir por configuración (por ejemplo, `CORS_ORIGIN=*`)."

## 8. Estrategia de pruebas

| Capa | Herramienta | Qué cubre | Archivo |
|---|---|---|---|
| Unitarias | Jest | DTO (incluido PATCH), ProductsService (PUT y PATCH), AuthService, guards, filtro de errores, health, validador CSV | `backend/src/**/*.spec.ts` (53) |
| Integración | Jest + Supertest + BD real | Carga idempotente, integridad, 401/403/400/409, CRUD, PATCH, alias GET delete, TTL de 12 h | `backend/test/app.e2e-spec.ts` (19) |
| HTTP manual | curl | 54 escenarios (incluido el contrato literal X-Jwt-Secret), incluidos tokens falsificados y `alg: none` | `ia/evidencias/api-smoke.sh` |
| Navegador | Playwright (Edge) | Flujos completos de admin y manager, sesión, responsive, Front desde 127.0.0.1 | `frontend/e2e/catalog.spec.ts` (8) |

## 9. Limitaciones y mejoras futuras

- **Limitaciones:** sin revocación de tokens; paginación solo en el cliente; no se valida el dígito verificador de UPC-A; dependencias de compilación con avisos de `npm audit` (requieren versiones mayores); la API y el Front no están contenerizados.
- **Mejoras:**
  - login por `POST` y token en una cookie `HttpOnly` + `SameSite`;
  - refresh tokens con revocación;
  - paginación y búsqueda en el servidor (índice por descripción);
  - Swagger/OpenAPI;
  - Dockerfile de la API con `/health` como healthcheck;
  - CI con lint, pruebas y auditoría;
  - pantalla de soporte para corregir filas rechazadas del CSV.

## 10. Uso real de la IA (sea transparente)

- Claude Code (Opus 5.5) generó el plan, el código, las pruebas y la documentación a partir de su prompt maestro.
- Usted decidió las 4 cuestiones consultadas (seguridad híbrida, staging del CSV, repositorio y ubicación).
- Las pruebas detectaron errores de la IA (mensajes de validación, `NaN`, redirección de sesión expirada) y se corrigieron.
- **Antes de la defensa, recorra los archivos de la sección 11 y practique el cambio en vivo de la sección 12.**

---

## 11. Preguntas probables y respuestas

**1. ¿Por qué NestJS se organiza en módulos y cómo está organizado el suyo?**
Cada módulo encapsula un dominio y declara qué exporta. `ProductsModule` importa `CatalogModule` porque `ProductsService` necesita `CatalogService` para validar la clasificación. `AuthModule` es `@Global` para que los guards globales accedan a `JwtService`. → `backend/src/app.module.ts`, `products/products.module.ts`, `auth/auth.module.ts`.

**2. ¿Diferencia entre guard, pipe, interceptor y filter? ¿Cuáles usó?**
El orden en Nest es middleware → guards → interceptors → pipes → handler → filters (ante una excepción). Se usaron guards (`JwtAuthGuard`, `RolesGuard`), pipes (`ValidationPipe` global, `ParseIdPipe`) y un filter (`AllExceptionsFilter`); no se necesitaron interceptors. → `app.module.ts`, `app.setup.ts`.

**3. ¿Cómo se registran los guards globales y por qué importa el orden?**
Con `APP_GUARD` en `AppModule`, en orden: primero `JwtAuthGuard` (401) y luego `RolesGuard` (403). Si fuera al revés, `RolesGuard` no tendría `request.user`. Por eso un manager recibe 403 incluso sobre un id inexistente: la autorización ocurre antes que la lógica. → `app.module.ts`.

**4. ¿Cómo hace públicos el login y `/health` si el guard es global?**
Con el decorador `@Public()` (`SetMetadata(IS_PUBLIC_KEY, true)`); el guard consulta el `Reflector` y deja pasar la request. → `auth/decorators.ts`, `auth/jwt-auth.guard.ts`.

**5. El PDF dice que la API debe firmar con el `X-Jwt-Secret` que envía el Front. ¿Por qué no lo hizo?**
Porque ese secreto viajaría en el bundle JS (`NEXT_PUBLIC_…`) y en cada request: cualquiera podría firmar `{"role":"admin"}` con su propio secreto y la API lo aceptaría. Es una escalada de privilegios trivial. La prueba "Token firmado con otro secreto → 401" lo demuestra. → DT-12, `ia/evidencias/03-pruebas-api.md`.

**6. ¿Qué es HS256 y por qué fija `algorithms: ['HS256']` al verificar?**
HMAC-SHA256: firma simétrica con un secreto compartido. Fijar el algoritmo evita aceptar `alg: none` o confusiones de algoritmo (por ejemplo, un token RS256 verificado como HMAC). Probado con un token `alg: none` → 401. → `jwt-auth.guard.ts`, `auth.module.ts`.

**7. ¿Por qué el token expira si el PDF pide que no?**
Un token sin expiración no se puede invalidar: si se roba de `localStorage` (por un XSS), vale para siempre. Se configura con `JWT_EXPIRES_IN`. **12 h** es el valor de evaluación, autorizado tras la auditoría para que la sesión no se corte durante la revisión o la defensa; inicialmente era 1 h. En producción se usaría algo más corto (p. ej. 15 min + refresh token con revocación). El Front maneja la expiración con redirección y aviso. → DT-13 / DT-13b, `auth.module.ts`, `AuthProvider.tsx`.

**8. ¿Por qué bcrypt si soporte necesita leer la contraseña?**
Guardar contraseñas recuperables expone a todos los usuarios ante cualquier fuga, y muchas personas reutilizan contraseñas. El proceso correcto es restablecerlas; en este proyecto `npm run load` restablece las credenciales documentadas. → DT-06, `load/load.service.ts` (`seedUsers`).

**9. ¿Cómo evita la enumeración de usuarios?**
Mismo 401 y mismo mensaje para "usuario no existe" y "contraseña incorrecta". Además, si el usuario no existe se compara contra un hash ficticio (`DUMMY_HASH`) con el mismo costo, para igualar los tiempos. → `auth/auth.service.ts`.

**10. ¿Por qué el token va en el body en las mutaciones y cómo lo maneja sin romper el DTO?**
Es un requisito del PDF. El guard lee `body.token` (solo en POST, PUT, PATCH y DELETE) y **lo elimina** del body. Así `forbidNonWhitelisted` no lo rechaza y el token no llega al servicio ni a los logs. También se acepta el Bearer, como en cualquier cliente de API. → `jwt-auth.guard.ts` (`extractToken`), `guards.spec.ts`.

**11. ¿Cómo implementó `GET /products/:id/delete` si GET debería ser seguro?**
Primero lo rechacé (405, DT-09): GET es un método seguro según RFC 9110, y un enlace de borrado podría dispararse por prefetch o por un rastreador. La auditoría mostró que una prueba basada en la tabla §9 fallaría, y además que el riesgo no aplica a un GET **autenticado por header**: sin cookies no hay CSRF, y un prefetch o un rastreador sin token recibe 401. Por eso el candidato autorizó un **alias de compatibilidad** con estas condiciones: exige Bearer y `@Roles('admin')`, reutiliza `ProductsService.remove` (sin duplicar lógica), envía `Cache-Control: no-store`, y el Front sigue eliminando con `DELETE` desde un botón. Conviene decirlo explícitamente: existe solo por el contrato y no es la práctica REST recomendada. → `products.controller.ts` (`removeViaGet`), DT-09b.

**12. ¿Cómo garantiza que el UPC sea único? ¿Qué pasa con dos requests simultáneas?**
Tres niveles: el aviso del Front (que consulta el listado), la verificación en el servicio (`assertUpcAvailable` → 409) y el `UNIQUE (upc_code)` de la BD. Ante una carrera, la segunda inserción falla con `23505` y el filtro la traduce a 409. → `products.service.ts`, `all-exceptions.filter.ts`.

**13. ¿Por qué guardó el UPC como `bigint` si un UPC puede empezar con 0?**
El PDF pide un campo numérico (8 bytes frente a ~13 de un `char(12)`, con índice entero). Como el UPC siempre tiene 12 dígitos, el cero se reconstruye sin ambigüedad (`010433218194` ↔ 10433218194). El transformer de la entidad rellena con ceros al leer y la API trabaja con strings. → `product.entity.ts`, `common/utils/format.ts`.

**14. El CSV dice "cargar todas las filas tal como vienen", pero hay UPC duplicados. ¿Qué hizo?**
Ambas reglas se cumplen: las 120 filas quedan en `product_import_rows` con su texto original, estado y motivo (nada se pierde), y solo las válidas llegan a `products`. No se "adivinan" datos: por ejemplo, el UPC `10433218194` (11 dígitos) no se rellena, porque eso lo convertiría en duplicado de otro producto. → `load/csv-row.validator.ts`, DT-05.

**15. ¿Cómo es idempotente la carga?**
Hay `ON CONFLICT` en cada `INSERT` y todo corre en una transacción. En la segunda ejecución: 0 nuevos y los mismos totales. Se verifica en la prueba e2e "es idempotente". → `load.service.ts`, `test/app.e2e-spec.ts`.

**16. ¿Por qué los campos de auditoría los fija el servidor si el formulario los envía?**
Si el cliente los decide, cualquiera puede escribir `addedBy: "otro"` o fechas falsas. El DTO los acepta y valida su formato (compatibilidad con HU-02 #7), pero el servicio usa el usuario del token y la hora del servidor. Probado con `addedBy: "hacker"` → se guarda `admin@prueba.local`. → `products.service.ts`, DT-08.

**17. ¿Cómo devuelve las fechas en el formato exacto `YYYY-MM-DDTHH:mm:ssZ`?**
Columnas `timestamp(0)` (sin milisegundos) y `toIsoUtc()`, que quita `.000` de `toISOString()`. Para el CSV, `parseIsoUtcStrict` rechaza fechas inexistentes, como el 30‑feb, que JS desplazaría al 2 de marzo. → `common/utils/format.ts`.

**18. ¿Qué pasa ante un error inesperado? El PDF pide devolver el detalle técnico completo.**
Se responde 500 con un `errorId` (UUID) y un mensaje genérico. El stack y el detalle se registran en el log del servidor con el mismo `errorId`, así soporte lo encuentra sin exponer SQL ni rutas al cliente. → `all-exceptions.filter.ts`, `all-exceptions.filter.spec.ts`.

**19. ¿Por qué validar en el Front si la API ya valida?**
La validación del Front es UX (respuesta inmediata, sin un viaje a la red). La seguridad la da la API, porque cualquiera puede llamarla con curl. El Front además muestra los errores 400 y 409 de la API junto a cada campo. → `ProductForm.tsx`.

**20. ¿Cómo funciona la selección dependiente Categoría → SubCategoría?**
Un `useEffect` que depende de `values.categoryCode` consulta `/categories/:code/subcategories` (con una bandera `cancelled` para evitar condiciones de carrera). La función `set()` limpia `subCategoryCode` cuando cambia la categoría. → `ProductForm.tsx`.

**21. ¿Cómo protege las rutas del Front y oculta acciones al manager?**
`app/products/layout.tsx` redirige al login si no hay sesión. Los botones Nuevo, Editar y Eliminar se renderizan solo con `role === 'admin'`, y `AdminOnly` protege `/new` y `/edit`. Es solo UX: la autorización real está en la API (403). → `components/AdminOnly.tsx`, `app/products/page.tsx`.

**22. ¿Qué bug encontró Playwright?**
Ante un 401, `logout('expired')` redirigía a `/login?expired=1`, pero inmediatamente el layout protegido detectaba "sin sesión" y redirigía a `/login`, con lo que se perdía el aviso. Se resolvió con `loginPath` en el contexto, que el layout respeta. → commit `3f8c15c`, `AuthProvider.tsx`.

**23. ¿Por qué `localStorage` si es vulnerable a XSS?**
El PDF lo exige. Mitigaciones: React escapa la salida, no se usa `dangerouslySetInnerHTML` y el token expira. En producción se usaría una cookie `HttpOnly` + `SameSite` (y se evitaría guardar el JWT en JS). → DT-14, `lib/session.ts`.

**24. ¿Por qué migraciones escritas a mano y no `synchronize: true`?**
`synchronize` puede alterar o borrar columnas en producción sin control. Las migraciones son versionadas, revisables y reversibles (`down`). Además, permiten declarar exactamente la FK compuesta y los `CHECK`. → `database/migrations/…InitialSchema.ts`, `database/data-source.ts`.

**25. ¿Cómo comprobó que el proyecto funciona desde cero?**
Clon limpio + BD vacía aislada + los comandos del README: migración, carga, build, lint, 40 unitarias (hoy 46), 12 e2e, 44 escenarios curl y 7 Playwright, todos aprobados. Al final, `git status` del clon estaba limpio. → `ia/evidencias/07-validacion-desde-cero.md`.

**26. ¿Por qué cambió CORS a `*`? ¿No es inseguro?**
El PDF lo pide y, con el origen restringido, el Front fallaba si se abría desde `127.0.0.1` o desde la IP de red (hallazgo A-01 de la auditoría). El wildcard es peligroso cuando se combina con credenciales del navegador (cookies). Aquí `credentials: false` y el token viaja en `Authorization` o en el body: otro sitio no puede usar la sesión del usuario porque el navegador no adjunta el token automáticamente. Sigue siendo restringible por configuración. Nota de honestidad: la restricción original fue una decisión mía (del agente), no del candidato, y la documentación inicial la atribuía mal. → `app.setup.ts`, DT-11 / DT-11b.

**27. ¿Cuál es la diferencia entre PUT y PATCH en su API?**
PUT reemplaza todos los campos editables y exige los obligatorios (`ProductInputDto`). PATCH usa `PartialType(ProductInputDto)`: mismos validadores, todos opcionales. Un campo omitido conserva su valor, uno enviado vacío da 400, y no enviar ningún campo editable también da 400. Ambos pasan por `applyChanges`, con las mismas reglas: clasificación (400), UPC único (409) y auditoría. → `products.service.ts` (`patch`, `applyChanges`), DT-21.

**28. Exactamente, ¿qué difiere del contrato `X-Jwt-Secret`?**
El PDF pide que el Front envíe el secreto en cada request y que la API firme y valide **con el secreto recibido**. La implementación firma y valida con `JWT_SECRET` del servidor e ignora el header; el Front no lo envía. Verificado: un token emitido no valida con el secreto que envió el cliente, y un token que el cliente firma con su propio secreto recibe 401 (`ia/evidencias/09`, TP-78/79). Riesgo del diseño literal: el secreto quedaría en el bundle JS (`NEXT_PUBLIC_…`) y en cada request, y cualquiera podría firmar `{"role":"admin"}`. No existe una variante literal segura: si el Front envía el secreto real, el secreto es público.

**29. ¿Qué encontró la auditoría previa a la publicación y qué hizo con eso?**
18 hallazgos (0 críticos, 4 altos). El cumplimiento literal era 75,5 %, no el ~97 % que sugería la matriz, porque esta contaba las desviaciones como validadas. Se corrigieron CORS, el alias GET, PATCH, la expiración (12 h), las vulnerabilidades de producción (overrides compatibles), la atribución incorrecta de una decisión y la anonimización. Se ratificaron bcrypt, el secreto solo en el servidor, el 401 genérico y el 500 con `errorId`. El literal subió a 81,6 % (40/49). → `ia/planes/07-auditoria-final.md`, `08-validacion-release-candidate.md`.

**30. ¿Por qué no agregó una pantalla para las filas rechazadas del CSV?**
El PDF exige "no perder ningún registro" (HU-01 #3) y un "resumen con la cantidad de registros cargados" (HU-01 #4), pero no exige consultar los rechazados; tampoco aparece en §9. Las 120 filas están en `product_import_rows` con su estado y motivo, y `npm run load` imprime el detalle. Agregar una pantalla sería funcionalidad no solicitada (DT-24).

## 12. Ensayo del "cambio en vivo"

Cambios probables y dónde hacerlos:

| Cambio pedido | Pasos |
|---|---|
| Hacer obligatoria `upcDescription` | `product.dto.ts`: reemplazar `@IsOptional()` por `@IsNotEmpty({ message: 'upcDescription es obligatorio' })`. Agregar la regla en `ProductForm.validate`. Opcional: migración con `ALTER COLUMN … SET NOT NULL` (el CSV tiene una fila con descripción vacía, la línea del Id 111) |
| Nuevo campo (p. ej. `price`) | Nueva migración (en `backend/`: `npx typeorm migration:create src/database/migrations/AddPrice`, verificado; luego `npm run migration:run`), columna en `product.entity.ts`, DTO, `toResponse`, formulario y tabla |
| Endpoint `GET /subcategories/:code/products` | Método en `CatalogService` usando la relación `products` de `SubCategory`, más una ruta en un controller |
| Permitir que el manager cree | Cambiar `@Roles('admin')` por `@Roles('admin', 'manager')` en `products.controller.ts`, y ajustar `AdminOnly` e `isAdmin` en el Front |
| Búsqueda en el servidor | `GET /products?q=` con `ILike` en `ProductsService.findAll` |
| Restringir CORS a orígenes concretos | `CORS_ORIGIN=http://localhost:3001,http://127.0.0.1:3001` en `.env` (sin tocar código) |

Ciclo recomendado para el cambio en vivo: editar → `npm run build` → `npm test` → probar con curl o en el navegador → commit `feat(...)`.
