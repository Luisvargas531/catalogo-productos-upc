# 02 · Plan de implementación

Generado por el agente (Claude Code, modelo Claude Opus 5.5) el 2026-12-01 hacia las 16:30 (hora de El Salvador), después de analizar el paquete y obtener del candidato las cuatro decisiones bloqueantes (ver `ia/prompts/01-decisiones-del-candidato.md`).

## Objetivo general
Entregar antes de las 22:00 (CST, UTC‑6) una aplicación full‑stack (NestJS + Next.js + PostgreSQL) que cargue `data/productos.csv`, exponga una API autenticada con JWT HS256 y roles, y ofrezca un Front para consultar y administrar productos.

## Tiempo disponible
Inicio a las 16:26 y cierre a las 22:00, es decir, unas 5 h 30 min. Reserva de 20 min antes del cierre para el push y la verificación del remoto.

| Fase | % | Ventana objetivo |
|---|---:|---|
| Análisis y planificación | 8 % | 16:26 – 16:55 (real: 16:26 – 16:33) |
| Configuración y base de datos | 12 % | 16:55 – 17:35 |
| Backend | 30 % | 17:35 – 19:15 |
| Frontend | 25 % | 19:15 – 20:35 |
| Pruebas y correcciones | 15 % | 20:35 – 21:15 |
| Documentación y entrega | 10 % | 21:15 – 21:40 (+ reserva) |

## Alcance funcional (MoSCoW)
- **Must:** HU-01 a HU-04 (carga, CRUD de productos, autenticación y rol manager).
- **Should:** formato de errores uniforme, lint limpio y pruebas e2e de los flujos críticos.
- **Could:** HU-E1 (Jest), HU-E2 (`/health`), HU-E3 (selección dependiente; prácticamente sale gratis con RF-027).
- **Won't:** CRUD de categorías y subcategorías, administración de usuarios, registro, refresh tokens, Swagger (solo si sobra tiempo), contenedorización de la API y el Front.

## Alcance excluido
Lo que el PDF marca como fuera de alcance, y además: recuperación de contraseña, paginación en el servidor (el PDF pide "todos los productos"; son unos 110), internacionalización y despliegue en la nube.

## Inventario de archivos suministrados
| Archivo | Uso |
|---|---|
| `PruebaTecnica_Productos_UPC.pdf` | Enunciado. No se versiona (DT-20) |
| `README.md` | Cómo levantar Postgres; cadena de conexión |
| `docker-compose.yml` | Postgres 16 alpine (`prueba-upc-db`) y Adminer opcional. Se copia sin cambios |
| `.env.example` | Variables de BD y JWT (`JWT_EXPIRES_IN=1h`) |
| `data/productos.csv` | 120 filas (sin contar el encabezado) con anomalías deliberadas (DT-05) |

## Arquitectura
```mermaid
flowchart LR
  B[Navegador<br/>Next.js :3001] -- fetch JSON<br/>Bearer o body.token --> A[API NestJS :3000]
  A -- TypeORM / pg --> D[(PostgreSQL 16<br/>docker compose :5432)]
  C[npm run load] -- LoadService --> D
  F[data/productos.csv] --> C
```

### Módulos del backend
| Módulo | Responsabilidad |
|---|---|
| `database` | `TypeOrmModule.forRootAsync`, `data-source.ts` para la CLI de migraciones |
| `auth` | `AuthController` (`GET /auth/login`), `AuthService`, `JwtAuthGuard`, `RolesGuard`, `@Roles`, `@CurrentUser` |
| `users` | Entidad `User` y acceso por username |
| `catalog` | Entidades `Category` y `SubCategory`; `GET /categories` y `GET /categories/:code/subcategories` |
| `products` | Entidad `Product`, DTOs, `ProductsService` (reglas) y `ProductsController` |
| `load` | Parser CSV, validación de filas, `LoadService` y `load.cli.ts` |
| `health` | `GET /health` |
| `common` | `AllExceptionsFilter`, utilidades de fecha ISO y UPC |

## Entidades y relaciones
```mermaid
erDiagram
  categories ||--o{ subcategories : tiene
  subcategories ||--o{ products : clasifica
  categories { varchar code PK "BEB, LAC..." varchar name }
  subcategories { varchar code PK "BEB-JUG..." varchar category_code FK varchar name }
  products { int id PK bigint upc_code UK varchar upc_description varchar category_code FK varchar subcategory_code FK timestamptz date_added timestamptz updated_date varchar added_by varchar modified_by int source_id }
  users { int id PK varchar username UK varchar password_hash varchar role "admin|manager" }
  product_import_rows { int line_number PK int source_id text raw_line varchar status varchar reason int product_id FK timestamptz processed_at }
```
FK compuesta: `products(category_code, subcategory_code)` → `subcategories(category_code, code)`.

## Endpoints
| Método | Ruta | Token | Rol | Respuestas |
|---|---|---|---|---|
| GET | `/auth/login?username=&password=` | No | — | 200 `{accessToken}`, 400, 401 |
| GET | `/products` | Bearer | admin, manager | 200, 401 |
| GET | `/products/:id` | Bearer | admin, manager | 200, 400, 401, 404 |
| POST | `/products` | body.token o Bearer | admin | 201, 400, 401, 403, 409 |
| PUT | `/products/:id` | body.token o Bearer | admin | 200, 400, 401, 403, 404, 409 |
| DELETE | `/products/:id` | body.token o Bearer | admin | 204, 401, 403, 404 |
| GET | `/products/:id/delete` | — | — | 405 (DT-09) |
| GET | `/categories` | Bearer | admin, manager | 200, 401 |
| GET | `/categories/:categoryCode/subcategories` | Bearer | admin, manager | 200, 401, 404 |
| GET | `/health` | No | — | 200, 503 |

## Reglas de negocio → implementación
| Regla | Dónde |
|---|---|
| RN-001 obligatorios | `class-validator` en `CreateProductDto`/`UpdateProductDto` + `NOT NULL` en BD + validación en el formulario |
| RN-002 UPC único | `UNIQUE(upc_code)` + verificación en el servicio (409) + traducción de `23505` en el filtro |
| RN-003 subcategoría ∈ categoría | Servicio (400) + FK compuesta |
| RN-004/005 carga | `LoadService` transaccional con staging |
| RN-006 UPC de 12 dígitos | `@Matches(/^\d{12}$/)` + `CHECK` |
| RN-007 roles | `@Roles('admin')` + `RolesGuard` |

## Pantallas del Front
| Ruta | Contenido |
|---|---|
| `/login` | Formulario, errores y aviso de sesión expirada |
| `/products` | Tabla con búsqueda local; botones Nuevo/Editar/Eliminar solo para admin; diálogo de confirmación |
| `/products/new` | Formulario de creación |
| `/products/[id]` | Detalle |
| `/products/[id]/edit` | Formulario de edición |

## Estrategias
- **Autenticación:** se describe en DT-06 a DT-16.
- **Validaciones:** `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`) con mensajes en español; en el Front se valida antes de enviar y se muestran los errores de la API campo por campo.
- **Persistencia:** TypeORM con `synchronize: false`, migraciones SQL y transacción en la carga.

## Dependencias
- Backend: `@nestjs/*` (versión actual estable del CLI), `@nestjs/typeorm`, `typeorm`, `pg`, `@nestjs/config`, `@nestjs/jwt`, `bcrypt`, `class-validator`, `class-transformer`, `csv-parse`. Para pruebas: `jest` y `supertest` (incluidos en la plantilla de Nest).
- Frontend: `next` (create-next-app actual), `react`, Tailwind CSS (plantilla oficial). Sin librerías de estado ni de formularios: el alcance no lo justifica.

## Plan de pruebas (detalle en `05-plan-pruebas.md`)
Unitarias (Jest) de normalización CSV, `ProductsService`, `AuthService` y `RolesGuard`; e2e (Jest + Supertest) contra la BD real; pruebas HTTP manuales con curl como evidencia; recorrido del Front y verificación en la BD.

## Orden de implementación
1. Planificación y commit.
2. Estructura del repositorio, scaffolding de Nest y Next, `.gitignore` y `.env`.
3. Postgres levantado; migración inicial.
4. Carga CSV (staging, validación, idempotencia y usuarios).
5. Auth (login, guards y roles).
6. Catálogo (categorías y subcategorías).
7. Productos (CRUD + reglas) y filtro de errores.
8. Health.
9. Front: cliente API + sesión, login, listado, detalle, formulario y eliminación.
10. Pruebas automatizadas y manuales; correcciones.
11. README, carpeta `ia/` y guía de defensa.
12. Validación desde un clon limpio; push y verificación del remoto.

## Riesgos y mitigaciones
| Riesgo | Mitigación | Estado |
|---|---|---|
| Interpretación incorrecta del enunciado | Matriz 01 + decisiones confirmadas con el candidato | Mitigado |
| Requisitos trampa de seguridad | Enfoque híbrido documentado (DT-05 a DT-17) | Mitigado |
| El evaluador prueba el contrato literal (p. ej. `X-Jwt-Secret` o GET delete) | Rutas y parámetros conservados; las desviaciones devuelven respuestas explicativas y están en el README | Aceptado |
| Docker Desktop no estaba iniciado | Se inició al comienzo de la sesión | En curso |
| Sin `gh` CLI ni repositorio remoto | El candidato crea el repositorio y entrega la URL; commits locales mientras tanto | Abierto |
| Rendimiento de OneDrive con `node_modules` | Se aceptó la ubicación elegida por el candidato; vigilar los tiempos de `npm install` | Aceptado |
| Versiones recientes de Nest/Next con cambios incompatibles | Usar plantillas oficiales y compilar pronto | Abierto |
| Tiempo insuficiente | MoSCoW; los extras se hacen solo después de los Must | Abierto |
| Secretos en Git | Solo valores locales; revisión de `git diff --cached` antes de cada commit | Abierto |

## Estimación de esfuerzo
Unos 330 minutos efectivos, según la tabla de fases.

## Criterios de finalización
La *Definition of Done* del prompt maestro (§18), con evidencia en `ia/evidencias/` y la matriz 01 actualizada.
