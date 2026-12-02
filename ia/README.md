# Uso de inteligencia artificial en esta prueba

## Resumen

La solución se construyó con **un agente de IA (Claude Code)** que trabajó a partir de un prompt maestro escrito por el candidato. El agente analizó el enunciado y planificó; luego implementó, probó y documentó, con commits incrementales. El candidato intervino en **cuatro decisiones** que el agente le consultó explícitamente: el tratamiento de los requisitos inseguros, la estrategia de carga del CSV, el repositorio y la ubicación del proyecto.

Para leer este documento conviene distinguir tres orígenes:
- **Candidato:** decisiones tomadas o aprobadas por el candidato. Quedan registradas literalmente en [prompts/01-decisiones-del-candidato.md](prompts/01-decisiones-del-candidato.md).
- **Agente:** decisiones autónomas de Claude Code. **No fueron revisadas por el candidato durante la sesión**; el candidato debe revisarlas antes de la defensa (la guía [planes/06-guia-defensa-tecnica.md](planes/06-guia-defensa-tecnica.md) está pensada para eso).
- **Entorno:** restricciones aplicadas por la política de permisos de Claude Code, que bloqueó algunas acciones del agente.

## Herramientas utilizadas

| Herramienta | Modelo | Propósito |
|---|---|---|
| Claude Code (extensión de VS Code, modo autónomo) | Claude Opus 5.5 (`claude-opus-5-5`) | Análisis del PDF y del CSV, planificación, código backend y frontend, pruebas, documentación y commits |

No se usaron otras herramientas de IA (Copilot, ChatGPT, Cursor, etc.).

## Contenido de esta carpeta

| Ruta | Contenido |
|---|---|
| [prompts/00-prompt-maestro.md](prompts/00-prompt-maestro.md) | Prompt maestro del candidato, **texto literal** exportado del registro de la sesión |
| [prompts/01-decisiones-del-candidato.md](prompts/01-decisiones-del-candidato.md) | Las 4 preguntas del agente, las opciones ofrecidas y las respuestas del candidato |
| [planes/01-requisitos.md](planes/01-requisitos.md) | Matriz de trazabilidad: 64 requisitos con estado y evidencia |
| [planes/02-plan-implementacion.md](planes/02-plan-implementacion.md) | Plan inicial: arquitectura, endpoints, modelo, riesgos y tiempos |
| [planes/03-seguimiento.md](planes/03-seguimiento.md) | Avance real con horas, cambios al plan y registro de riesgos |
| [planes/04-decisiones-tecnicas.md](planes/04-decisiones-tecnicas.md) | 20 decisiones (DT-01 a DT-20) con alternativas y quién las tomó |
| [planes/05-plan-pruebas.md](planes/05-plan-pruebas.md) | 66 casos de prueba trazados a requisitos, con resultado |
| [planes/06-guia-defensa-tecnica.md](planes/06-guia-defensa-tecnica.md) | Guía para la defensa, con preguntas probables y respuestas sustentadas en el código |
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

## Lo que se aceptó, modificó y descartó, y por qué

**Requisitos del PDF que el agente propuso no cumplir literalmente** (el candidato aceptó el enfoque; el detalle está en DT-06 a DT-13):
contraseñas legibles, secreto JWT enviado por el Front, token sin expiración, 401 que revela si el usuario existe, 500 con el detalle técnico, auditoría definida por el cliente, borrado con GET y CORS abierto por defecto.

**Requisitos conservados aunque el agente señaló sus riesgos** (DT-14 a DT-17): login por GET con credenciales en la URL, token en `localStorage`, token en el body de las mutaciones y `.env` versionado. Se conservaron porque forman parte del contrato evaluable y su riesgo es acotado en un entorno local.

**Errores de la IA corregidos gracias a las pruebas** (no se detectaron leyendo el código): los tres defectos de las filas 16:48–16:55 de la tabla anterior. Esto justifica haber exigido pruebas reales antes de dar algo por terminado.

## Limitaciones identificadas en el uso de IA

- **Revisión humana limitada.** Durante la sesión, el candidato solo revisó las 4 decisiones consultadas. El resto del código y de las decisiones técnicas es del agente, y **el candidato debe revisarlo antes de la defensa**.
- **Afirmaciones que hubo que corregir.** El agente reportó cifras que luego tuvo que corregir (45 → 44 escenarios; horas estimadas; número de commits). Toda cifra de esta carpeta se recalculó contra salidas reales.
- **Versiones recientes.** El conocimiento del modelo sobre las versiones más nuevas de Nest y Next puede quedar desactualizado (ocurrió con el CLI de Nest 12). Por eso se usaron versiones estables conocidas.
- **Razonamiento interno.** La exportación de la conversación no incluye el razonamiento interno del modelo, solo los mensajes visibles.

## Verificaciones realizadas

Todas tienen evidencia en [evidencias/](evidencias/): migración (`01`), carga e idempotencia (`02`), 44 escenarios HTTP (`03`), 7 flujos de navegador con capturas (`04`), Jest 46 + 12 (`05`), seguridad y auditoría (`06`) e instalación desde un clon limpio (`07`).
