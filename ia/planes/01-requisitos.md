# 01 · Matriz de trazabilidad de requisitos

Fuente oficial: `PruebaTecnica_Productos_UPC.pdf` v1.0 (26-nov-2026), `README.md`, `docker-compose.yml`, `.env.example` y `data/productos.csv` del paquete del candidato.

Abreviaturas de fuente: **PDF §n** (sección del PDF), **HU-xx #n** (historia y criterio de aceptación), **CSV** (análisis del archivo de datos).

Estados: PENDIENTE · EN PROGRESO · IMPLEMENTADO · VALIDADO · DESVIADO (se cumple el objetivo de negocio de otra forma, por una razón de seguridad o de integridad documentada en `04-decisiones-tecnicas.md`).

> La columna **Estado** y la columna **Evidencia** se actualizan durante la ejecución. Estado final consolidado al cierre del proyecto.

## Requisitos funcionales

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RF-001 | Modelo Categoría 1‑N SubCategoría 1‑N Producto navegable en ambos sentidos | PDF §5, HU-01 #1 | Must | BD / backend | Desde una categoría se obtienen sus subcategorías; desde una subcategoría, sus productos y su categoría | PENDIENTE | |
| RF-002 | Un producto pertenece a una sola subcategoría | HU-01 #2 | Must | BD | FK no nula `products → subcategories` | PENDIENTE | |
| RF-003 | Carga inicial desde `data/productos.csv` que crea categorías, subcategorías y productos | PDF §6, HU-01 #3 | Must | backend (comando) | Comando documentado procesa las 120 filas del CSV | PENDIENTE | |
| RF-004 | Ninguna fila del CSV se pierde | HU-01 #3, PDF §6 | Must | BD staging | Las 120 filas quedan registradas (cargadas o rechazadas con motivo) | PENDIENTE | |
| RF-005 | Resumen de la carga con cantidades de categorías, subcategorías y productos | HU-01 #4 | Must | backend | La salida del comando muestra los conteos | PENDIENTE | |
| RF-006 | Carga idempotente | HU-01 #5, PDF §6 | Must | backend / BD | Segunda ejecución no cambia los conteos | PENDIENTE | |
| RF-007 | La carga crea los usuarios admin y manager | HU-01 #6, PDF §7 | Must | backend | Ambos pueden iniciar sesión tras la carga | PENDIENTE | |
| RF-008 | `GET /auth/login?username=&password=` devuelve `{ accessToken }` | PDF §7, HU-03 #1 | Must | auth | 200 con JWT HS256 que incluye el rol | PENDIENTE | |
| RF-009 | Credenciales inválidas → 401 | HU-03 #2 | Must | auth | 401 con mensaje (ver DT-07) | PENDIENTE | |
| RF-010 | Endpoints de productos y categorías exigen token válido → 401 | PDF §7, HU-03 #3 | Must | guards | Sin token, token alterado o expirado → 401 | PENDIENTE | |
| RF-011 | Rol manager no puede crear/editar/eliminar → 403 | PDF §7, HU-03 #5, HU-04 #4 | Must | guards | 403 en POST/PUT/DELETE con token manager | PENDIENTE | |
| RF-012 | `GET /products` lista todos los productos | PDF §9, HU-02 #1 | Must | products | Lista con descripción, UPC, categoría, subcategoría y fechas | PENDIENTE | |
| RF-013 | `GET /products/:id` detalle completo | HU-02 #2, HU-04 #2 | Must | products | 200 con todos los campos | PENDIENTE | |
| RF-014 | Id inexistente en consultar/editar/eliminar → 404 con mensaje claro | HU-02 #3 | Must | products | 404 | PENDIENTE | |
| RF-015 | `POST /products` crea un producto | PDF §9 | Must | products | 201 | PENDIENTE | |
| RF-016 | `PUT /products/:id` actualiza un producto | PDF §9 | Must | products | 200 | PENDIENTE | |
| RF-017 | Eliminar un producto | PDF §9, HU-02 #8 | Must | products | Desaparece del listado (ver DT-09 sobre el método HTTP) | PENDIENTE | |
| RF-018 | `GET /categories` (solo lectura) | PDF §9 | Must | categories | Lista de categorías | PENDIENTE | |
| RF-019 | `GET /categories/:categoryCode/subcategories` (solo lectura) | PDF §9 | Must | categories | Subcategorías de la categoría; 404 si no existe | PENDIENTE | |
| RF-020 | Pantalla de login en el Front | HU-03 #4 | Must | frontend | Login funcional con mensaje de error | PENDIENTE | |
| RF-021 | Token guardado en localStorage; sesión persiste entre recargas | PDF §7, HU-03 #4 | Must | frontend | Recargar la página no pide login | PENDIENTE | |
| RF-022 | Logout descarta el token y vuelve al login | HU-03 #6 | Must | frontend | localStorage vacío tras logout | PENDIENTE | |
| RF-023 | Tabla de productos con descripción, UPC, categoría, subcategoría, fecha de alta y de modificación | HU-02 #1, HU-04 #1 | Must | frontend | Muestra todos los productos | PENDIENTE | |
| RF-024 | Pantalla de detalle de producto | HU-02 #2, HU-04 #2 | Must | frontend | Muestra todos los campos | PENDIENTE | |
| RF-025 | Formulario crear/editar con validación de UPC, categoría y subcategoría obligatorios | HU-02 #4 | Must | frontend | No envía y señala el campo | PENDIENTE | |
| RF-026 | Aviso temprano de UPC duplicado comparando contra el listado completo | HU-02 #5 | Must | frontend | Mensaje antes de enviar; la API sigue validando (409) | PENDIENTE | |
| RF-027 | Categoría y subcategoría en listas con valores existentes | HU-02 #6 | Must | frontend | `<select>` alimentados por la API | PENDIENTE | |
| RF-028 | Formulario muestra/envía DateAdded, AddedBy, UpdatedDate, ModifiedBy y confirma con listado actualizado | HU-02 #7 | Must | frontend / backend | Confirmación + listado actualizado (ver DT-08 sobre la autoridad de estos campos) | PENDIENTE | |
| RF-029 | Eliminar con confirmación | HU-02 #8 | Must | frontend | Diálogo de confirmación | PENDIENTE | |
| RF-030 | Crear/editar/eliminar envían el token en el body (campo `token`) | PDF §7, HU-02 #9 | Must | frontend / guard | El guard acepta `token` en el body | PENDIENTE | |
| RF-031 | Manager no ve opciones de crear/editar/eliminar | HU-04 #3 | Must | frontend | Botones ocultos para manager | PENDIENTE | |
| RF-032 | Mensajes visibles de errores de negocio de la API en el Front | HU-02 #3‑5 | Must | frontend | Se muestran los errores 400/404/409 | PENDIENTE | |
| RF-033 | (Extra HU-E1) Pruebas Jest de reglas de productos, login y roles | PDF §8 | Could | backend | `npm test` en verde | PENDIENTE | |
| RF-034 | (Extra HU-E2) `GET /health` con estado de API y BD | PDF §8 | Could | backend | 200 `{status, database}`; 503 si la BD cae | PENDIENTE | |
| RF-035 | (Extra HU-E3) Subcategorías dependientes: al cambiar categoría se recargan y se limpia la selección | PDF §8 | Could | frontend | Comportamiento observable en el formulario | PENDIENTE | |

## Reglas de negocio

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RN-001 | UpcCode, CategoryCode y SubCategoryCode obligatorios al crear y editar | PDF §6, HU-02 #4 | Must | DTO + Front | 400 indicando el campo | PENDIENTE | |
| RN-002 | UpcCode único en el catálogo | PDF §4, §6, HU-02 #5 | Must | BD (UNIQUE) + servicio | 409 | PENDIENTE | |
| RN-003 | La subcategoría debe pertenecer a la categoría indicada | PDF §6, HU-02 #6 | Must | BD (FK compuesta) + servicio | 400 con mensaje | PENDIENTE | |
| RN-004 | Carga repetible sin duplicar | PDF §6 | Must | carga | Idempotencia verificada | PENDIENTE | |
| RN-005 | El CSV es la fuente oficial: la carga incluye todas sus filas | PDF §6 | Must | carga | Ver RF-004 y DT-05 | PENDIENTE | |
| RN-006 | UpcCode es un número de 12 dígitos | PDF §4, HU-01 notas | Must | DTO + BD (CHECK) | Rechaza longitudes distintas o letras | PENDIENTE | |
| RN-007 | admin: CRUD completo; manager: solo GET | PDF §7 | Must | RolesGuard | 403 para manager en mutaciones | PENDIENTE | |

## Requisitos no funcionales

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RNF-001 | Fechas UTC ISO 8601 `YYYY-MM-DDTHH:mm:ssZ` al recibir y devolver | PDF §4, HU-02 DoD | Must | backend | Respuestas sin milisegundos y con `Z` | PENDIENTE | |
| RNF-002 | Campo de nombre `upcDescription` en la API | PDF §4 | Must | DTO | Nombre exacto | PENDIENTE | |
| RNF-003 | API acepta peticiones desde el Front sin problemas de CORS | HU-03 notas | Must | backend | El Front consume la API desde :3001 (ver DT-11) | PENDIENTE | |
| RNF-004 | Validaciones y manejo de errores consistentes (peso 10 %) | PDF §11 | Must | filtro global | Formato uniforme de errores | PENDIENTE | |
| RNF-005 | Error inesperado identificable por soporte | HU-02 #10 | Must | filtro global | 500 con `errorId` que correlaciona con el log (ver DT-10) | PENDIENTE | |
| RNF-006 | Calidad de código y arquitectura NestJS / Next.js (peso 15 %) | PDF §11 | Should | ambos | Módulos por dominio, lint sin errores | PENDIENTE | |
| RNF-007 | Contraseñas protegidas | Prompt maestro §8.1 | Must | auth | Hash bcrypt (ver DT-06) | PENDIENTE | |

## Requisitos técnicos

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RT-001 | Backend Node.js + NestJS | PDF §3 | Must | backend | Proyecto Nest | PENDIENTE | |
| RT-002 | Frontend React + Next.js | PDF §3 | Must | frontend | Proyecto Next | PENDIENTE | |
| RT-003 | PostgreSQL con el `docker-compose.yml` entregado, sin modificar | PDF §3, README | Must | infra | Hash SHA-256 idéntico al original | PENDIENTE | |
| RT-004 | Modelo reproducible mediante migraciones | HU-01 DoD | Must | TypeORM | `npm run migration:run` en BD vacía | PENDIENTE | |
| RT-005 | JWT HS256 que incluye el rol | PDF §7 | Must | auth | Header `alg: HS256`, claim `role` | PENDIENTE | |
| RT-006 | UpcCode almacenado como campo numérico | HU-01 notas | Must | BD | Columna `bigint` + CHECK; se devuelve con ceros a la izquierda | PENDIENTE | |
| RT-007 | Puertos: 5432 BD, 3000 API, 3001 Front | PDF §2 | Must | config | Servicios en esos puertos | PENDIENTE | |
| RT-008 | Node.js 20/22 LTS, npm | PDF §2 | Must | entorno | Node 22.14.0 verificado | VALIDADO | `node -v` → v22.14.0 |
| RT-009 | TypeScript en backend y frontend | PDF §3 (recomendado) | Should | ambos | tsconfig en ambos | PENDIENTE | |

## Requisitos de entrega

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| RE-001 | Repositorio público sin invitación | PDF §10 | Must | Git | URL accesible sin sesión | PENDIENTE | |
| RE-002 | Historial incremental con mensajes claros (Conventional Commits) | PDF §10 | Must | Git | Múltiples commits por unidad lógica | PENDIENTE | |
| RE-003 | Carpeta `ia/` con README, prompts, planes, extractos de conversación; qué se aceptó/modificó/descartó | PDF §10 | Must | docs | Carpeta completa | PENDIENTE | |
| RE-004 | README con pasos BD/API/Front, carga inicial, credenciales, ejemplo de login, supuestos y decisiones | PDF §10 | Must | docs | Evaluador levanta el proyecto sin ayuda | PENDIENTE | |
| RE-005 | Incluir `.env` en el repositorio | PDF §10 | Must | config | `.env` versionado solo con valores locales de evaluación | PENDIENTE | |
| RE-006 | Entrega antes de las 10:00 p. m. hora de El Salvador (01-dic-2026) | PDF portada | Must | Git | Último push < 22:00 CST | PENDIENTE | |
