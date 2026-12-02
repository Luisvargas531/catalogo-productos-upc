# Evidencia: revisión de seguridad básica

Fecha: 2026-12-01 ~17:15 CST. Solo se probó el entorno local de la prueba; no se ejecutaron pruebas contra sistemas externos.

## Pruebas de la API (detalle en `03-pruebas-api.md`)
| Escenario | Resultado |
|---|---|
| Endpoints protegidos sin token | 401 |
| Token con firma alterada | 401 |
| Token firmado con otro secreto (simula que el atacante envía su propio `X-Jwt-Secret`) | 401 |
| Token `alg: none` | 401 (la verificación solo admite `HS256`) |
| Token expirado | 401 |
| Manager en POST, PUT o DELETE | 403 |
| Login con usuario inexistente o contraseña incorrecta | Mismo 401 y mismo mensaje (sin enumeración) |
| Inyección SQL en campos (`1' OR '1'='1`, `; DROP TABLE`) | 400 por validación. Además, todas las consultas usan parámetros (`$1`, …) o el ORM; no se concatena SQL |
| Id fuera de rango (`99999999999`) | 400 (antes de llegar a la BD) |
| JSON malformado | 400 |
| Campos no permitidos en el body | 400 (`forbidNonWhitelisted`) |
| Errores 500 | Respuesta sin stack ni SQL, con `errorId` para correlacionar con el log |
| CORS desde un origen no permitido | Sin `Access-Control-Allow-Origin` (el navegador bloquea) |
| Header `X-Powered-By` | Deshabilitado |

## Contraseñas
`users.password_hash` contiene hashes bcrypt (`$2b$10$…`, ver `02-carga-inicial.md`). No existe ninguna columna con la contraseña en claro.

## Secretos en Git
- `git grep` de patrones de JWT, claves privadas y tokens de GitHub, OpenAI o AWS: **sin coincidencias**.
- Archivos `.env` versionados por requisito del PDF §10: `.env`, `.env.example` y `frontend/.env.local`. Solo contienen las credenciales de Postgres del `docker-compose.yml` entregado, un `JWT_SECRET` de desarrollo (el valor de ejemplo de la empresa) y la URL de la API. **En cualquier entorno real `JWT_SECRET` debe sobrescribirse con una variable de entorno del proceso, que tiene prioridad sobre el `.env`.**
- El Front no tiene `NEXT_PUBLIC_JWT_SECRET`. Se buscó el secreto en el bundle compilado (`frontend/.next/static`): **no aparece**.

## Auditoría de dependencias (`npm audit --omit=dev`)
| Proyecto | Hallazgo | Severidad | Análisis | Decisión |
|---|---|---|---|---|
| backend | `glob` y `minimatch` dentro de `typeorm@0.3.31` | moderada | Solo se usan para resolver los patrones de rutas de entidades y migraciones, que define el desarrollador. Ninguna entrada de usuario llega a ellos | Aceptado. La corrección exige `typeorm@1.x` (cambio mayor e incompatible) |
| frontend | `postcss` empaquetado dentro de `next@15.5.29` | alta | Afecta el procesamiento de CSS en tiempo de compilación y solo procesa CSS propio del proyecto, nunca CSS de usuarios | Aceptado. La corrección exige `next@16` (cambio mayor). Se recomienda actualizar fuera del plazo de la prueba |

No se ejecutó `npm audit fix --force` porque introduce versiones mayores sin evaluar su impacto.

---

## Actualización tras la auditoría final (~20:00 CST)

**Corrección de una afirmación previa:** este documento decía que corregir `postcss` exigía Next 16. **Era incorrecto.** El `postcss@8.4.31` anidado en Next 15 se reemplaza por `postcss@8.5.34` (mismo major) mediante `overrides`. Se aplicó y se verificó con `npm ci`, build, lint y Playwright (DT-22).

| Proyecto | Antes | Después | Verificación |
|---|---|---|---|
| frontend | 2 (1 alta, 1 moderada) | **0** (`npm audit`) | `npm ls postcss` → `8.5.34` en ambos consumidores |
| backend (producción) | 3 moderadas (`typeorm → glob → minimatch`) | **0** (`npm audit --omit=dev`) | override `typeorm → glob ^15` (`minimatch@11.0.10`); `migration:show`, `load`, 53 unitarias y 19 e2e |
| backend (desarrollo) | — | 19 moderadas | Cadena `jest → test-exclude → glob/minimatch` y `@nestjs/cli → glob`. Corren solo en la máquina del desarrollador, sobre patrones definidos en la configuración; no forman parte de `dist/`. Su corrección exige Jest/Nest CLI de un major superior. Riesgo residual: un patrón malicioso en la configuración del proyecto, que ya implica control del repositorio |

**CORS (DT-11b):** ahora `CORS_ORIGIN=*`, con `credentials: false`. La API no usa cookies; el token viaja en `Authorization` o en el body, así que el wildcard no permite que otro sitio use la sesión del usuario: el atacante necesitaría el token, que no se envía automáticamente.

**Alias GET delete (DT-09b):** exige Bearer y rol admin (401/403, probados) y la respuesta lleva `Cache-Control: no-store`. Todas las respuestas de la API llevan ahora `no-store`.

**Historial de Git:** 0 secretos en `git log -p --all`. Los datos personales del historial se analizan en `ia/planes/08-validacion-release-candidate.md` §6.
