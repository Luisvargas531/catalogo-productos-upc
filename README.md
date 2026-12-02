# Catálogo de Productos UPC

Aplicación full-stack para administrar un catálogo de productos identificados por código UPC. Carga el archivo `data/productos.csv` en PostgreSQL, expone una API REST con autenticación JWT (HS256) y roles, y ofrece un Front para consultar y administrar los productos.

| Capa | Tecnología |
|---|---|
| API | Node.js 22 · NestJS 11 · TypeORM 0.3 · class-validator · @nestjs/jwt · bcrypt |
| Front | Next.js 15 (App Router) · React 19 · Tailwind CSS 4 |
| Base de datos | PostgreSQL 16 con el `docker-compose.yml` entregado (sin modificaciones) |
| Pruebas | Jest + Supertest (API) · Playwright (navegador) |

**Alcance implementado:** HU-01 a HU-04 (obligatorias) y los extras HU-E1 (pruebas Jest), HU-E2 (`/health`) y HU-E3 (subcategorías dependientes).

---

## Requisitos previos

- **Node.js 20 o 22 LTS** con npm (probado con Node 22.14.0 y npm 10.9.2).
- **Docker Desktop** (o Docker Engine + Compose v2).
- **Git**.
- Puertos libres: **5432** (PostgreSQL), **3000** (API) y **3001** (Front).

## Puesta en marcha (5 pasos)

Los archivos `.env` ya vienen incluidos en el repositorio con valores para el entorno local de evaluación, así que **no hay que configurar nada**. Los comandos sirven en PowerShell, CMD y bash.

```bash
# 1. Clonar
git clone <URL-del-repositorio> catalogo-productos-upc
cd catalogo-productos-upc

# 2. Levantar PostgreSQL (servicio "db" debe quedar "healthy")
docker compose up -d
docker compose ps

# 3. API: dependencias, migraciones + carga inicial, y arranque en :3000
cd backend
npm ci
npm run db:setup        # = npm run migration:run && npm run load
npm run start:dev

# 4. Front (en otra terminal, desde la raíz del repositorio): dependencias y arranque en :3001
cd frontend
npm ci
npm run dev

# 5. Abrir http://localhost:3001
```

### Carga inicial

```bash
cd backend
npm run load
```

- Procesa las 120 filas de `data/productos.csv` y muestra un **resumen** con la cantidad de categorías, subcategorías y productos, y la lista de filas no cargadas con su motivo.
- Es **idempotente**: si se ejecuta otra vez, no duplica información.
- Crea o restablece los usuarios de prueba.
- Resultado esperado: **5 categorías, 17 subcategorías, 108 productos, 120 filas registradas** (108 cargadas, 2 duplicadas y 10 rechazadas por datos inválidos). Ver [Supuestos y decisiones](#supuestos-y-decisiones).

### Si el puerto 5432 ya está ocupado

El compose admite `POSTGRES_PORT`. Use otro puerto e indíquelo a la API:

```powershell
# PowerShell
$env:POSTGRES_PORT=5433; docker compose up -d
$env:DATABASE_URL="postgresql://prueba:prueba123@localhost:5433/productos_upc"; npm run db:setup; npm run start:dev
```
```bash
# bash
POSTGRES_PORT=5433 docker compose up -d
export DATABASE_URL=postgresql://prueba:prueba123@localhost:5433/productos_upc
```

### Ejecución compilada (opcional)

```bash
# terminal 1 (desde la raíz del repositorio)
cd backend && npm run build && npm run start:prod
# terminal 2 (desde la raíz del repositorio)
cd frontend && npm run build && npm start
```

### Adminer (opcional)

`docker compose --profile tools up -d` y luego http://localhost:8080 (sistema PostgreSQL, servidor `db`, usuario `prueba`, contraseña `prueba123`, base `productos_upc`).

---

## Credenciales de prueba

Son exclusivas del entorno local de evaluación.

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| `admin@prueba.local` | `Admin123!` | admin | Consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager | Solo consultar (GET) |

### Ejemplo de login

```bash
curl "http://localhost:3000/auth/login?username=admin@prueba.local&password=Admin123!"
# {"accessToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}
```
```powershell
Invoke-RestMethod "http://localhost:3000/auth/login?username=admin@prueba.local&password=Admin123!"
```

## Variables de entorno

| Variable | Archivo | Valor por defecto | Uso |
|---|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | `.env` | `productos_upc`, `prueba`, `prueba123`, `5432` | docker compose |
| `DATABASE_URL` | `.env` | `postgresql://prueba:prueba123@localhost:5432/productos_upc` | API, migraciones y carga |
| `JWT_SECRET` | `.env` | `cambia-este-secreto` | Firma HS256. **Solo servidor**; en un entorno real debe sobrescribirse |
| `JWT_EXPIRES_IN` | `.env` | `12h` | Expiración del token (en producción, una política más corta) |
| `PORT` | `.env` | `3000` | Puerto de la API |
| `CORS_ORIGIN` | `.env` | `*` | Cualquier origen (como pide el PDF; sin credenciales). Para restringir: lista separada por comas |
| `CSV_PATH` | `.env` | `../data/productos.csv` | Archivo de la carga (relativo a `backend/`) |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` | `http://localhost:3000` | URL de la API para el Front |

La API lee `backend/.env` (si existe) y luego el `.env` de la raíz. Las variables del proceso tienen prioridad.

---

## API

URL base: `http://localhost:3000`. Todas las respuestas son JSON y las fechas usan UTC ISO 8601 (`2026-01-15T14:30:00Z`).

| Método | Ruta | Token | Rol | Respuestas |
|---|---|---|---|---|
| GET | `/auth/login?username=&password=` | No | — | 200 `{ accessToken }` · 400 · 401 |
| GET | `/products` | Bearer | admin, manager | 200 · 401 |
| GET | `/products/:id` | Bearer | admin, manager | 200 · 400 · 401 · 404 |
| POST | `/products` | `token` en body (o Bearer) | admin | 201 · 400 · 401 · 403 · 409 |
| PUT | `/products/:id` | `token` en body (o Bearer) | admin | 200 · 400 · 401 · 403 · 404 · 409 (reemplazo total: obligatorios requeridos) |
| PATCH | `/products/:id` | `token` en body (o Bearer) | admin | 200 · 400 · 401 · 403 · 404 · 409 (parcial: los campos omitidos no cambian) |
| DELETE | `/products/:id` | `token` en body (o Bearer) | admin | 204 · 401 · 403 · 404 |
| GET | `/products/:id/delete` | Bearer | admin | 204 · 400 · 401 · 403 · 404. **Alias de compatibilidad con el PDF** (sin caché); el Front usa `DELETE` |
| GET | `/categories` | Bearer | admin, manager | 200 · 401 |
| GET | `/categories/:categoryCode/subcategories` | Bearer | admin, manager | 200 · 401 · 404 |
| GET | `/health` | No | — | 200 `{status, api, database}` · 503 |

**Cuerpo de POST y PUT:**
```json
{
  "token": "<accessToken>",
  "upcCode": "012345678905",
  "upcDescription": "Jugo de Naranja 1L",
  "categoryCode": "BEB",
  "subCategoryCode": "BEB-JUG"
}
```
`upcCode` (12 dígitos, como texto), `categoryCode` y `subCategoryCode` son obligatorios. `dateAdded`, `addedBy`, `updatedDate` y `modifiedBy` se aceptan, pero el servidor los fija a partir del token y de su reloj.

**Formato de error:**
```json
{ "statusCode": 400, "error": "Bad Request", "message": ["upcCode es obligatorio"],
  "errors": { "upcCode": ["upcCode es obligatorio"] }, "path": "/products", "timestamp": "2026-12-01T22:48:34Z" }
```
Los errores inesperados devuelven `500` con un `errorId`; el detalle técnico queda en el log de la API con ese mismo id.

Ejemplos de todos los casos (401, 403, 404, 409, …): [ia/evidencias/03-pruebas-api.md](ia/evidencias/03-pruebas-api.md).

---

## Pruebas, compilación y lint

| Qué | Comando | Requiere | Resultado verificado |
|---|---|---|---|
| Unitarias API (HU-E1) | `cd backend && npm test` | — | 53/53 |
| Cobertura | `cd backend && npm run test:cov` | — | ~41 % de líneas (solo unitarias) |
| Integración API + BD | `cd backend && npm run test:e2e` | BD migrada | 19/19 |
| Navegador (Playwright) | `cd frontend && npm run test:e2e` | API, Front y BD en ejecución; Microsoft Edge instalado (`PW_CHANNEL=chrome` para Chrome) | 8/8 |
| Pruebas HTTP con curl | `bash ia/evidencias/api-smoke.sh` | API en ejecución, bash | 54 escenarios |
| Compilación | `npm run build` (en `backend/` y en `frontend/`) | — | OK |
| Lint | `npm run lint` (en `backend/` y en `frontend/`) | — | Sin errores |

Evidencias de cada ejecución: [ia/evidencias/](ia/evidencias/).

---

## Arquitectura

```mermaid
flowchart LR
  U[Navegador] --> F["Front Next.js :3001<br/>src/lib/api.ts"]
  F -- "GET: Authorization Bearer<br/>POST/PUT/DELETE: body.token" --> G
  subgraph API ["API NestJS :3000"]
    G[JwtAuthGuard → RolesGuard] --> V[ValidationPipe + DTOs] --> C[Controllers] --> S[Services]
    E[AllExceptionsFilter]
  end
  S -- TypeORM --> D[(PostgreSQL 16)]
  L["npm run load<br/>LoadService"] --> D
  CSV[data/productos.csv] --> L
```

```text
backend/src
├── auth/        login, JwtAuthGuard (Bearer | body.token), RolesGuard, @Public, @Roles, @CurrentUser
├── catalog/     entidades Category y SubCategory; GET /categories…
├── products/    entidad, DTO, ProductsService (reglas) y ProductsController
├── load/        validador de filas CSV, LoadService (transacción), load.cli.ts
├── users/       entidad User (hash bcrypt)
├── health/      GET /health
├── common/      filtro de excepciones, ParseIdPipe, utilidades de fecha y UPC
└── database/    data-source.ts (CLI) y migrations/
frontend/src
├── lib/         api.ts (cliente único), session.ts (localStorage), tipos y formato
├── components/  AuthProvider, ProductForm, ConfirmDialog, AdminOnly, ui
└── app/         /login, /products, /products/new, /products/[id], /products/[id]/edit
```

### Modelo de datos

```mermaid
erDiagram
  categories ||--o{ subcategories : "tiene"
  subcategories ||--o{ products : "clasifica"
  products ||--o{ product_import_rows : "originado por"
  categories {
    varchar code PK
  }
  subcategories {
    varchar code PK
    varchar category_code FK
  }
  products {
    int id PK
    bigint upc_code UK "12 dígitos"
    varchar upc_description
    varchar category_code FK "FK compuesta"
    varchar subcategory_code FK "FK compuesta"
    timestamptz date_added
    timestamptz updated_date
    varchar added_by
    varchar modified_by
    int source_id "Id del CSV"
  }
  users {
    int id PK
    varchar username UK
    varchar password_hash "bcrypt"
    varchar role "admin | manager"
  }
  product_import_rows {
    int line_number PK
    text raw_line "fila original"
    varchar status "LOADED | DUPLICATE | REJECTED"
    text reason
    int product_id FK
  }
```

- `products(category_code, subcategory_code)` → `subcategories(category_code, code)`: **FK compuesta**. La BD impide guardar un producto cuya subcategoría no pertenezca a su categoría.
- `CHECK (upc_code BETWEEN 0 AND 999999999999)`, `UNIQUE (upc_code)` y `CHECK (updated_date >= date_added)`.
- Esquema creado solo por migraciones (`backend/src/database/migrations`); `synchronize` está desactivado.

---

## Supuestos y decisiones

Registro completo con alternativas y justificación: [ia/planes/04-decisiones-tecnicas.md](ia/planes/04-decisiones-tecnicas.md).

**Datos del CSV.** El archivo trae anomalías: fila repetida, UPC duplicados, UPC de 11 dígitos, en notación científica, con letra `O` o con espacios, códigos en minúsculas, campos vacíos, subcategoría de otra categoría, fecha 30‑feb, fecha `dd/mm/yyyy`, `UpdatedDate` anterior a `DateAdded` y una coma sin comillas. Para cumplir a la vez "no perder ningún registro" y "UPC único / subcategoría coherente":
- las **120 filas** se guardan tal cual en `product_import_rows`, con su estado y motivo;
- se aplica una normalización segura (espacios y mayúsculas); **no se adivinan datos** (no se rellenan UPC ni se corrigen letras);
- si un UPC se repite, se conserva la primera aparición;
- la pertenencia de una subcategoría se deduce de su prefijo (`LAC-LEC` → `LAC`);
- la descripción no es obligatoria (las reglas del PDF solo exigen UPC, categoría y subcategoría).

Para ver las filas no cargadas: `SELECT line_number, status, reason FROM product_import_rows WHERE status <> 'LOADED';`

**UpcCode numérico.** Se guarda como `bigint` (como pide el PDF), pero la API lo recibe y lo devuelve como texto de 12 dígitos, así que el cero inicial (`010433218194`) no se pierde.

**Desviaciones de seguridad respecto al PDF.** El candidato decidió conservar el contrato de la API, pero no las prácticas que solo agregan riesgo. Tras la auditoría previa a la publicación (`ia/planes/07` y `08`) se restituyeron el alias GET, PATCH y CORS abierto, y se ratificaron las demás desviaciones:

| El PDF pide | Implementado | Por qué |
|---|---|---|
| Contraseña legible desde la BD | Hash bcrypt; soporte la restablece con `npm run load` | Una fuga expondría todas las contraseñas |
| El Front envía `JWT_SECRET` (`X-Jwt-Secret`) y la API firma con él | El secreto vive solo en el servidor; el header se ignora | Con el secreto en el navegador, cualquiera puede fabricar un token de admin |
| Token sin expiración | `JWT_EXPIRES_IN=12h` (configurable) | Un token robado no debe valer para siempre; 12 h evita cortes durante la evaluación |
| 401 que indica si el usuario existe | Mensaje único: "Usuario o contraseña incorrectos" | Evita la enumeración de usuarios |
| 500 con el detalle técnico completo | 500 con `errorId`; el detalle va al log del servidor | No expone SQL ni rutas internas |
| El Front define DateAdded, AddedBy… | Los envía, pero la API los fija desde el token | La auditoría no debe ser falsificable |
| Eliminar con `GET /products/:id/delete` | **Implementado como alias** (Bearer + rol admin, `Cache-Control: no-store`) que reutiliza el mismo servicio; el Front usa `DELETE` | Un GET con efectos secundarios no es la práctica REST recomendada; se mantiene solo por compatibilidad con el contrato |
| CORS para cualquier origen | **Cumplido**: `CORS_ORIGIN=*` (restringible por configuración) | Sin cookies ni credenciales, el wildcard no expone sesiones |

**Se conservaron** por ser parte del contrato: login por GET con credenciales en la URL, token en `localStorage`, token en el body para mutaciones y `.env` versionado. Los riesgos y mitigaciones de cada uno están documentados (DT-14 a DT-17).

**Otros supuestos:**
- La carga es un comando (`npm run load`), no un endpoint, para que nadie pueda dispararla sin autenticación.
- Si se ejecuta la carga de nuevo, se restauran los productos del CSV que se hayan eliminado, pero no se sobrescriben los que se editaron.
- Las filas rechazadas o duplicadas no tienen pantalla ni endpoint: el PDF exige no perderlas y mostrar un resumen, no consultarlas (DT-24). Se ven en la salida de `npm run load` o con SQL.
- Los nombres de categoría y subcategoría no vienen en el CSV, así que se muestra su código.

## Limitaciones conocidas

- No se valida el dígito verificador de UPC-A (el PDF no lo exige).
- Paginación solo en el cliente: el PDF pide listar todos los productos (~110).
- `npm audit`: frontend 0 y backend de producción 0 (corregidos con `overrides` compatibles). Quedan 19 avisos moderados **solo de desarrollo** (Jest y Nest CLI), que exigen versiones mayores. Análisis en [ia/evidencias/06-seguridad.md](ia/evidencias/06-seguridad.md).
- La API y el Front no se ejecutan en contenedores, y `/health` no se usa como healthcheck del compose: el compose entregado se conservó intacto.

## Uso de inteligencia artificial

Ver [ia/README.md](ia/README.md): herramientas, prompts, planes, decisiones (aceptadas, modificadas y descartadas) y evidencias.
