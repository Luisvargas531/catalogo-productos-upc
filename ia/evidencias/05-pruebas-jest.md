# Evidencia: pruebas automatizadas del backend (Jest, HU-E1)

Fecha: 2026-12-01 ~17:10 CST.

- Unitarias: `npm test` (no requieren BD). Cubren campos obligatorios, UPC único, pertenencia de subcategoría, login, permisos por rol, origen del token y validación del CSV.
- Integración: `npm run test:e2e` (API + PostgreSQL real).

Primera ejecución de lint sobre las pruebas: 4 errores de tipado (`no-unsafe-*`, aserciones innecesarias), corregidos antes del commit.

## Unitarias + cobertura
```

=============================== Coverage summary ===============================
Statements   : 40.83% ( 245/600 )
Branches     : 45.54% ( 133/292 )
Functions    : 26.74% ( 23/86 )
Lines        : 40.99% ( 214/522 )
================================================================================
Test Suites: 5 passed, 5 total
Tests:       40 passed, 40 total
Snapshots:   0 total
Time:        29.249 s
Ran all test suites.
```

## Integración (e2e)
```
Test Suites: 1 passed, 1 total
Tests:       12 passed, 12 total
Snapshots:   0 total
Time:        6.217 s
Ran all test suites.
```

## Actualización (~17:20 CST)
Se agregaron `all-exceptions.filter.spec.ts` (500 con errorId sin detalle interno; 23505 → 409) y `health.controller.spec.ts` (200 / 503). Resultado: **7 suites, 46/46 pruebas unitarias aprobadas** (lint sin errores).
