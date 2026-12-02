| VALIDADO | `.env`, `frontend/.env.local` (DT-17) || VALIDADO | TP-65 || VALIDADO | `ia/` || VALIDADO | `git log` (>30 commits Conventional Commits) || VALIDADO | tsconfig estricto en ambos proyectos || VALIDADO | E7 || VALIDADO | TP-06 (`bigint`) || VALIDADO · DESVIADO (DT-12, DT-13) | TP-12; secreto solo en el servidor y token con expiración || VALIDADO | TP-01 || VALIDADO | SHA-256 idéntico al original (`01-migracion-inicial.md`) || VALIDADO | Next.js 15 / React 19 (E7) || VALIDADO | NestJS 11 (E7) || VALIDADO · DESVIADO (DT-06) | TP-58 (bcrypt) || VALIDADO | Lint sin errores; módulos por dominio (E7) || VALIDADO · DESVIADO (DT-10) | TP-60: `errorId` en la respuesta, detalle en el log || VALIDADO | TP-41, formato uniforme (E3) || VALIDADO · DESVIADO (DT-11) | TP-61; `CORS_ORIGIN=*` habilita cualquier origen || VALIDADO | Contrato JSON (E3) || VALIDADO | TP-40 || VALIDADO | TP-21, TP-53 || VALIDADO | TP-07, TP-30 || VALIDADO · DESVIADO (DT-05) | Todas las filas se conservan en staging; solo las válidas llegan a `products` || VALIDADO | TP-04 || VALIDADO | TP-08, TP-33, TP-34 || VALIDADO | TP-31, TP-32, TP-49 || VALIDADO | TP-28, TP-29, TP-48 || VALIDADO | TP-50 || VALIDADO | TP-42, TP-43. No se agregó como healthcheck del compose para no modificarlo || VALIDADO | Jest: 46 unitarias + 12 e2e (E5) || VALIDADO | TP-49, TP-51 (errores 400/409 junto al campo) || VALIDADO | TP-53 || VALIDADO | TP-22, TP-23 || VALIDADO | TP-52 || VALIDADO · DESVIADO (DT-08) | TP-51; el Front envía la auditoría y la API la fija desde el token (TP-35) || VALIDADO | TP-50 || VALIDADO | TP-49 || VALIDADO | TP-48 || VALIDADO | TP-47 || VALIDADO | TP-46, captura 02 || VALIDADO | TP-54 || VALIDADO | TP-45, TP-55 || VALIDADO | TP-44 || VALIDADO | TP-39 || VALIDADO | TP-39 || VALIDADO · DESVIADO (DT-09) | TP-37 (DELETE), TP-38 (GET → 405) || VALIDADO | TP-36 (PUT; PATCH no implementado) || VALIDADO | TP-35 || VALIDADO | TP-26, TP-27 || VALIDADO | TP-25 || VALIDADO | TP-24 || VALIDADO | TP-21 || VALIDADO | TP-16 a TP-20 || VALIDADO · DESVIADO (DT-07) | TP-13, TP-14: 401 con mensaje genérico (no indica cuál campo falló) || VALIDADO | TP-12 || VALIDADO | TP-05 || VALIDADO | TP-04 || VALIDADO | TP-02 (resumen del comando) || VALIDADO | TP-03: 120/120 filas en `product_import_rows` || VALIDADO | TP-02, TP-10 (`npm run load`) || VALIDADO | FK compuesta NOT NULL (migración); TP-11 || VALIDADO | TP-11; entidades `Category`/`SubCategory`/`Product` con relaciones |# 01 · Matriz de trazabilidad de requisitos

Fuente oficial: `PruebaTecnica_Productos_UPC.pdf` v1.0 (26-nov-2026), `README.md`, `docker-compose.yml`, `.env.example` y `data/productos.csv` del paquete del candidato.

Abreviaturas de fuente: **PDF §n** (sección del PDF), **HU-xx #n** (historia y criterio de aceptación), **CSV** (análisis del archivo de datos).

Estados: PENDIENTE · EN PROGRESO · IMPLEMENTADO · VALIDADO · DESVIADO (se cumple el objetivo de negocio de otra forma, por una razón de seguridad o de integridad documentada en `04-decisiones-tecnicas.md`).

> Estado consolidado el 2026-12-01 hacia las 17:25 CST. Los identificadores TP-xx remiten a `05-plan-pruebas.md`. "DESVIADO" significa que el objetivo de negocio se cumple, pero con un tratamiento distinto al literal del PDF por decisión del candidato (ver `04-decisiones-tecnicas.md`).

## Matriz contractual v2 (vigente): PDF como única fuente de verdad

Recalculada el 2026-12-01 a las ~20:20 CST, después de las correcciones autorizadas (prompt 03). Parte de los 51 requisitos de la auditoría (`07-auditoria-final.md` §4) y del texto literal del PDF; no usa el README ni la matriz histórica.

Estados:
- **CL** cumplido literalmente;
- **CA** cumplido mediante implementación alternativa (el objetivo se cumple de otra forma);
- **CP** cumplido parcialmente;
- **IN** incumplido (decisión deliberada, documentada);
- **NA** no aplica;
- **PE** pendiente de entrega.

| # | Requisito (fuente PDF) | Grupo | Estado | Evidencia / nota |
|---|---|---|---|---|
| 1 | Categoría → subcategorías; subcategoría → productos y categoría (HU-01 #1) | Oblig. | CL | Relaciones + FK; e2e de integridad |
| 2 | Producto en una sola subcategoría (HU-01 #2) | Oblig. | CL | FK NOT NULL |
| 3 | Cargar todas las filas tal como vienen (HU-01 #3) | Oblig. | CA | 120/120 en `product_import_rows`; 108 en el catálogo (UPC único impide las 120; DT-05, DT-24) |
| 4 | Resumen con conteos (HU-01 #4) | Oblig. | CL | `npm run load` |
| 5 | Carga idempotente (HU-01 #5) | Oblig. | CL | e2e + regresión (0 nuevos) |
| 6 | Usuarios admin y manager (HU-01 #6) | Oblig. | CL | e2e login |
| 7 | Modelo con migraciones (DoD HU-01) | Oblig. | CL | `migration:show` |
| 8 | Carga con un comando documentado (DoD HU-01) | Oblig. | CL | README |
| 9 | UpcCode numérico (nota HU-01) | Oblig. | CL | `bigint` |
| 10 | Endpoint de carga sin token (si existe) | — | NA | Se implementó como comando |
| 11 | Tabla con 6 columnas y todos los productos del catálogo (HU-02 #1) | Oblig. | CL | Playwright |
| 12 | Detalle (HU-02 #2) | Oblig. | CL | Playwright |
| 13 | 404 al consultar, editar o eliminar un id inexistente (HU-02 #3) | Oblig. | CL | e2e (GET, PUT, PATCH, DELETE y alias) |
| 14 | Obligatorios validados en el Front y en la API con 400 (HU-02 #4, §6) | Oblig. | CL | e2e + Playwright |
| 15 | Aviso de UPC duplicado revisando el listado completo (HU-02 #5) | Oblig. | CL | Playwright |
| 16 | Listas de valores existentes y subcategoría de la categoría elegida (HU-02 #6) | Oblig. | CL | Playwright |
| 17 | El formulario envía DateAdded, AddedBy… "tal como los ve" (HU-02 #7) | Oblig. | CA | Se envían; el servidor los fija desde el token (DT-08) |
| 18 | Eliminar con confirmación (HU-02 #8) | Oblig. | CL | Playwright |
| 19 | Token en el body al crear, editar y eliminar (HU-02 #9, §7) | Oblig. | CL | e2e |
| 20 | 500 con el mensaje técnico completo (HU-02 #10) | Oblig. | CA | `errorId` + detalle en el log (DT-10, ratificado) |
| 21 | Fechas UTC ISO al recibir y devolver (§4) | Oblig. | CL | e2e |
| 22 | JWT HS256 con rol, firmado con el secreto enviado por el Front (HU-03 #1) | Oblig. | CP | HS256 + rol ✓; secreto del Front ✗ (DT-12, ratificado) |
| 23 | 401 que indica usuario inexistente o contraseña incorrecta (HU-03 #2) | Oblig. | CA | 401 ✓, mensaje genérico (DT-07, ratificado) |
| 24 | 401 sin token o con token inválido (HU-03 #3) | Oblig. | CL | e2e + unitarias |
| 25 | localStorage + el Front envía el token **y X-Jwt-Secret** (HU-03 #4) | Oblig. | CP | localStorage y token ✓; X-Jwt-Secret ✗ (DT-12) |
| 26 | Manager → 403 (HU-03 #5, HU-04 #4) | Oblig. | CL | e2e (POST, PUT, PATCH, DELETE y alias) |
| 27 | Logout (HU-03 #6) | Oblig. | CL | Playwright |
| 28 | El token no expira (DoD HU-03) | Oblig. | IN | 12 h configurable (DT-13b, autorizado) |
| 29 | Contraseña legible desde la BD (§7) | Oblig. | IN | bcrypt (DT-06, ratificado) |
| 30 | CORS desde cualquier origen (nota HU-03) | Oblig. | CL | `CORS_ORIGIN=*` (DT-11b); Playwright desde 127.0.0.1 |
| 31 | GET con Authorization: Bearer (§7) | Oblig. | CL | e2e |
| 32 | Listado para el manager (HU-04 #1) | Oblig. | CL | Playwright |
| 33 | Detalle para el manager (HU-04 #2) | Oblig. | CL | Playwright |
| 34 | Manager sin opciones de crear, editar ni eliminar (HU-04 #3) | Oblig. | CL | Playwright |
| 35 | Permisos aplicados en la API (DoD HU-04) | Oblig. | CL | e2e |
| 36 | `GET /products`, `GET /products/:id` (§9) | Oblig. | CL | e2e |
| 37 | `POST /products` (§9) | Oblig. | CL | e2e 201 |
| 38 | `PUT / PATCH /products/:id` (§9) | Oblig. | CL | PUT total + PATCH parcial (DT-21) |
| 39 | `GET /products/:id/delete` (§9) | Oblig. | CL | Alias autenticado (DT-09b). Nota: el PDF pide el token en el body al eliminar, pero un GET no tiene body; se usa Bearer, como en el resto de GET |
| 40 | `GET /categories`, `/categories/:code/subcategories` (§9) | Oblig. | CL | Smoke + Front |
| 41 | UpcCode único (§6) | Oblig. | CL | e2e 409 |
| 42 | Subcategoría pertenece a la categoría (§6) | Oblig. | CL | e2e 400 + FK compuesta |
| 43 | Carga sin duplicar (§6) | Oblig. | CL | = 5 |
| 44 | Stack NestJS + Next.js + PostgreSQL con el compose entregado (§3) | Oblig. | CL | SHA-256 idéntico |
| 45 | Repositorio público sin invitación (§10) | Public. | CL | https://github.com/Luisvargas531/catalogo-productos-upc. Verificado sin sesión (HTTP 200, API: `private: false`), 48/48 commits, `main` local = remoto. Publicado el 2026-12-01 a las 21:04 CST |
| 46 | Historial incremental con mensajes claros (§10) | Public. | CL | Conventional Commits, uno por unidad lógica |
| 47 | Carpeta `ia/` (§10) | Public. | CL | Prompts 00–03, planes 01–08, conversación, evidencias |
| 48 | README completo + `.env` incluido (§10) | Public. | CL | Comandos verificados |
| 49 | HU-E1: Jest con comando documentado | Extra | CL | 53 unitarias + 19 e2e |
| 50 | HU-E2: `/health` + healthcheck en docker-compose | Extra | CP | Endpoint ✓; compose ✗ (A-11) |
| 51 | HU-E3: subcategorías dependientes | Extra | CL | Playwright |

### Resultados (denominadores explícitos)

Totales (actualizados tras la publicación verificada, 21:04 CST): CL 41 · CA 4 · CP 3 · IN 2 · NA 1 · PE 0. Al pasar el requisito 45 de PE a CL, el denominador general sube de 49 a 50.

| Medida | Denominador | Cálculo | Resultado |
|---|---|---|---|
| 1. Cumplimiento contractual **literal** | 50 requisitos verificables (51 − 1 NA) | CL / 50 = 41/50 | **82,0 %** (antes de publicar: 40/49 = 81,6 %) |
| 2. Cumplimiento del **objetivo funcional** | 50 | (CL + CA) / 50 = 45/50 | **90,0 %** (antes de publicar: 89,8 %) |
| 3. Requisitos **obligatorios** (filas 1–44 sin la NA) | 43 | literal: 35/43 · funcional: 39/43 | **81,4 %** literal · **90,7 %** funcional |
| 4. Requisitos **adicionales** (HU-E1 a HU-E3) | 3 | CL 2/3; CP cuenta 0 | **66,7 %** (83,3 % si el parcial cuenta ½) |
| 5. Requisitos de **publicación** (45–48) | 4 | CL 4/4 | **100 %** (repositorio público verificado). El envío del correo de entrega corresponde al candidato y no se contabiliza |

Reglas aplicadas:
- Un requisito con cualquier desviación **no** cuenta como literal.
- CP e IN no suman en ninguna medida (salvo la variante "½" indicada).
- Antes de las correcciones el literal era 37/49 = **75,5 %** (auditoría). Las filas 30, 38 y 39 pasaron a CL. La matriz histórica de abajo sobrestimaba (~97 %) porque contaba las desviaciones como VALIDADO.

Las 5 filas restantes que no son CL ni CA (22, 25, 28, 29 y 50) son decisiones **ratificadas por el candidato** por seguridad (22, 25, 28 y 29) o un extra que exige contenerizar la API (50).

---

## Matriz inicial (histórica, IDs internos)

> Se conserva como registro de la planificación. **Su columna Estado está superada por la matriz v2 de arriba.**


## Requisitos funcionales

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RF-001 | Modelo Categoría 1‑N SubCategoría 1‑N Producto navegable en ambos sentidos | PDF §5, HU-01 #1 | Must | BD / backend | Desde una categoría se obtienen sus subcategorías; desde una subcategoría, sus productos y su categoría | VALIDADO | TP-11; entidades `Category`/`SubCategory`/`Product` con relaciones |
| RF-002 | Un producto pertenece a una sola subcategoría | HU-01 #2 | Must | BD | FK no nula `products → subcategories` | VALIDADO | FK compuesta NOT NULL (migración); TP-11 |
| RF-003 | Carga inicial desde `data/productos.csv` que crea categorías, subcategorías y productos | PDF §6, HU-01 #3 | Must | backend (comando) | Comando documentado procesa las 120 filas del CSV | VALIDADO | TP-02, TP-10 (`npm run load`) |
| RF-004 | Ninguna fila del CSV se pierde | HU-01 #3, PDF §6 | Must | BD staging | Las 120 filas quedan registradas (cargadas o rechazadas con motivo) | VALIDADO | TP-03: 120/120 filas en `product_import_rows` |
| RF-005 | Resumen de la carga con cantidades de categorías, subcategorías y productos | HU-01 #4 | Must | backend | La salida del comando muestra los conteos | VALIDADO | TP-02 (resumen del comando) |
| RF-006 | Carga idempotente | HU-01 #5, PDF §6 | Must | backend / BD | Segunda ejecución no cambia los conteos | VALIDADO | TP-04 |
| RF-007 | La carga crea los usuarios admin y manager | HU-01 #6, PDF §7 | Must | backend | Ambos pueden iniciar sesión tras la carga | VALIDADO | TP-05 |
| RF-008 | `GET /auth/login?username=&password=` devuelve `{ accessToken }` | PDF §7, HU-03 #1 | Must | auth | 200 con JWT HS256 que incluye el rol | VALIDADO | TP-12 |
| RF-009 | Credenciales inválidas → 401 | HU-03 #2 | Must | auth | 401 con mensaje (ver DT-07) | VALIDADO · DESVIADO (DT-07) | TP-13, TP-14: 401 con mensaje genérico (no indica cuál campo falló) |
| RF-010 | Endpoints de productos y categorías exigen token válido → 401 | PDF §7, HU-03 #3 | Must | guards | Sin token, token alterado o expirado → 401 | VALIDADO | TP-16 a TP-20 |
| RF-011 | Rol manager no puede crear/editar/eliminar → 403 | PDF §7, HU-03 #5, HU-04 #4 | Must | guards | 403 en POST/PUT/DELETE con token manager | VALIDADO | TP-21 |
| RF-012 | `GET /products` lista todos los productos | PDF §9, HU-02 #1 | Must | products | Lista con descripción, UPC, categoría, subcategoría y fechas | VALIDADO | TP-24 |
| RF-013 | `GET /products/:id` detalle completo | HU-02 #2, HU-04 #2 | Must | products | 200 con todos los campos | VALIDADO | TP-25 |
| RF-014 | Id inexistente en consultar/editar/eliminar → 404 con mensaje claro | HU-02 #3 | Must | products | 404 | VALIDADO | TP-26, TP-27 |
| RF-015 | `POST /products` crea un producto | PDF §9 | Must | products | 201 | VALIDADO | TP-35 |
| RF-016 | `PUT /products/:id` actualiza un producto | PDF §9 | Must | products | 200 | VALIDADO | TP-36 (PUT; PATCH no implementado) |
| RF-017 | Eliminar un producto | PDF §9, HU-02 #8 | Must | products | Desaparece del listado (ver DT-09 sobre el método HTTP) | VALIDADO · DESVIADO (DT-09) | TP-37 (DELETE), TP-38 (GET → 405) |
| RF-018 | `GET /categories` (solo lectura) | PDF §9 | Must | categories | Lista de categorías | VALIDADO | TP-39 |
| RF-019 | `GET /categories/:categoryCode/subcategories` (solo lectura) | PDF §9 | Must | categories | Subcategorías de la categoría; 404 si no existe | VALIDADO | TP-39 |
| RF-020 | Pantalla de login en el Front | HU-03 #4 | Must | frontend | Login funcional con mensaje de error | VALIDADO | TP-44 |
| RF-021 | Token guardado en localStorage; sesión persiste entre recargas | PDF §7, HU-03 #4 | Must | frontend | Recargar la página no pide login | VALIDADO | TP-45, TP-55 |
| RF-022 | Logout descarta el token y vuelve al login | HU-03 #6 | Must | frontend | localStorage vacío tras logout | VALIDADO | TP-54 |
| RF-023 | Tabla de productos con descripción, UPC, categoría, subcategoría, fecha de alta y de modificación | HU-02 #1, HU-04 #1 | Must | frontend | Muestra todos los productos | VALIDADO | TP-46, captura 02 |
| RF-024 | Pantalla de detalle de producto | HU-02 #2, HU-04 #2 | Must | frontend | Muestra todos los campos | VALIDADO | TP-47 |
| RF-025 | Formulario crear/editar con validación de UPC, categoría y subcategoría obligatorios | HU-02 #4 | Must | frontend | No envía y señala el campo | VALIDADO | TP-48 |
| RF-026 | Aviso temprano de UPC duplicado comparando contra el listado completo | HU-02 #5 | Must | frontend | Mensaje antes de enviar; la API sigue validando (409) | VALIDADO | TP-49 |
| RF-027 | Categoría y subcategoría en listas con valores existentes | HU-02 #6 | Must | frontend | `<select>` alimentados por la API | VALIDADO | TP-50 |
| RF-028 | Formulario muestra/envía DateAdded, AddedBy, UpdatedDate, ModifiedBy y confirma con listado actualizado | HU-02 #7 | Must | frontend / backend | Confirmación + listado actualizado (ver DT-08 sobre la autoridad de estos campos) | VALIDADO · DESVIADO (DT-08) | TP-51; el Front envía la auditoría y la API la fija desde el token (TP-35) |
| RF-029 | Eliminar con confirmación | HU-02 #8 | Must | frontend | Diálogo de confirmación | VALIDADO | TP-52 |
| RF-030 | Crear/editar/eliminar envían el token en el body (campo `token`) | PDF §7, HU-02 #9 | Must | frontend / guard | El guard acepta `token` en el body | VALIDADO | TP-22, TP-23 |
| RF-031 | Manager no ve opciones de crear/editar/eliminar | HU-04 #3 | Must | frontend | Botones ocultos para manager | VALIDADO | TP-53 |
| RF-032 | Mensajes visibles de errores de negocio de la API en el Front | HU-02 #3‑5 | Must | frontend | Se muestran los errores 400/404/409 | VALIDADO | TP-49, TP-51 (errores 400/409 junto al campo) |
| RF-033 | (Extra HU-E1) Pruebas Jest de reglas de productos, login y roles | PDF §8 | Could | backend | `npm test` en verde | VALIDADO | Jest: 46 unitarias + 12 e2e (E5) |
| RF-034 | (Extra HU-E2) `GET /health` con estado de API y BD | PDF §8 | Could | backend | 200 `{status, database}`; 503 si la BD cae | VALIDADO | TP-42, TP-43. No se agregó como healthcheck del compose para no modificarlo |
| RF-035 | (Extra HU-E3) Subcategorías dependientes: al cambiar categoría se recargan y se limpia la selección | PDF §8 | Could | frontend | Comportamiento observable en el formulario | VALIDADO | TP-50 |

## Reglas de negocio

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RN-001 | UpcCode, CategoryCode y SubCategoryCode obligatorios al crear y editar | PDF §6, HU-02 #4 | Must | DTO + Front | 400 indicando el campo | VALIDADO | TP-28, TP-29, TP-48 |
| RN-002 | UpcCode único en el catálogo | PDF §4, §6, HU-02 #5 | Must | BD (UNIQUE) + servicio | 409 | VALIDADO | TP-31, TP-32, TP-49 |
| RN-003 | La subcategoría debe pertenecer a la categoría indicada | PDF §6, HU-02 #6 | Must | BD (FK compuesta) + servicio | 400 con mensaje | VALIDADO | TP-08, TP-33, TP-34 |
| RN-004 | Carga repetible sin duplicar | PDF §6 | Must | carga | Idempotencia verificada | VALIDADO | TP-04 |
| RN-005 | El CSV es la fuente oficial: la carga incluye todas sus filas | PDF §6 | Must | carga | Ver RF-004 y DT-05 | VALIDADO · DESVIADO (DT-05) | Todas las filas se conservan en staging; solo las válidas llegan a `products` |
| RN-006 | UpcCode es un número de 12 dígitos | PDF §4, HU-01 notas | Must | DTO + BD (CHECK) | Rechaza longitudes distintas o letras | VALIDADO | TP-07, TP-30 |
| RN-007 | admin: CRUD completo; manager: solo GET | PDF §7 | Must | RolesGuard | 403 para manager en mutaciones | VALIDADO | TP-21, TP-53 |

## Requisitos no funcionales

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RNF-001 | Fechas UTC ISO 8601 `YYYY-MM-DDTHH:mm:ssZ` al recibir y devolver | PDF §4, HU-02 DoD | Must | backend | Respuestas sin milisegundos y con `Z` | VALIDADO | TP-40 |
| RNF-002 | Campo de nombre `upcDescription` en la API | PDF §4 | Must | DTO | Nombre exacto | VALIDADO | Contrato JSON (E3) |
| RNF-003 | API acepta peticiones desde el Front sin problemas de CORS | HU-03 notas | Must | backend | El Front consume la API desde :3001 (ver DT-11) | VALIDADO · DESVIADO (DT-11) | TP-61; `CORS_ORIGIN=*` habilita cualquier origen |
| RNF-004 | Validaciones y manejo de errores consistentes (peso 10 %) | PDF §11 | Must | filtro global | Formato uniforme de errores | VALIDADO | TP-41, formato uniforme (E3) |
| RNF-005 | Error inesperado identificable por soporte | HU-02 #10 | Must | filtro global | 500 con `errorId` que correlaciona con el log (ver DT-10) | VALIDADO · DESVIADO (DT-10) | TP-60: `errorId` en la respuesta, detalle en el log |
| RNF-006 | Calidad de código y arquitectura NestJS / Next.js (peso 15 %) | PDF §11 | Should | ambos | Módulos por dominio, lint sin errores | VALIDADO | Lint sin errores; módulos por dominio (E7) |
| RNF-007 | Contraseñas protegidas | Prompt maestro §8.1 | Must | auth | Hash bcrypt (ver DT-06) | VALIDADO · DESVIADO (DT-06) | TP-58 (bcrypt) |

## Requisitos técnicos

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RT-001 | Backend Node.js + NestJS | PDF §3 | Must | backend | Proyecto Nest | VALIDADO | NestJS 11 (E7) |
| RT-002 | Frontend React + Next.js | PDF §3 | Must | frontend | Proyecto Next | VALIDADO | Next.js 15 / React 19 (E7) |
| RT-003 | PostgreSQL con el `docker-compose.yml` entregado, sin modificar | PDF §3, README | Must | infra | Hash SHA-256 idéntico al original | VALIDADO | SHA-256 idéntico al original (`01-migracion-inicial.md`) |
| RT-004 | Modelo reproducible mediante migraciones | HU-01 DoD | Must | TypeORM | `npm run migration:run` en BD vacía | VALIDADO | TP-01 |
| RT-005 | JWT HS256 que incluye el rol | PDF §7 | Must | auth | Header `alg: HS256`, claim `role` | VALIDADO · DESVIADO (DT-12, DT-13) | TP-12; secreto solo en el servidor y token con expiración |
| RT-006 | UpcCode almacenado como campo numérico | HU-01 notas | Must | BD | Columna `bigint` + CHECK; se devuelve con ceros a la izquierda | VALIDADO | TP-06 (`bigint`) |
| RT-007 | Puertos: 5432 BD, 3000 API, 3001 Front | PDF §2 | Must | config | Servicios en esos puertos | VALIDADO | E7 |
| RT-008 | Node.js 20/22 LTS, npm | PDF §2 | Must | entorno | Node 22.14.0 verificado | VALIDADO | `node -v` → v22.14.0 |
| RT-009 | TypeScript en backend y frontend | PDF §3 (recomendado) | Should | ambos | tsconfig en ambos | VALIDADO | tsconfig estricto en ambos proyectos |

## Requisitos de entrega

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RE-001 | Repositorio público sin invitación | PDF §10 | Must | Git | URL accesible sin sesión | PENDIENTE | |
| RE-002 | Historial incremental con mensajes claros (Conventional Commits) | PDF §10 | Must | Git | Múltiples commits por unidad lógica | VALIDADO | `git log`: historial incremental (27+ commits) con Conventional Commits |
| RE-003 | Carpeta `ia/` con README, prompts, planes, extractos de conversación; qué se aceptó/modificó/descartó | PDF §10 | Must | docs | Carpeta completa | VALIDADO | `ia/` |
| RE-004 | README con pasos BD/API/Front, carga inicial, credenciales, ejemplo de login, supuestos y decisiones | PDF §10 | Must | docs | Evaluador levanta el proyecto sin ayuda | VALIDADO | TP-65 |
| RE-005 | Incluir `.env` en el repositorio | PDF §10 | Must | config | `.env` versionado solo con valores locales de evaluación | VALIDADO | `.env`, `frontend/.env.local` (DT-17) |
| RE-006 | Entrega antes de las 10:00 p. m. hora de El Salvador (01-dic-2026) | PDF portada | Must | Git | Último push < 22:00 CST | PENDIENTE | |
