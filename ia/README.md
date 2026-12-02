# Uso de inteligencia artificial en esta prueba

## Resumen

La solución se construyó con **un agente de IA (Claude Code)** que trabajó a partir de un prompt maestro escrito por el candidato. El agente analizó el enunciado y planificó; luego implementó, probó y documentó, con commits incrementales. El candidato intervino en **cuatro decisiones** al inicio que el agente le consultó explícitamente: el tratamiento de los requisitos inseguros, la estrategia de carga del CSV, el repositorio y la ubicación del proyecto. Al final, pidió una **auditoría independiente** y **autorizó expresamente** un conjunto de correcciones (prompts `02` y `03`).

Para leer este documento conviene distinguir tres orígenes:
- **Candidato:** decisiones tomadas o aprobadas por el candidato. Quedan registradas literalmente en [prompts/01-decisiones-del-candidato.md](prompts/01-decisiones-del-candidato.md).
- **Agente:** decisiones autónomas de Claude Code. **No fueron revisadas por el candidato durante la sesión**; el candidato debe revisarlas antes de la defensa (la guía [planes/06-guia-defensa-tecnica.md](planes/06-guia-defensa-tecnica.md) está pensada para eso).
- **Entorno:** restricciones aplicadas por la política de permisos de Claude Code, que bloqueó algunas acciones del agente.

## Herramientas utilizadas

| Herramienta | Modelo | Propósito |
|---|---|---|
| Claude Code (extensión de VS Code, modo autónomo) | Claude Opus 5.5 (`claude-opus-5-5`) | Análisis del PDF y del CSV, planificación, código backend y frontend, pruebas, documentación y commits |

No se usaron otras herramientas de IA (Copilot, ChatGPT, Cursor, etc.).

## Historial de Git saneado antes de la primera publicación

Antes del primer push, y con **autorización expresa del candidato** ([prompts/04](prompts/04-prompt-autorizacion-publicacion.md)), se reescribió el historial local **solo para eliminar datos personales** y referencias ajenas al proyecto: el usuario de Windows en rutas locales, la identidad Git global de un tercero, el correo personal dentro de los documentos y los nombres de otros proyectos. Se hizo así:
- Respaldo previo en un bundle de Git **fuera** del repositorio (no se publica).
- `git filter-branch --tree-filter`, aplicado solo a los archivos de texto de `ia/` y al README.
- **Se conservaron** los 47 commits, su orden, autor, fechas de autoría y de commit, y sus mensajes (verificado campo por campo contra el registro previo).
- Ningún archivo funcional cambió en ningún commit; el árbol final quedó idéntico (`172db52…`).
- Solo cambiaron 10 documentos de `ia/`. Los identificadores SHA cambiaron como consecuencia.
- Se eliminaron las referencias de respaldo y los objetos antiguos (`refs/original`, reflog, `gc`). El historial resultante tiene 0 coincidencias de datos personales y 0 secretos.

La cronología y las unidades incrementales de trabajo son las reales. Evidencia en `planes/08-validacion-release-candidate.md` §6.

## Contenido de esta carpeta

| Ruta | Contenido |
|---|---|
| [prompts/00-prompt-maestro.md](prompts/00-prompt-maestro.md) | Prompt maestro del candidato, **texto literal** exportado del registro de la sesión |
| [prompts/01-decisiones-del-candidato.md](prompts/01-decisiones-del-candidato.md) | Las 4 preguntas del agente, las opciones ofrecidas y las respuestas del candidato |
| [prompts/02-prompt-auditoria-final.md](prompts/02-prompt-auditoria-final.md) | Prompt del candidato que pide una auditoría previa a la publicación (literal, anonimizado) |
| [prompts/03-prompt-autorizacion-correcciones.md](prompts/03-prompt-autorizacion-correcciones.md) | Correcciones que el candidato **autorizó expresamente** tras la auditoría (literal, anonimizado) |
| [planes/01-requisitos.md](planes/01-requisitos.md) | Matriz de trazabilidad: 64 requisitos con estado y evidencia |
| [planes/02-plan-implementacion.md](planes/02-plan-implementacion.md) | Plan inicial: arquitectura, endpoints, modelo, riesgos y tiempos |
| [planes/03-seguimiento.md](planes/03-seguimiento.md) | Avance real con horas, cambios al plan y registro de riesgos |
| [planes/04-decisiones-tecnicas.md](planes/04-decisiones-tecnicas.md) | 20 decisiones (DT-01 a DT-20) con alternativas y quién las tomó |
| [planes/05-plan-pruebas.md](planes/05-plan-pruebas.md) | 66 casos de prueba trazados a requisitos, con resultado |
| [planes/06-guia-defensa-tecnica.md](planes/06-guia-defensa-tecnica.md) | Guía para la defensa, con preguntas probables y respuestas sustentadas en el código |
| [prompts/04-prompt-autorizacion-publicacion.md](prompts/04-prompt-autorizacion-publicacion.md) | Autorización final: saneamiento del historial, decisiones ratificadas y congelamiento funcional (literal, anonimizado) |
| [planes/07-auditoria-final.md](planes/07-auditoria-final.md) | Auditoría previa a la publicación: 18 hallazgos y cumplimiento literal recalculado (se conserva sin cambios de contenido, solo anonimizada) |
| [planes/08-validacion-release-candidate.md](planes/08-validacion-release-candidate.md) | Segunda validación: qué se corrigió, qué queda pendiente y decisión final de publicación |
| [conversaciones/01-sesion-claude-code.md](conversaciones/01-sesion-claude-code.md) | Exportación literal de los mensajes visibles de la sesión (sin el razonamiento interno del modelo) |
| [evidencias/](evidencias/) | Salidas reales de migraciones, carga, curl, Jest, Playwright, seguridad, validación desde cero y capturas |

## Cómo se usó la IA, por fase

1. **Análisis (agente).** Lectura del PDF y del CSV. El agente detectó por su cuenta: (a) requisitos de seguridad que parecen trampas deliberadas; (b) la contradicción entre "cargar todas las filas tal como vienen" y "UPC único", y (c) unas 20 anomalías del CSV, confirmadas con `awk` antes de afirmarlas.
2. **Decisión (candidato).** El agente se detuvo **una vez** y presentó las alternativas con una recomendación. El candidato eligió el enfoque **híbrido** de seguridad y **staging + rechazos** para el CSV.
3. **Planificación (agente).** Matriz, plan y decisiones, en un commit **anterior a cualquier código**.
4. **Implementación (agente).** Commits por módulo: BD → carga → auth → catálogo → productos → health → front.
5. **Verificación (agente).** Cuatro capas de pruebas reales: curl (44 escenarios), Jest (46 unitarias + 12 e2e), Playwright (7 flujos en Edge) y una validación desde un clon limpio con una BD vacía.

## Trazabilidad de decisiones y resultados

| Fecha (CST) | Herramienta | Actividad | Resultado propuesto | Decisión | Justificación | Verificación | Responsable |
|---|---|---|---|---|---|---|---|
| 01‑dic 16:29 | Claude Code | Requisitos inseguros del PDF | 3 opciones: literal, literal con banderas, híbrido (recomendado) | **Aceptado: híbrido** | Respetar el contrato evaluable sin introducir vulnerabilidades | TP-12 a TP-23, TP-35, TP-38, TP-58 a TP-61 | Candidato |
| 01‑dic 16:29 | Claude Code | CSV con datos inválidos | 3 opciones: forzar todo, descartar inválidas, staging (recomendado) | **Aceptado: staging + rechazos** | Ningún registro se pierde y el catálogo queda consistente | TP-02 a TP-10 | Candidato |
| 01‑dic 16:29 | Claude Code | Identidad de Git y remoto | Usar el correo del candidato en el repo local; el candidato crea el repo | **Aceptado** | No existe `gh`; el remoto requiere la cuenta del candidato | `git log` | Candidato |
| 01‑dic 16:36 | Claude Code | Scaffolding con el CLI de Nest más reciente (v12) | Proyecto con Vitest y oxlint | **Descartado** | El PDF pide Jest (HU-E1). Se regeneró con Nest 11 | `npm test` con Jest | Agente |
| 01‑dic 16:36 | Claude Code | Detener el contenedor `<CONTENEDOR_POSTGRES_EXISTENTE>` (otro proyecto) para liberar el puerto 5432 | `docker stop <CONTENEDOR_POSTGRES_EXISTENTE>` | **Bloqueado por el entorno** | Afectaba un proyecto ajeno. El agente usó `POSTGRES_PORT=5433` solo en su shell, sin tocar archivos versionados | `01-migracion-inicial.md` | Entorno → Agente |
| 01‑dic 16:41 | Claude Code | Modelo de datos | FK compuesta, UPC `bigint` con relleno a 12 dígitos, staging | **Aceptado** (DT-03, DT-04) | Integridad garantizada por la BD; cumple "UPC numérico" sin perder ceros | TP-01, TP-06, TP-11 | Agente |
| 01‑dic 16:47 | Claude Code | Comando para reiniciar la API: `taskkill /IM node.exe` (todos los procesos node) | — | **Bloqueado por el entorno**; el agente lo reemplazó por terminar solo el PID propio, tras verificarlo | Habría cerrado procesos ajenos (p. ej. VS Code) | — | Entorno → Agente |
| 01‑dic 16:48 | Claude Code | DTO de login | Decoradores en un orden que, con `stopAtFirstError`, reportaba "máximo 100 caracteres" cuando faltaba el password | **Modificado** | Mensaje incorrecto detectado en las pruebas curl | TP-15, commit `5976075` | Agente |
| 01‑dic 16:48 | Claude Code | `ParseIdPipe` | El mensaje mostraba `'NaN'` porque el ValidationPipe global convierte el parámetro antes | **Modificado** | Detectado en las pruebas curl | TP-27 | Agente |
| 01‑dic 16:55 | Claude Code | Redirección ante un 401 en el Front | La redirección a `/login?expired=1` era pisada por el layout protegido | **Modificado** (bug real) | Detectado por Playwright | TP-55, commit `3f8c15c` | Agente |
| 01‑dic 17:00 | Claude Code | Pruebas Jest generadas | 4 errores de lint de tipado (`no-unsafe-*`) | **Modificado** | Calidad de código | Lint sin errores | Agente |
| 01‑dic 17:03 | Claude Code | `npm audit fix --force` | Actualizar a Next 16 y TypeORM 1.x | **Descartado** | Cambios mayores sin evaluar, cerca del plazo; vulnerabilidades solo de compilación | `06-seguridad.md` | Agente |
| 01‑dic 17:05 | Claude Code | Documentación propia | El README decía "45 escenarios" HTTP | **Modificado** a 44 | La validación desde cero mostró la cifra real | `07-validacion-desde-cero.md` | Agente |
| 01‑dic 17:10 | Claude Code | Plan de pruebas | TP-43 (health con BD caída) y TP-60 (500 sin detalle) quedaron NO EJECUTADOS | **Modificado**: se agregaron pruebas unitarias | Evitar declarar cubierto lo que no se probó | 46/46 | Agente |
| 01‑dic 19:15 | Claude Code | Documentos de seguimiento | Horas estimadas de la planificación que no coincidían con los commits; afirmación de "más de 30 commits" | **Modificado** con las horas reales y el conteo real | Honestidad de la trazabilidad | `git log` | Agente |
| 01‑dic 19:25 | Claude Code | Auditoría final (prompt 02) | 18 hallazgos: 0 críticos, 4 altos, 6 medios, 8 bajos. Cumplimiento literal 75,5 % (la matriz previa sugería ~97 %) | **Aceptado** por el candidato como base de las correcciones | Medir contra el texto literal del PDF y no contra la propia implementación | `07-auditoria-final.md` | Agente (auditor) |
| 01‑dic 19:25 | Claude Code | Atribución de CORS en DT-11 e `ia/README.md` | Se atribuía al candidato una restricción que el agente decidió solo | **Corregido** | La pregunta del 16:29 no mencionaba CORS | `01-decisiones-del-candidato.md` | Agente (autocorrección) |
| 01‑dic 19:40 | Claude Code | CORS restringido (A-01) | `CORS_ORIGIN=*` sin credenciales | **Aceptado** (prompt 03) | El PDF lo pide; el Front fallaba desde 127.0.0.1 | `08-cors.md`, Playwright 8/8 | Candidato |
| 01‑dic 19:40 | Claude Code | `GET /products/:id/delete` respondía 405 (A-02) | Alias autenticado (Bearer + admin, no-store) que reutiliza `remove` | **Aceptado** (prompt 03); **revierte** la decisión DT-09 | Contrato §9; el riesgo original no aplica a un GET autenticado por header | e2e 19/19 | Candidato |
| 01‑dic 19:40 | Claude Code | PATCH ausente (A-05) | `PartialType` + `applyChanges` compartido con PUT | **Aceptado** (prompt 03) | Contrato §9 `PUT / PATCH` | 7 unitarias + 4 e2e | Candidato |
| 01‑dic 19:40 | Claude Code | Expiración de 1 h (A-06) | 12 h configurable | **Aceptado** (prompt 03) | Que la sesión no expire durante la evaluación | e2e TTL = 43200 s | Candidato |
| 01‑dic 19:40 | Claude Code | Contrato `X-Jwt-Secret`, bcrypt, 401 genérico, 500 con errorId | Mantener | **Ratificado** (prompt 03) | Seguridad; no hay variante literal segura para X-Jwt-Secret | api-smoke: el token del cliente → 401 | Candidato |
| 01‑dic 19:55 | Claude Code | Dependencias (A-12) | Overrides `postcss ^8.5.34` (front) y `typeorm → glob ^15` (back) | **Aceptado**; se **descartó** `npm audit fix --force` | Corrige producción sin cambios mayores directos | `npm audit`: front 0, back prod 0 | Agente (autorizado) |
| 01‑dic 20:00 | Claude Code | Endpoint para consultar filas rechazadas (A-04) | No agregarlo | **Descartado** | El PDF exige no perder registros y un resumen, no su consulta (DT-24) | `product_import_rows` 120/120 | Agente (criterio del prompt 03) |
| 01‑dic 20:02 | Claude Code | Datos personales en `ia/` (A-10) | Marcadores de anonimización; saneamiento del historial ensayado en un clon desechable | Archivos actuales **anonimizados**; reescritura del historial **pendiente de autorización** | Privacidad sin reescribir historia sin permiso | `08` §6 | Candidato (autoriza) / Agente (ejecuta) |
| 01‑dic 20:32 | Claude Code | Saneamiento del historial (prompt 04) | `filter-branch` sobre los documentos de `ia/`, con respaldo externo | **Ejecutado** con autorización expresa | Privacidad antes de la primera publicación | 47/47 commits con metadatos idénticos; 0 diferencias de código; 0 datos personales | Candidato (autoriza) / Agente (ejecuta) |
| 01‑dic 20:10 | Claude Code | Playwright 1.ª ejecución 7/8 | Repetir sin cambios | 2.ª ejecución 8/8; ambas registradas | La falla fue `ERR_NETWORK_IO_SUSPENDED` del sistema operativo, no de la app | `09-regresion-auditoria.md` | Agente |

## Lo que se aceptó, modificó y descartó, y por qué

**Requisitos del PDF que el agente propuso no cumplir literalmente** (el candidato aceptó el enfoque; el detalle está en DT-06 a DT-13):
contraseñas legibles, secreto JWT enviado por el Front, token sin expiración, 401 que revela si el usuario existe, 500 con el detalle técnico, auditoría definida por el cliente y borrado con GET. **Corrección (auditoría A-09):** una versión anterior de este documento incluía aquí "CORS abierto por defecto", pero esa restricción fue una decisión autónoma del agente, no consultada. Tras la auditoría, el candidato autorizó **revertir** el borrado por GET (ahora alias autenticado) y CORS (ahora `*`), y **ratificó** bcrypt, el secreto solo en el servidor, el 401 genérico y el 500 con `errorId`; la expiración pasó a 12 h.

**Requisitos conservados aunque el agente señaló sus riesgos** (DT-14 a DT-17): login por GET con credenciales en la URL, token en `localStorage`, token en el body de las mutaciones y `.env` versionado. Se conservaron porque forman parte del contrato evaluable y su riesgo es acotado en un entorno local.

**Errores de la IA corregidos gracias a las pruebas** (no se detectaron leyendo el código): los tres defectos de las filas 16:48–16:55 de la tabla anterior. Esto justifica haber exigido pruebas reales antes de dar algo por terminado.

## Limitaciones identificadas en el uso de IA

- **Revisión humana.** Durante la construcción, el candidato revisó las 4 decisiones iniciales. Después revisó los resultados de la auditoría y autorizó expresamente las correcciones del prompt 03. El detalle del código y las demás decisiones técnicas son del agente; el candidato debe revisarlos antes de la defensa (guía `06`).
- **Afirmaciones que hubo que corregir.** El agente reportó cifras que luego tuvo que corregir (45 → 44 escenarios; horas estimadas; número de commits). Toda cifra de esta carpeta se recalculó contra salidas reales.
- **Versiones recientes.** El conocimiento del modelo sobre las versiones más nuevas de Nest y Next puede quedar desactualizado (ocurrió con el CLI de Nest 12). Por eso se usaron versiones estables conocidas.
- **Razonamiento interno.** La exportación de la conversación no incluye el razonamiento interno del modelo, solo los mensajes visibles.

## Verificaciones realizadas

Todas tienen evidencia en [evidencias/](evidencias/): migración (`01`), carga e idempotencia (`02`), 44 escenarios HTTP (`03`), 7 flujos de navegador con capturas (`04`), Jest 46 + 12 (`05`), seguridad y auditoría (`06`) e instalación desde un clon limpio (`07`).
