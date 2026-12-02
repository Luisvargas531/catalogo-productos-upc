# 03 · Seguimiento del proyecto

Estados: PENDIENTE · EN PROGRESO · IMPLEMENTADO · VALIDADO (con evidencia) · BLOQUEADO.
Horas en CST (America/El_Salvador, UTC‑6). Las horas de `git log` aparecen en la zona del equipo (UTC‑5), una hora más.

| # | Actividad | Estado | Inicio | Fin | Evidencia / notas |
|---|---|---|---|---|---|
| 1 | Inspección del paquete (PDF, CSV, compose, env, README) | VALIDADO | 16:26 | 16:28 | Análisis del CSV con awk: 120 filas y ~20 anomalías (DT-05) |
| 2 | Verificación del entorno | VALIDADO | 16:26 | 16:28 | Node 22.14, npm 10.9, Git 2.53, Docker 29.7, Compose v5.4. Docker Desktop estaba detenido y se inició. No hay `gh` |
| 3 | Decisiones bloqueantes consultadas al candidato | VALIDADO | 16:28 | 16:29 | `ia/prompts/01-decisiones-del-candidato.md` |
| 4 | Matriz, plan y decisiones técnicas + commit | VALIDADO | 16:29 | 16:33 | `f1fd8e3`; los documentos se escribieron antes de cualquier código |
| 5 | Copia de compose, CSV y `.env` (SHA-256 verificado) | VALIDADO | 16:33 | 16:33 | `c736197` |
| 6 | PostgreSQL con el compose entregado | VALIDADO | 16:34 | 16:36 | El puerto 5432 lo ocupaba `<CONTENEDOR_POSTGRES_EXISTENTE>` (otro proyecto). Detenerlo fue denegado por la política de permisos; se usó `POSTGRES_PORT=5433` solo en la shell |
| 7 | Scaffolding Nest + Next | VALIDADO | 16:36 | 16:40 | El CLI de Nest 12 generaba Vitest; se usó Nest 11 (Jest) por HU-E1. `e91ab3b`, `e76ac0f` |
| 8 | Migración inicial | VALIDADO | 16:41 | 16:43 | `17c71b8`, `01-migracion-inicial.md` |
| 9 | Carga CSV idempotente | VALIDADO | 16:43 | 16:44 | `a462d1b`, `02-carga-inicial.md` |
| 10 | Auth (login, guards, roles, filtro de errores) | VALIDADO | 16:44 | 16:46 | `e0472fe` |
| 11 | Catálogo, productos y health | VALIDADO | 16:46 | 16:49 | `28347aa`, `5cd75d8`, `0b6b3e7` |
| 12 | Pruebas HTTP con curl | VALIDADO | 16:48 | 16:50 | Detectados 2 defectos de mensajes (login sin password, id `NaN`), corregidos en `5976075` y `5cd75d8`. `03-pruebas-api.md` |
| 13 | Front: sesión, login, listado, detalle y formularios | VALIDADO | 16:50 | 16:53 | `3fc831c` … `44c4e7f` |
| 14 | Pruebas de navegador (Playwright) | VALIDADO | 16:54 | 16:59 | 1.ª ejecución 4/7: **bug real** de sesión expirada, corregido en `3f8c15c`. Final 7/7. `04-pruebas-navegador.md` |
| 15 | Pruebas Jest unitarias y e2e (HU-E1) | VALIDADO | 16:59 | 17:03 | 40 + 12, luego 46 + 12. `9023400`, `d1216db` |
| 16 | Revisión de seguridad | VALIDADO | 17:03 | 17:04 | `06-seguridad.md` |
| 17 | README | VALIDADO | 17:04 | 17:05 | `76d3ae7` |
| 18 | Validación desde un clon limpio | VALIDADO | 17:05 | 17:10 | `07-validacion-desde-cero.md`; corrigió el conteo de escenarios HTTP (44, no 45) |
| 19 | Plan de pruebas y matriz actualizada | VALIDADO | 17:10 | 19:15 | Hubo una pausa de la sesión de ~2 h entre 17:12 y 19:15 |
| 20 | Carpeta `ia/` (README, conversaciones) y guía de defensa | VALIDADO | 19:15 | 19:21 | `7282ae7`, `3ed21ac`; comando `migration:create` de la guía verificado |
| 21 | Push al repositorio público y verificación | BLOQUEADO | | | Falta la URL del repositorio vacío (la crea el candidato; no hay `gh`) |

## Cambios respecto al plan inicial
- **Tiempo:** el desarrollo fue mucho más rápido que la estimación (unos 45 min frente a ~4 h previstas para backend y frontend), lo que permitió completar los tres extras y la validación desde cero.
- **Nest 11 en lugar del último CLI:** el CLI de Nest 12 genera Vitest y oxlint; el PDF pide Jest (HU-E1).
- **Puerto 5433 local:** decisión operativa en la máquina de desarrollo. No afecta archivos versionados.
- **Pruebas adicionales:** se agregaron TP-43 y TP-60 como pruebas unitarias porque inicialmente quedaron NO EJECUTADAS.

## Registro de riesgos (actualizado)
| Riesgo | Mitigación | Estado |
|---|---|---|
| Interpretación incorrecta del enunciado | Matriz 01 + decisiones confirmadas con el candidato | Cerrado |
| Requisitos de seguridad contradictorios | Enfoque híbrido documentado (DT-05 a DT-17) | Cerrado; el candidato debe poder defenderlo |
| El evaluador prueba el contrato literal (`X-Jwt-Secret`, GET delete) | Rutas conservadas; respuestas explicativas (405) y README | Aceptado |
| Conexión a PostgreSQL / puerto ocupado | Validación temprana; `POSTGRES_PORT` documentado en el README | Cerrado |
| Incompatibilidad de dependencias | Lockfiles + `npm ci` en clon limpio | Cerrado |
| Fallas de autenticación | 23 casos de auth en curl, Jest y Playwright | Cerrado |
| Errores de integración | Playwright Front → API → BD | Cerrado |
| Exposición de secretos | `git grep` + revisión del bundle | Cerrado |
| Vulnerabilidades en dependencias | Analizadas; requieren versiones mayores | Aceptado (documentado) |
| Repositorio remoto inaccesible | Pendiente de la URL del candidato | **Abierto** |
| Pausa de sesión de ~2 h | Margen suficiente (terminó con ~2 h 45 min restantes) | Cerrado |

## Fase de auditoría y correcciones (2026-12-01)

| # | Actividad | Estado | Inicio | Fin | Evidencia / notas |
|---|---|---|---|---|---|
| 22 | Auditoría final independiente (prompt 02) | VALIDADO | 19:25 | 19:37 | `07-auditoria-final.md`: 0 críticos, 4 altos, 6 medios, 8 bajos; literal 75,5 % |
| 23 | Autorización de correcciones (prompt 03) | VALIDADO | 19:40 | 19:40 | Decisiones del candidato |
| 24 | CORS `*` sin credenciales | VALIDADO | 19:41 | 19:45 | `84a4029`, `08-cors.md` |
| 25 | Alias `GET /products/:id/delete` | VALIDADO | 19:45 | 19:48 | `4aaf81f`; e2e |
| 26 | PATCH parcial | VALIDADO | 19:45 | 19:48 | `b0047d9`; 7 unitarias + 4 e2e |
| 27 | JWT de 12 h configurable | VALIDADO | 19:48 | 19:50 | `fde393b`; e2e TTL |
| 28 | Dependencias (overrides) | VALIDADO | 19:50 | 19:59 | `6628113`; audit producción 0 |
| 29 | Anonimización + ensayo de saneamiento del historial | VALIDADO (historial pendiente de autorización) | 19:59 | 20:03 | `dd03bbb`; `08` §6 |
| 30 | Regresión completa tras `npm ci` | VALIDADO | 20:03 | 20:12 | `17cded8`, `09-regresion-auditoria.md` |
| 31 | Documentación: decisiones, README, matriz v2, plan de pruebas, guía y RC | VALIDADO | 20:12 | 20:22 | `d26c403` … `08-validacion-release-candidate.md` |
| 32 | Saneamiento del historial (prompt 04) | VALIDADO | 20:32 | 20:42 | 47/47 commits equivalentes; 0 datos personales; 0 secretos |
| 33 | Push y verificación del repositorio público | VALIDADO | 21:03 | 21:06 | URL recibida a las ~21:02 (el prompt 04 la traía sin completar). Push 21:04:15 CST; verificación anónima: 48/48 commits, `main` = remoto |
| 34 | Envío del correo de entrega | PENDIENTE (candidato) | | | Lo realiza el candidato |
