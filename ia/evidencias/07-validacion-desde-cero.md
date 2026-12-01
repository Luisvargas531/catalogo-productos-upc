# Evidencia: validación desde cero (clon limpio)

Fecha: 2026-12-01, 17:05–17:10 CST. Commit validado: `76d3ae7`.

## Procedimiento
1. `git clone` del repositorio local en un directorio temporal independiente (sin `node_modules`, `dist` ni `.next`).
2. Base de datos **aislada y vacía**: contenedor desechable `postgres:16-alpine` (`upc-clean-validation`, puerto 5434) con las mismas credenciales del compose. No se usó `docker compose` en este paso porque el compose fija `container_name: prueba-upc-db`, que ya estaba en uso por la BD de desarrollo, y no se quiso borrar su volumen. El compose ya había sido validado en `01-migracion-inicial.md`.
3. `DATABASE_URL` apuntando al puerto 5434 (única variable cambiada; el resto vino de los `.env` versionados).
4. Comandos del README en `backend/`: `npm ci`, `npm run db:setup`, `npm run build`, `npm run lint`, `npm test`, `npm run test:e2e`.
5. En `frontend/`: `npm ci`, `npm run lint`, `npm run build`.
6. API (`node dist/main`) y Front (`next start -p 3001`) del clon en ejecución; luego `bash ia/evidencias/api-smoke.sh` y `npm run test:e2e` (Playwright).
7. `git status` en el clon después de todo: **sin cambios** (el lint con `--fix` no modificó nada).

## Resultados
| Paso | Resultado |
|---|---|
| Migraciones + carga en BD vacía | OK: 5 categorías, 17 subcategorías, 108 productos, 120 filas en staging, 2 usuarios |
| Compilación backend y frontend | OK |
| Lint backend y frontend | Sin errores |
| Jest unitarias | 40/40 |
| Jest e2e (API + PostgreSQL) | 12/12 |
| Pruebas HTTP (curl) | 44 escenarios, ningún 5xx |
| Playwright (Front → API → PostgreSQL) | 7/7 |

## Salida (extracto)
```
### backend npm ci
Run `npm audit` for details.
### npm run db:setup
=== Resumen de la carga inicial ===
Archivo: <DIRECTORIO_TEMPORAL>\clean\data\productos.csv
Filas de datos en el CSV: 120
Esta ejecución:
┌───────────────────────────────┬────────┐
│ (index)                       │ Values │
├───────────────────────────────┼────────┤
│ Productos nuevos              │ 108    │
│ Ya existentes (sin cambios)   │ 0      │
│ Duplicadas (UpcCode repetido) │ 2      │
│ Rechazadas (datos inválidos)  │ 10     │
└───────────────────────────────┴────────┘
Totales en la base de datos:
┌─────────────────────────────────────┬────────┐
│ (index)                             │ Values │
├─────────────────────────────────────┼────────┤
│ Categorías                          │ 5      │
│ SubCategorías                       │ 17     │
│ Productos                           │ 108    │
│ Filas del CSV registradas (staging) │ 120    │
│ Usuarios                            │ 2      │
└─────────────────────────────────────┴────────┘
Filas no cargadas al catálogo (conservadas en product_import_rows):
┌─────────┬───────┬─────────────┬───────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ (index) │ línea │ estado      │ motivo                                                                                                │
├─────────┼───────┼─────────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 0       │ 11    │ 'DUPLICATE' │ 'UpcCode 731135748917 duplicado: ya se cargó desde la línea 10'                                       │
│ 1       │ 17    │ 'DUPLICATE' │ 'Fila idéntica a la línea 3'                                                                          │
│ 2       │ 32    │ 'REJECTED'  │ "UpcCode '10433218194' inválido: debe tener 12 dígitos numéricos"                                     │
│ 3       │ 39    │ 'REJECTED'  │ "UpcCode '4.24E+11' inválido: debe tener 12 dígitos numéricos"                                        │
│ 4       │ 45    │ 'REJECTED'  │ "UpcCode '32871O122691' inválido: debe tener 12 dígitos numéricos"                                    │
│ 5       │ 81    │ 'REJECTED'  │ "La SubCategoría 'LAC-LEC' no pertenece a la Categoría 'BEB'"                                         │
│ 6       │ 86    │ 'REJECTED'  │ 'CategoryCode es obligatorio'                                                                         │
│ 7       │ 91    │ 'REJECTED'  │ 'SubCategoryCode es obligatorio'                                                                      │
│ 8       │ 101   │ 'REJECTED'  │ "DateAdded '2026-02-30T10:00:00Z' inválida: se espera una fecha real en formato YYYY-MM-DDTHH:mm:ssZ" │
│ 9       │ 106   │ 'REJECTED'  │ "DateAdded '15/03/2026 10:00' inválida: se espera una fecha real en formato YYYY-MM-DDTHH:mm:ssZ"     │
│ 10      │ 111   │ 'REJECTED'  │ 'UpdatedDate es anterior a DateAdded'                                                                 │
│ 11      │ 116   │ 'REJECTED'  │ 'Cantidad de columnas inválida: 10 (se esperaban 9). Probable coma sin comillas en un campo.'         │
└─────────┴───────┴─────────────┴───────────────────────────────────────────────────────────────────────────────────────────────────────┘
### npm run build
### npm run lint
### npm test
Test Suites: 5 passed, 5 total
Tests:       40 passed, 40 total
Snapshots:   0 total
Time:        11.728 s
Ran all test suites.
### npm run test:e2e
Test Suites: 1 passed, 1 total
Tests:       12 passed, 12 total
Snapshots:   0 total
Time:        4.638 s
Ran all test suites.
### frontend npm ci
Run `npm audit` for details.
### npm run lint
### npm run build
├ ○ /login                               3.16 kB         109 kB
├ ○ /products                            4.24 kB         111 kB
├ ƒ /products/[id]                       3.17 kB         109 kB
├ ƒ /products/[id]/edit                    569 B         111 kB
└ ○ /products/new                          395 B         111 kB
+ First Load JS shared by all             103 kB
  ├ chunks/255-73938ce8a8eac1ad.js       46.6 kB
  ├ chunks/4bd1b696-c023c6e3521b1417.js  54.2 kB
  └ other shared chunks (total)          1.99 kB
○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


Running 7 tests using 1 worker

  ok 1 e2e\catalog.spec.ts:27:1 › HU-03: login inválido muestra error genérico y no guarda token (982ms)
  ok 2 e2e\catalog.spec.ts:39:1 › HU-02/HU-03: admin inicia sesión, ve el catálogo y la sesión persiste al recargar (1.9s)
  ok 3 e2e\catalog.spec.ts:63:1 › HU-02: crear, validar, editar y eliminar un producto (admin) (1.8s)
  ok 4 e2e\catalog.spec.ts:124:1 › HU-04: el manager consulta pero no ve opciones de crear, editar ni eliminar (1.4s)
  ok 5 e2e\catalog.spec.ts:137:1 › HU-03: cerrar sesión descarta el token y vuelve al login (665ms)
  ok 6 e2e\catalog.spec.ts:146:1 › Sesión inválida: un token rechazado por la API redirige al login con aviso (310ms)
  ok 7 e2e\catalog.spec.ts:160:1 › Responsive: el listado es usable en móvil (556ms)

  7 passed (40.1s)
```
