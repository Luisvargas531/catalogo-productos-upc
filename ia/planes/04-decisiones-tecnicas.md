# 04 · Registro de decisiones técnicas (ADR resumido)

Cada decisión indica quién la tomó:
- **Candidato**: la decidió explícitamente el candidato, en respuesta a una pregunta del agente (ver `ia/prompts/01-decisiones-del-candidato.md`).
- **Agente**: decisión autónoma del agente de IA (Claude Code). El candidato debe revisarla antes de la defensa.

---

## Contexto general: requisitos que contradicen buenas prácticas

Al analizar el PDF, el agente identificó requisitos que, aplicados literalmente, introducen vulnerabilidades o contradicen otras reglas del mismo documento. El agente presentó tres alternativas al candidato (cumplimiento literal, cumplimiento literal con banderas de seguridad, o enfoque híbrido). **El candidato eligió el enfoque híbrido**: se respeta el *contrato* de la API que el evaluador probará (rutas, parámetros y ubicación del token), pero se rechazan las partes que solo aportan riesgo. Cada desviación se documenta abajo.

| Requisito del PDF | Riesgo | Tratamiento | DT |
|---|---|---|---|
| Contraseña legible desde la BD | Robo de credenciales ante cualquier fuga; reutilización de contraseñas | Hash bcrypt; soporte **restablece** contraseñas en lugar de leerlas | DT-06 |
| El Front envía `JWT_SECRET` (`NEXT_PUBLIC_…`) y la API firma con el secreto recibido | Cualquiera lee el secreto en el bundle JS y **falsifica tokens admin**; la API firmaría con secretos arbitrarios | El secreto vive solo en el servidor; `X-Jwt-Secret` se ignora | DT-12 |
| Token sin expiración | Token robado válido para siempre, sin revocación | `expiresIn` configurable (`JWT_EXPIRES_IN`, valor del `.env.example` entregado: 1h) | DT-13 |
| 401 que indica si el usuario existe o si la contraseña es incorrecta | Enumeración de usuarios | 401 con mensaje genérico | DT-07 |
| Errores inesperados con el mensaje técnico completo | Divulgación de SQL, rutas y versiones | 500 genérico con `errorId`; detalle completo en el log del servidor | DT-10 |
| El Front envía DateAdded/AddedBy/UpdatedDate/ModifiedBy | Auditoría falsificable por el cliente | El servidor fija la auditoría desde el token y su reloj | DT-08 |
| Eliminar con `GET /products/:id/delete` | GET con efectos secundarios: prefetch, rastreadores o cachés pueden borrar datos; un GET no tiene body donde enviar el token | `DELETE /products/:id`; la ruta GET responde 405 explicando la alternativa | DT-09 |
| CORS desde cualquier origen | Bajo riesgo real (no hay cookies), pero innecesario | Origen permitido configurable (`CORS_ORIGIN`, por defecto el Front) | DT-11 |
| "Cargar todas las filas tal como vienen" y "UPC único" | Contradicción: el CSV contiene UPC duplicados e inválidos | Staging de todas las filas + productos solo válidos | DT-05 |
| UPC como campo numérico | Se pierden los ceros a la izquierda (fila Id 102: `010433218194`) | `bigint` + formateo a 12 dígitos al leer | DT-04 |

Se **conservan** (contrato con el evaluador), documentando el riesgo: `GET /auth/login` con credenciales en query string (DT-16), token en `localStorage` (DT-14), token en el body de las mutaciones (DT-15) y `.env` versionado (DT-17).

---

## DT-01 · ORM: TypeORM — *Agente*
- **Contexto:** el PDF deja libre el ORM; se exigen modelo reproducible y migraciones.
- **Alternativas:** Prisma, TypeORM, Knex/SQL puro.
- **Decisión:** TypeORM 0.3 con `@nestjs/typeorm`, migraciones escritas a mano en SQL (`QueryRunner.query`).
- **Justificación:** integración nativa con el contenedor de dependencias de Nest (`@InjectRepository`). Las migraciones en SQL explícito permiten controlar exactamente la FK compuesta, los CHECK y los índices.
- **Ventajas:** un solo lenguaje y una sola herramienta; transacciones con `DataSource.transaction`.
- **Limitaciones:** TypeORM tiene menor seguridad de tipos que Prisma en consultas complejas.
- **Impacto:** `synchronize: false` siempre; el esquema solo cambia mediante migraciones.

## DT-02 · Estructura modular por dominio — *Agente*
- **Decisión:** módulos `database`, `auth`, `users`, `catalog` (categorías y subcategorías), `products`, `load` (carga CSV), `health`, más `common` (filtro de excepciones y utilidades de fecha y UPC).
- **Justificación:** separa responsabilidades sin sobreingeniería: no hay CQRS, repositorios propios ni microservicios.
- **Impacto:** los controladores solo traducen HTTP; la lógica vive en los servicios.

## DT-03 · Claves naturales y FK compuesta — *Agente*
- **Contexto:** RN-003 exige que la subcategoría pertenezca a la categoría.
- **Alternativas:** (a) validar solo en el servicio; (b) guardar en el producto solo la subcategoría (la categoría se deriva); (c) guardar ambas con FK compuesta.
- **Decisión:** `categories(code PK)`, `subcategories(code PK, category_code FK, UNIQUE(category_code, code))`, `products(category_code, subcategory_code)` con **FK compuesta** a `subcategories(category_code, code)`.
- **Justificación:** la base de datos hace imposible un producto con una combinación incoherente aunque haya un error en el código. El servicio valida antes para devolver un 400 legible.
- **Limitaciones:** hay redundancia de `category_code` en `products`, controlada por la FK compuesta.

## DT-04 · UpcCode como `bigint` — *Agente*
- **Contexto:** HU-01 pide un campo numérico; el UPC-A puede empezar por 0.
- **Decisión:** columna `bigint` con `CHECK (upc_code BETWEEN 0 AND 999999999999)` y `UNIQUE`. La API **recibe y devuelve un string de 12 dígitos** (`/^\d{12}$/`) y convierte en la frontera con `padStart(12,'0')`.
- **Justificación:** se cumple la nota (numérico, 8 bytes, índice entero). Como la longitud es fija, el cero inicial se reconstruye sin ambigüedad. Se usa un string en JSON porque 12 dígitos caben en `Number`, pero así el contrato muestra los ceros.
- **Limitaciones:** no se valida el dígito verificador de UPC-A (no lo exige el PDF).

## DT-05 · Carga CSV con staging y rechazos — *Candidato* (opción recomendada por el agente)
- **Contexto:** el CSV trae 120 filas con anomalías deliberadas: fila duplicada (Id 2), UPC duplicado (Id 9 y 101), UPC de 11 dígitos, en notación científica, con letra `O` o con espacios, códigos en minúsculas, campos vacíos, subcategoría de otra categoría, fecha 30‑feb, fecha `dd/mm/yyyy`, `UpdatedDate < DateAdded`, coma sin comillas e Id fuente repetido (50).
- **Alternativas:** (a) relajar restricciones para meter todo en `products`; (b) cargar solo las filas válidas y descartar el resto; (c) staging + rechazos.
- **Decisión (c):** todas las filas crudas se guardan en `product_import_rows` (número de línea, contenido original, estado `LOADED` / `DUPLICATE` / `REJECTED` y motivo). Solo las válidas pasan a `products`.
- **Normalización segura** (no adivina datos): `trim` de espacios y códigos en mayúsculas. **No** se rellenan UPC cortos, no se corrige `O`→`0`, no se infiere la categoría vacía y no se reinterpretan fechas ambiguas.
- **Duplicados:** gana la primera aparición del UPC; las siguientes quedan `DUPLICATE` con la línea de referencia.
- **Idempotencia:** staging con `ON CONFLICT (line_number) DO UPDATE` y productos con `ON CONFLICT (upc_code) DO NOTHING` (una recarga **no** sobrescribe ediciones hechas desde la aplicación). Todo ocurre en una transacción.
- **Justificación:** se cumplen a la vez "no perder ningún registro" y "UPC único / subcategoría coherente". Las filas rechazadas quedan auditables para que el negocio las corrija.

## DT-06 · Contraseñas con bcrypt — *Candidato* (enfoque híbrido)
- **Contexto:** el PDF pide que soporte pueda leer la contraseña desde la BD.
- **Decisión:** `bcrypt` con costo 10. El proceso de soporte correcto es restablecer la contraseña (volver a ejecutar la carga restablece las credenciales documentadas).
- **Justificación:** OWASP ASVS V2.4. Las contraseñas legibles exponen a todos los usuarios ante cualquier fuga.

## DT-07 · 401 genérico en login — *Candidato* (enfoque híbrido)
- **Decisión:** `401 "Usuario o contraseña incorrectos"` en ambos casos. Además se compara el hash aunque el usuario no exista, para no filtrar información por tiempo de respuesta.

## DT-08 · Auditoría definida por el servidor — *Candidato* (enfoque híbrido)
- **Decisión:** al crear, `dateAdded = updatedDate = now()` y `addedBy = modifiedBy = username del token`. Al editar, se actualizan `updatedDate` y `modifiedBy`. El DTO **acepta** los cuatro campos (para no romper un cliente que los envíe, como pide HU-02 #7) y valida su formato, pero el servicio no los usa. El formulario los muestra en modo solo lectura.

## DT-09 · Eliminación con `DELETE /products/:id` — *Candidato* (enfoque híbrido)
- **Decisión:** `DELETE /products/:id` con `{ token }` en el body (también acepta el Bearer) → 204. `GET /products/:id/delete` responde **405** con un mensaje que indica usar DELETE.
- **Justificación:** RFC 9110 define GET como método seguro. Next.js hace prefetch de `<Link>`, así que un enlace de borrado podría eliminar productos solo por mostrarse. Además, un GET no lleva body, lo que contradice la regla del token en el body.

## DT-10 · Manejo de errores — *Candidato* (enfoque híbrido)
- **Decisión:** filtro global `AllExceptionsFilter`. Las `HttpException` devuelven `{ statusCode, error, message, path, timestamp }`. Los errores inesperados devuelven 500 con `{ message: "Error interno…", errorId }`; el stack completo se registra en el log del servidor con el mismo `errorId`. Los errores de Postgres conocidos se traducen: `23505` → 409.
- **Justificación:** soporte identifica el error con `errorId` (objetivo de HU-02 #10) sin exponer detalles internos.

## DT-11 · CORS configurable — *Candidato* (enfoque híbrido)
- **Decisión:** `CORS_ORIGIN` (por defecto `http://localhost:3001`). Con `CORS_ORIGIN=*` se habilita el comportamiento literal del PDF. Como la autenticación no usa cookies, `*` no expone sesiones; aun así, se prefiere el mínimo privilegio.

## DT-12 · Secreto JWT solo en el servidor — *Candidato* (enfoque híbrido)
- **Decisión:** la API firma y valida con `JWT_SECRET` de su entorno. El header `X-Jwt-Secret` se ignora y el Front no lo envía. No existe `NEXT_PUBLIC_JWT_SECRET`.
- **Justificación:** con el diseño del PDF, cualquier persona podría enviar su propio secreto, firmar `{"role":"admin"}` y obtener acceso total. La API también fija `algorithms: ['HS256']` al verificar (evita `alg: none` y la confusión de algoritmos).

## DT-13 · Expiración del token — *Candidato* (enfoque híbrido)
- **Decisión:** `JWT_EXPIRES_IN` (1h, como el `.env.example` entregado por la empresa). El Front detecta 401, limpia la sesión y redirige al login con el aviso "sesión expirada".

## DT-14 · Token en localStorage — *Agente* (se conserva el requisito)
- **Riesgo:** cualquier XSS puede leer el token.
- **Mitigación:** React escapa la salida; no se usa `dangerouslySetInnerHTML`; el token expira (DT-13).
- **Alternativa no elegida:** cookie `HttpOnly` + `SameSite`. Es la opción preferible en producción, pero contradice un requisito explícito ("debe").

## DT-15 · Token en el body para mutaciones — *Agente* (se conserva el requisito)
- **Decisión:** el `JwtAuthGuard` toma el token de `Authorization: Bearer` y, si no está, de `body.token` en POST/PUT/PATCH/DELETE. Después de leerlo lo **elimina** del body, para que no llegue al DTO ni a los logs de la aplicación.

## DT-16 · Login por GET con query string — *Agente* (se conserva el requisito)
- **Riesgo:** las credenciales quedan en los logs de acceso, proxies y el historial del navegador.
- **Mitigación:** el Front lo invoca con `fetch` (no navega a la URL) y la API no registra URLs con query string. Recomendación documentada: `POST /auth/login`.

## DT-17 · `.env` versionado — *Agente* (se conserva el requisito)
- **Decisión:** se versionan `.env`, `backend/.env` y `frontend/.env.local` con **valores exclusivamente locales** (las credenciales de Postgres del compose entregado y un `JWT_SECRET` de desarrollo). No contienen secretos reales.

## DT-18 · Carga como comando CLI — *Agente*
- **Decisión:** `npm run load` crea un contexto Nest sin servidor HTTP (`NestFactory.createApplicationContext`) y reutiliza `LoadService`. No se expone `POST /load`.
- **Justificación:** el PDF permite script, comando o endpoint. Un endpoint sin token permitiría a cualquiera disparar escrituras masivas.

## DT-19 · Front: Next.js App Router con componentes cliente — *Agente*
- **Decisión:** como el token vive en localStorage (solo accesible en el navegador), las páginas protegidas son componentes cliente. El acceso a la API está centralizado en `src/lib/api.ts` y la sesión en un `AuthProvider`.

## DT-20 · Inventario publicado — *Agente*
- **Decisión:** se versionan `docker-compose.yml`, `.env.example` y `data/productos.csv`, copiados byte a byte (SHA-256 verificado). **No** se publica el PDF de la prueba: es material de la empresa y no es necesario para ejecutar la solución.
