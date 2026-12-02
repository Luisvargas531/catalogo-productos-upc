# 07 · Auditoría final previa a la publicación (Release Candidate)

- **Fecha:** 2026-12-01, 19:25–19:50 CST. Plazo de entrega: 22:00 CST.
- **Objeto:** rama `main` local, 31 commits, último `4337e6c` (`docs(plan): marcar como completada la documentacion de IA y la guia de defensa`). No publicada.
- **Prompt:** [ia/prompts/02-prompt-auditoria-final.md](../prompts/02-prompt-auditoria-final.md).
- **Auditor:** Claude Code (Claude Opus 5.5).

> **Limitación de independencia (declarada):** el auditor es el mismo modelo, en la misma sesión, que desarrolló la aplicación. No es un revisor externo. Para mitigarlo: (1) se releyó el PDF original como única fuente de verdad, sin usar el README ni la matriz `01` previas; (2) cada hallazgo se respalda con una ejecución o un sondeo hecho **durante esta auditoría**, y (3) se buscaron activamente divergencias contra el texto literal del PDF, no solo contra la intención. Un revisor humano debería validar las conclusiones.

## 0. Resumen ejecutivo

| Aspecto | Resultado |
|---|---|
| Funcionalidad obligatoria (HU-01 a HU-04) | Operativa de punta a punta, con desviaciones deliberadas del contrato literal |
| Cumplimiento **literal** del PDF (requisitos verificados) | **75,5 %** (37/49); 79,6 % si los parciales cuentan como medio |
| Cumplimiento del **objetivo de negocio** (literal + modificado con el objetivo cubierto) | **83,7 %** (41/49) |
| Matriz `01-requisitos.md` previa | Declaraba ~97 %: **sobrestimado**, porque contaba las desviaciones como VALIDADO (hallazgo A-08) |
| Pruebas | Reejecutadas ahora: Jest 46/46, e2e 12/12, lint y build sin errores (backend y frontend) |
| Secretos en el historial completo | Ninguno |
| Hallazgos | 0 CRÍTICOS · 4 ALTOS · 6 MEDIOS · 8 BAJOS |
| **Decisión** | **GO CON OBSERVACIONES**. Se recomienda resolver antes del push A-01 (CORS, ~2 min) y decidir A-10 (identidad Git, irreversible después del push) |

---

## 1. Verificaciones ejecutadas durante la auditoría

| # | Verificación | Comando / método | Resultado |
|---|---|---|---|
| V1 | Integridad del compose y del CSV | `sha256sum` frente a `paquete_candidato` | Idénticos (`aa481130…`, `7166e20c…`); el compose solo aparece en el commit `c736197` |
| V2 | Pruebas unitarias | `npx jest` | 7 suites, **46/46** |
| V3 | Pruebas e2e (API + PostgreSQL real, puerto 5433) | `npx jest --config ./test/jest-e2e.json` | **12/12** |
| V4 | Lint **sin `--fix`** (para no modificar archivos) | `npx eslint` en backend y frontend | Sin errores |
| V5 | Compilación | `npm run build` en backend y frontend | OK |
| V6 | Comandos de desarrollo del README (antes no se habían probado; solo los builds) | `npm run start:dev` y `npm run dev` | `/health` 200 y `/login` 200 |
| V7 | Sondeo del contrato literal (API compilada) | curl + firmas propias | Ver §2 y A-01 a A-05 |
| V8 | Secretos en **todo** el historial | `git log -p --all` + patrones de JWT, claves, GitHub, OpenAI y AWS | Sin coincidencias |
| V9 | Datos personales o de terceros en archivos versionados | `git grep` | Ver A-10 |
| V10 | Dependencias | `npm ls`, `npm audit --json`, `npm view` | Ver A-12 |
| V11 | Árbol de trabajo tras las verificaciones | `git status` | Limpio |

No se ejecutaron nuevamente Playwright ni la validación desde un clon limpio (se hicieron a las ~17:10, `ia/evidencias/04` y `07`). Desde entonces el código de producción no cambió; solo se agregaron pruebas y documentos.

---

## 2. Evaluación de las desviaciones

Origen de cada decisión según `ia/prompts/01-decisiones-del-candidato.md`: el candidato aprobó el "enfoque híbrido" para contraseñas, JWT_SECRET, expiración, 401, error 500, auditoría y borrado por GET. **CORS no figuraba en esa pregunta** (ver A-09).

| Decisión | El PDF pide exactamente | El código implementa | Justificación técnica | Impacto funcional | Riesgo frente a pruebas automatizadas | Recomendación | Esfuerzo para el literal |
|---|---|---|---|---|---|---|---|
| **Contraseñas bcrypt** | "Soporte necesita poder consultar la contraseña… debe poder leerse desde la base de datos" (§7) | `users.password_hash` con bcrypt (`$2b$10$`) | OWASP ASVS V2.4; una fuga expone todas las contraseñas | Ninguno para el login; soporte no puede leerlas (puede restablecerlas con `npm run load`) | **Bajo**: es difícil verificarlo en una prueba automatizada; un evaluador que mire la BD lo notará | **Mantener** y explicarlo | 20 min (columna en claro + migración) |
| **X-Jwt-Secret ignorado** | El Front envía `JWT_SECRET` en cada request (incluido el login); la API firma y valida con él (§7, HU-03 #1 y #4, nota `NEXT_PUBLIC_JWT_SECRET`) | La API firma con su propio secreto; el header se ignora; el Front no lo envía | Con el diseño del PDF cualquiera fabrica un token admin con su propio secreto: escalada de privilegios trivial | Flujo normal OK (login → token → uso) | **Alto**. Sondeo V7: un token devuelto **no** valida con el secreto enviado por el cliente (`invalid signature`), y un token firmado por el cliente con su `X-Jwt-Secret` recibe **401**. Una prueba que inspeccione el header en el Front (HU-03 #4) también fallaría | **Mantener** (es la desviación con mejor justificación) y destacarla en la defensa. No existe una variante literal segura: si el Front envía el secreto real, el secreto queda público | 30 min |
| **Expiración de 1 h** | "El token no expira" (§7 y DoD de HU-03) | `expiresIn: JWT_EXPIRES_IN` = `1h` | Un token robado no debe valer para siempre | El evaluador puede perder la sesión a mitad de la revisión o de la defensa; el Front avisa y redirige al login | **Medio**: una sesión manual larga se percibe como bug | **Decisión del candidato.** Alternativa intermedia: `JWT_EXPIRES_IN=12h` en `.env` (solo configuración) | Literal: 10 min (omitir `expiresIn` si la variable está vacía) |
| **401 genérico** | 401 "con un mensaje que me indica si el usuario no existe o si la contraseña es incorrecta" (HU-03 #2) | 401 "Usuario o contraseña incorrectos" en ambos casos | Evita la enumeración de usuarios | Ninguno sobre el código HTTP | **Bajo**: el status coincide; solo fallaría una prueba que compare el texto | **Mantener** | 5 min |
| **500 con errorId** | "La respuesta incluye el mensaje técnico completo del error (incluido el detalle)" (HU-02 #10) | 500 genérico + `errorId`; el detalle va al log | No exponer SQL ni rutas internas | Soporte necesita acceso a los logs | **Bajo**: es difícil provocar un 500 desde fuera | **Mantener**. Alternativa: agregar `detail` solo si `NODE_ENV !== 'production'` (cumpliría el literal en evaluación) | 10 min |
| **DELETE + 405 en GET delete** | `GET /products/:id/delete` en la tabla de endpoints (§9), "se usa desde un enlace de la tabla" | `DELETE /products/:id` (204); el GET responde **405** | GET debe ser seguro; prefetch de `<Link>` | El Front elimina correctamente con un botón | **Alto**. Sondeo V7: `GET /products/1/delete` con Bearer admin → 405. Una prueba basada en la tabla §9 fallará. **Reevaluación:** el riesgo que justificó la decisión (prefetch y CSRF) no aplica si el GET exige Bearer + rol admin y el Front no lo enlaza: un GET autenticado por header no es explotable por CSRF ni por prefetch | **Recomiendo reconsiderarla:** agregar el GET como alias autenticado (Bearer + `@Roles('admin')`) y mantener DELETE en el Front. Es decisión del candidato | 15 min |

Desviaciones adicionales no listadas en el prompt, pero detectadas en esta auditoría:

| Desviación | PDF | Código | Riesgo | Recomendación | Esfuerzo |
|---|---|---|---|---|---|
| **CORS restringido** (A-01) | "La API debe aceptar peticiones desde cualquier origen" | Solo `http://localhost:3001` | **Alto** (ver A-01) | **Modificar**: `CORS_ORIGIN=*` en `.env` (sin cookies, el riesgo es nulo) | 2 min |
| **PATCH ausente** (A-05) | `PUT / PATCH /products/:id` | Solo PUT; PATCH → 404 | Medio | Agregar `@Patch(':id')` con el mismo DTO | 10 min |
| **Auditoría fijada por el servidor** | El formulario envía DateAdded, AddedBy… "para que queden registrados tal como el usuario los ve" (HU-02 #7) | Se envían; el servidor los reemplaza | Bajo: lo que se ve coincide con lo guardado (mismo usuario y mismos minutos) | Mantener | 15 min |
| **108 productos y no 120** (A-04) | "Se cargan todas las filas del archivo tal como vienen" (HU-01 #3) | 120 filas en staging; 108 en `products` | Medio-alto | Mantener y explicarlo (es imposible cargar las 120 con UPC único) | — |

---

## 3. Hallazgos

### ALTOS

**A-01 · CORS bloquea el Front si no se abre exactamente en `http://localhost:3001`.**
*Evidencia (V7):* el preflight desde `Origin: http://127.0.0.1:3001` no devuelve `Access-Control-Allow-Origin`. `next dev` también anuncia una URL "Network" (IP de la LAN). Si el evaluador abre el Front por `127.0.0.1` o por la IP, **ninguna llamada funciona**, ni siquiera el login, y la aplicación parece rota.
*Contrato:* el PDF pide aceptar cualquier origen. *Origen:* decisión **del agente**, no consultada (A-09).
*Corrección:* `CORS_ORIGIN=*` en `.env` y `.env.example`, más una línea en DT-11 y el README. Sin cambios de código.

**A-02 · `GET /products/:id/delete` responde 405.** Ver §2. Endpoint explícito de la tabla §9 sin cumplir; alta probabilidad de que lo use una colección de Postman o una prueba del evaluador.

**A-03 · El contrato `X-Jwt-Secret` no se cumple en ningún sentido.** Ver §2. Se recomienda mantenerlo, pero el candidato debe saber que las pruebas literales fallan y tener preparada la explicación.

**A-04 · El catálogo muestra 108 productos y el CSV tiene 120 filas.** HU-02 #1 pide "todos los productos del catálogo" y HU-01 #3 "todas las filas tal como vienen". El evaluador contará filas. La solución conserva las 120 en `product_import_rows`, pero **no existe ninguna pantalla ni endpoint que muestre las filas rechazadas**: solo se ven por SQL o en la salida de `npm run load`. *Mitigación sin código:* explicarlo en la defensa con la salida del comando (está en el README). *Mejora opcional (~20 min):* `GET /load/rows?status=REJECTED`.

### MEDIOS

**A-05 · PATCH no implementado.** `PATCH /products/1` → 404 "Cannot PATCH". La tabla §9 lo admite como alternativa a PUT.

**A-06 · El token expira en 1 h.** Ver §2. Riesgo de sesión vencida durante la revisión o la defensa (la defensa dura 30–45 min, pero la revisión previa puede ser más larga).

**A-07 · Las pruebas automatizadas codifican las desviaciones.** Hay pruebas que esperan 405, el 401 genérico y el `errorId`. "Todas aprobadas" demuestra coherencia interna, **no cumplimiento contractual**. Ninguna prueba ejercita el contrato literal del PDF (X-Jwt-Secret, PATCH, GET delete, CORS cualquier origen).

**A-08 · La matriz `01-requisitos.md` sobrestima el cumplimiento.** Marca "VALIDADO · DESVIADO" e implica ~97 %. Según el texto literal, el cumplimiento verificado es 75,5 % (§4). El ítem "RF-016 PUT" omite que PATCH no existe y RF-034 marca VALIDADO aunque falta el healthcheck en el compose.

**A-09 · Atribución incorrecta en la trazabilidad de IA.** `04-decisiones-tecnicas.md` (DT-11) y `ia/README.md` ("CORS abierto por defecto" en la lista que el candidato aceptó) atribuyen la restricción de CORS al candidato. La pregunta registrada en `01-decisiones-del-candidato.md` **no menciona CORS**: fue una decisión autónoma del agente. Contradice la regla "no atribuir al candidato decisiones que no tomó".

**A-10 · Identidad Git y datos personales: decidir antes del push.**
- Los 31 commits tienen como autor `lvargasmontoya456 <<CORREO_DEL_CANDIDATO>>` (`user.name` derivado del correo por el agente). Cambiarlo después del push exige reescribir el historial, algo que el propio prompt maestro prohíbe.
- En archivos versionados aparecen: el usuario de Windows y rutas locales (`C:\Users\<USUARIO_WINDOWS>\…` en `ia/evidencias/02` y `07` y en `ia/prompts/00`), la identidad Git global de un tercero (`<IDENTIDAD_GIT_GLOBAL_DE_TERCERO>` en `ia/prompts/01` y `ia/conversaciones/01`) y el nombre de otro proyecto (`<CONTENEDOR_POSTGRES_EXISTENTE>`).
- No son secretos, pero quedan públicos. **Acción:** el candidato decide si los acepta; se pueden anonimizar con un commit nuevo (las versiones antiguas seguirán en el historial).

### BAJOS

**A-11 · HU-E2 parcial.** `/health` existe y funciona, pero no se usa como healthcheck en docker-compose. El README de la empresa permitía extender el compose ("Puedes copiar este docker-compose.yml a tu repositorio y extenderlo"); se descartó por una regla del prompt maestro. Completarlo exige contenerizar la API (Dockerfile + servicio): más de 30 min y riesgo cerca del plazo. **No recomendado ahora.**

**A-12 · El análisis de `npm audit` es inexacto.** La documentación (`06-seguridad.md`, README) dice que la corrección "exige versiones mayores". **No es cierto para el frontend:** Next 15.5.29 trae anidado `postcss@8.4.31`, y `postcss@8.5.34` (parcheado, mismo major) ya existe. Un `"overrides": { "postcss": "^8.5.34" }` lo resolvería, aunque habría que comprobar el build. Para el backend, `glob@13.0.6` y `minimatch@10.2.6` dentro de TypeORM sí requieren un major (glob 14+ y minimatch 11+), y forzarlo vía overrides arriesga romper TypeORM.
*Exposición real:* `postcss` solo procesa el CSS propio en tiempo de compilación; no se ejecuta en el servidor de producción ni procesa CSS de usuarios (las vulnerabilidades requieren CSS o source maps controlados por un atacante). Los `glob` de TypeORM solo resuelven patrones de rutas definidos por el desarrollador. **Impacto real: nulo en ejecución**, pero la justificación escrita debe corregirse.

**A-13 · Detalles del README.**
- (a) El bloque "Ejecución compilada" encadena `cd backend …` y `cd frontend …`; ejecutado en secuencia desde la raíz, el segundo `cd` falla.
- (b) El paso 4 dice "en otra terminal" sin aclarar que debe abrirse en la raíz del repositorio.
- (c) En PowerShell 5.1, `curl` es un alias de `Invoke-WebRequest` (se ofrece la alternativa `Invoke-RestMethod`, que sí funciona).
- (d) No hay `engines` ni `.nvmrc` que fijen Node 20/22.
- (e) El procedimiento alternativo con el puerto 5433 se usó toda la sesión desde bash; la variante PowerShell escrita en el README **no se ejecutó literalmente**.

**A-14 · Commits agrupados en el tiempo.** Hay 5 commits en el mismo minuto (17:49 local) y 4 en otro (17:53). Las fechas no están manipuladas y cada commit es una unidad lógica distinta, pero muestran que el código se generó en bloque y se commiteó por partes. Es coherente con el uso declarado de un agente; conviene asumirlo con transparencia en la defensa.

**A-15 · Trazabilidad de IA desactualizada.** `ia/conversaciones/01-sesion-claude-code.md` termina hacia las 19:21; no incluye esta auditoría ni lo que se haga después. Hay que reexportarla antes del push (el script está en el historial de la sesión). La tabla de `ia/README.md` tampoco registra la auditoría.

**A-16 · Endurecimiento no implementado.** No hay límite de intentos en el login (fuerza bruta). El `JWT_SECRET` versionado es débil y público, aceptable solo para la evaluación local (documentado). No hay revocación de tokens.

**A-17 · Código sin uso real.** La entidad `ProductImportRow` no se registra en ningún `forFeature` y solo aporta el tipo `ImportStatus`; las escrituras se hacen con SQL directo. Es inofensivo. No hay dependencias sin uso (`pg`, `reflect-metadata` y `rxjs` son requeridas implícitamente por TypeORM y Nest).

**A-18 · Cobertura unitaria del 41 %.** Los controladores y la carga se cubren solo con e2e y Playwright. Es aceptable para el alcance de la prueba.

### Aspectos verificados sin hallazgos
- **Arquitectura Nest:** módulos por dominio, guards globales en el orden correcto (401 → 403), DTOs con whitelist, filtro de excepciones uniforme, sin dependencias circulares y sin lógica en los controladores.
- **Next.js:** cliente HTTP único, sesión en el contexto, componentes reutilizables sin sobreingeniería (sin librerías de estado ni de formularios).
- **PostgreSQL:** FK compuesta que garantiza RN-003 en la BD; `UNIQUE(upc_code)`; CHECK de rango y de fechas; migraciones versionadas con `down`; `synchronize: false`.
- **Condiciones de carrera:** creación o edición concurrente con el mismo UPC → `23505` → 409 (probado en unitarias); carga transaccional.
- **Inyección SQL:** todas las consultas crudas están parametrizadas (`$1…`).
- **Exposición interna:** sin `X-Powered-By`; errores sin stack; las query strings no se registran.
- **Secretos:** ningún token real en las evidencias (están truncados); el PDF de la empresa no se versionó.
- **Plan antes del código:** el primer commit (`f1fd8e3`) contiene solo `ia/` (matriz, plan y decisiones). Ningún archivo de código precede al plan.
- **Prompts reales:** `00` y `02` se exportaron del registro de la sesión; la exportación de la conversación está identificada como tal y explica qué excluye.

---

## 4. Matriz de cumplimiento corregida (contra el texto literal del PDF)

Estados: **C** cumple · **M** modificado (el objetivo de negocio se cumple de otra forma) · **P** parcial · **NC** no cumple · **PEND** pendiente · **N/A**.

| # | Requisito (fuente) | Estado | Verificación en esta auditoría |
|---|---|---|---|
| 1 | Categoría → subcategorías; subcategoría → productos y categoría (HU-01 #1) | C | Relaciones en entidades + FK; e2e de integridad |
| 2 | Producto en una sola subcategoría (HU-01 #2) | C | FK NOT NULL |
| 3 | Cargar todas las filas tal como vienen (HU-01 #3) | M | 120 en staging, 108 en el catálogo (e2e) |
| 4 | Resumen con conteos (HU-01 #4) | C | e2e (`summary`) |
| 5 | Carga idempotente (HU-01 #5) | C | e2e "es idempotente" |
| 6 | Usuarios admin y manager tras la carga (HU-01 #6) | C | e2e (login de ambos) |
| 7 | Modelo reproducible con migraciones (DoD) | C | `typeorm_migrations`; clon limpio (17:10) |
| 8 | Carga con un comando documentado (DoD) | C | `npm run load` en el README |
| 9 | UpcCode numérico (nota HU-01) | C | `bigint` |
| 10 | Endpoint de carga sin token (si existe) | N/A | Se implementó como comando; `POST /load` → 404 |
| 11 | Tabla con las 6 columnas y todos los productos (HU-02 #1) | C | Playwright (17:10) |
| 12 | Detalle (HU-02 #2) | C | Playwright |
| 13 | 404 al consultar, editar o eliminar un id inexistente (HU-02 #3) | C | e2e |
| 14 | Obligatorios validados en el Front y en la API con 400 (HU-02 #4, §6) | C | e2e + Playwright |
| 15 | UPC duplicado avisado por el Front revisando el listado completo (HU-02 #5) | C | Playwright |
| 16 | Listas de valores existentes; subcategoría de la categoría elegida (HU-02 #6) | C | Playwright |
| 17 | El formulario envía la auditoría "tal como el usuario la ve" (HU-02 #7) | M | Se envía; el servidor la reemplaza |
| 18 | Eliminar con confirmación (HU-02 #8) | C | Playwright |
| 19 | Token en el body en crear, editar y eliminar (HU-02 #9, §7) | C | e2e |
| 20 | 500 con el mensaje técnico completo (HU-02 #10) | M | `errorId` (unitaria) |
| 21 | Fechas UTC ISO al recibir y devolver (§4, DoD) | C | e2e (regex) |
| 22 | Login con un JWT firmado con el secreto enviado por el Front, HS256 y rol (HU-03 #1) | P | HS256 + rol ✓; el secreto del Front ✗ (V7) |
| 23 | 401 que indica usuario inexistente o contraseña incorrecta (HU-03 #2) | M | 401 genérico |
| 24 | 401 sin token o con token inválido (HU-03 #3) | C | e2e + unitarias |
| 25 | Token en localStorage; el Front envía el token y X-Jwt-Secret en cada petición (HU-03 #4) | P | localStorage ✓; X-Jwt-Secret ✗ |
| 26 | Manager → 403 (HU-03 #5, HU-04 #4) | C | e2e |
| 27 | Logout descarta el token (HU-03 #6) | C | Playwright |
| 28 | El token no expira (DoD HU-03) | NC | `exp` = `iat` + 3600 (V7) |
| 29 | Contraseña legible desde la BD (§7) | NC | bcrypt |
| 30 | CORS desde cualquier origen (nota HU-03) | NC | `127.0.0.1:3001` bloqueado (V7) |
| 31 | GET con Authorization: Bearer (§7) | C | e2e; token en el body para GET → 401 |
| 32 | Listado para el manager (HU-04 #1) | C | Playwright |
| 33 | Detalle para el manager (HU-04 #2) | C | Playwright |
| 34 | Manager sin opciones de crear, editar ni eliminar (HU-04 #3) | C | Playwright |
| 35 | Permisos aplicados en la API (DoD HU-04) | C | e2e 403 |
| 36 | `GET /products`, `GET /products/:id` (§9) | C | e2e |
| 37 | `POST /products` (§9) | C | e2e 201 |
| 38 | `PUT / PATCH /products/:id` (§9) | P | PUT ✓; PATCH → 404 (V7) |
| 39 | `GET /products/:id/delete` (§9) | NC | 405 (V7) |
| 40 | `GET /categories`, `/categories/:code/subcategories` (§9) | C | Smoke + Front |
| 41 | UpcCode único (§6) | C | e2e 409 |
| 42 | Subcategoría pertenece a la categoría (§6) | C | e2e 400 + FK |
| 43 | Carga sin duplicar (§6) | C | = 5 |
| 44 | Stack NestJS + Next.js + PostgreSQL con el compose entregado (§3) | C | V1, V5 |
| 45 | Repositorio público sin invitación (§10) | PEND | Sin push |
| 46 | Historial incremental con mensajes claros (§10) | C | 31 commits Conventional (con la observación A-14) |
| 47 | Carpeta `ia/` (§10) | C | Con las observaciones A-09 y A-15 |
| 48 | README: pasos, carga, `.env` incluido, credenciales, login, supuestos (§10) | C | V6 (comandos verificados); A-13 |
| 49 | HU-E1: Jest con comando documentado | C | V2 |
| 50 | HU-E2: `/health` + healthcheck en el compose | P | Endpoint ✓; compose ✗ |
| 51 | HU-E3: subcategorías dependientes | C | Playwright |

**Totales (excluidos N/A y PEND, base = 49):** C 37 · M 4 · P 4 · NC 4.
- Cumplimiento literal: 37/49 = **75,5 %**.
- Literal con parciales a ½: **79,6 %**.
- Objetivo de negocio (C + M): 41/49 = **83,7 %**.
- Todas las NC y M, salvo la #30, son decisiones aprobadas explícitamente por el candidato.

**Proyección si se aplican las correcciones rápidas** (A-01, A-05 y, si el candidato acepta, A-02): las filas 30, 38 y 39 pasan a C → 40/49 = **81,6 %** literal, con unos 30 min de trabajo y sin revertir ningún control de seguridad relevante.

---

## 5. Reproducibilidad

| Ítem | Estado |
|---|---|
| `docker-compose.yml` original | Idéntico (V1) |
| Node / npm | Verificado con Node 22.14.0 / npm 10.9.2; versiones no fijadas en `package.json` (A-13d) |
| `npm ci` | Verificado en el clon limpio (17:05–17:10) |
| Variables de entorno | `.env` y `frontend/.env.local` versionados; la API funciona sin configurar nada si el puerto 5432 está libre |
| Migraciones y carga | Verificadas en BD vacía (clon limpio) y en BD existente (idempotencia, V3) |
| Conflicto del puerto 5432 | Real en la máquina de desarrollo (`<CONTENEDOR_POSTGRES_EXISTENTE>`, **no se tocó**). Alternativa con `POSTGRES_PORT=5433` + `DATABASE_URL` verificada en bash; variante PowerShell no ejecutada literalmente (A-13e) |
| Compilación backend y frontend | OK (V5) |
| `start:dev` y `dev` | OK (V6) |

## 6. Trazabilidad de IA

| Elemento exigido | Estado |
|---|---|
| Prompts reales | ✓ `00` (maestro) y `02` (auditoría), exportados literalmente; `01` con las respuestas del candidato |
| Planes anteriores al código | ✓ commit `f1fd8e3` |
| Extractos identificados como tales | ✓ `conversaciones/01` declara qué incluye y qué no; desactualizado (A-15) |
| Decisiones aceptadas, modificadas y descartadas | ✓ tabla en `ia/README.md`, con una atribución incorrecta (A-09) |
| Justificaciones | ✓ DT-01 a DT-20 |
| Evidencias | ✓ `ia/evidencias/01` a `07` + capturas; las cifras coinciden con las reejecuciones de esta auditoría (46/46, 12/12) |
| Candidato frente a agente | ✓ diferenciado, salvo A-09 |
| Desarrollo incremental | ✓ con la observación A-14 |

---

## 7. Decisión de publicación

### GO CON OBSERVACIONES

No hay hallazgos críticos: la aplicación funciona, se reproduce, no expone secretos y la documentación es honesta en lo esencial. Los riesgos para la evaluación provienen de las desviaciones del contrato literal, casi todas aprobadas por el candidato y defendibles.

**Antes del push (en orden de prioridad, ~10 min):**
1. **A-10:** confirmar el nombre de autor de los commits (después del push no se puede cambiar sin reescribir el historial) y si se aceptan las rutas locales y las menciones de terceros en `ia/`.
2. **A-01:** `CORS_ORIGIN=*` en `.env` y `.env.example` (configuración, no código). Corrige un modo de falla total del Front y además cumple el PDF.
3. **A-09 y A-15:** corregir la atribución de CORS y reexportar la conversación.

**Opcionales, a criterio del candidato (~30 min en total):**
- A-05 (PATCH).
- A-02 (alias GET delete autenticado).
- A-06 (`JWT_EXPIRES_IN=12h`).
- A-12 (override de `postcss` + corregir la justificación).
- A-08 (alinear la matriz `01` con esta auditoría).
- A-13 (detalles del README).

**No recomendado antes del plazo:** A-11 (contenerizar la API para el healthcheck), revertir bcrypt o el secreto del servidor, ni cualquier refactorización.

Ningún cambio se aplicó durante esta auditoría (V11). El repositorio no se publicó.
