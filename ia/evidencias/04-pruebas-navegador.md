# Evidencia: pruebas de navegador (Playwright + Microsoft Edge)

Comando: `npm run test:e2e` en `frontend/`, con la API (:3000), el Front (:3001, `next start`) y PostgreSQL en ejecución. Fecha: 2026-12-01, ~17:00 CST.

Primera ejecución: 4/7 aprobadas. Dos fallas eran de selectores de la prueba (el route announcer de Next también tiene role=alert; el asterisco de campo obligatorio altera el label). La tercera era un **bug real**: el aviso de sesión expirada se perdía (corregido en el commit `fix(frontend): conservar el aviso de sesion expirada al recibir 401`).

Ejecución final:
```

Running 7 tests using 1 worker

  ok 1 e2e\catalog.spec.ts:27:1 › HU-03: login inválido muestra error genérico y no guarda token (790ms)
  ok 2 e2e\catalog.spec.ts:39:1 › HU-02/HU-03: admin inicia sesión, ve el catálogo y la sesión persiste al recargar (1.1s)
  ok 3 e2e\catalog.spec.ts:63:1 › HU-02: crear, validar, editar y eliminar un producto (admin) (1.8s)
  ok 4 e2e\catalog.spec.ts:124:1 › HU-04: el manager consulta pero no ve opciones de crear, editar ni eliminar (876ms)
  ok 5 e2e\catalog.spec.ts:137:1 › HU-03: cerrar sesión descarta el token y vuelve al login (677ms)
  ok 6 e2e\catalog.spec.ts:146:1 › Sesión inválida: un token rechazado por la API redirige al login con aviso (302ms)
  ok 7 e2e\catalog.spec.ts:160:1 › Responsive: el listado es usable en móvil (614ms)

  7 passed (8.1s)
```

Capturas en `ia/evidencias/capturas/`. Las pruebas también fallan si la consola del navegador registra errores de JavaScript (no hubo).
