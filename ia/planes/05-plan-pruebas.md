# 05 · Plan y resultados de pruebas

Estados: APROBADO · FALLIDO · BLOQUEADO · NO EJECUTADO · NO APLICA.
"Resultado obtenido" refleja la **última ejecución** (validación desde cero del 2026-12-01, ~17:10 CST), salvo que se indique otra cosa.

Abreviaturas de evidencia:
- **E2** `ia/evidencias/02-carga-inicial.md`
- **E3** `03-pruebas-api.md` (curl)
- **E4** `04-pruebas-navegador.md` (Playwright)
- **E5** `05-pruebas-jest.md`
- **E6** `06-seguridad.md`
- **E7** `07-validacion-desde-cero.md`
- **U** prueba unitaria Jest · **I** prueba e2e Jest/Supertest · **P** prueba Playwright

## Base de datos y carga

| ID | Requisito | Escenario | Datos de entrada | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| TP-01 | RT-004 | Migraciones en BD vacía | `npm run migration:run` | 5 tablas + tabla de control | Tablas creadas con FK compuesta, UNIQUE y CHECK | APROBADO | E7, `01-migracion-inicial.md` |
| TP-02 | RF-003, RF-005 | Primera carga | `data/productos.csv` (120 filas) | Resumen con conteos | 5 categorías, 17 subcategorías y 108 productos | APROBADO | E2, E7 |
| TP-03 | RF-004, RN-005 | Ninguna fila se pierde | 120 filas | 120 filas en `product_import_rows` | 120 (108 LOADED, 2 DUPLICATE, 10 REJECTED) | APROBADO | E2 |
| TP-04 | RF-006, RN-004 | Carga repetida | Segunda ejecución | 0 productos nuevos y totales iguales | 0 nuevos; totales sin cambio | APROBADO | E2, I |
| TP-05 | RF-007 | Usuarios creados | Carga | admin y manager pueden iniciar sesión | Login 200 para ambos | APROBADO | E3, I |
| TP-06 | RT-006 | UPC con cero inicial | Fila Id 102 `010433218194` | Se conserva al leer | API devuelve `010433218194` | APROBADO | E3 |
| TP-07 | RN-006 | UPC inválidos en el CSV | 11 dígitos, `4.24E+11`, letra `O` | Rechazados con motivo, sin corregir | REJECTED con motivo | APROBADO | E2, U |
| TP-08 | RN-003 | Subcategoría de otra categoría en el CSV | `BEB` + `LAC-LEC` | Rechazada | REJECTED | APROBADO | E2, U |
| TP-09 | RNF-001 | Fechas inválidas en el CSV | 30‑feb, `15/03/2026 10:00`, Updated < Added | Rechazadas | REJECTED | APROBADO | E2, U |
| TP-10 | RF-003 | CSV con comillas y comas | Ids 109, 110 (válidos) y 118 (coma sin comillas) | 109 y 110 cargados; 118 rechazado | Según lo esperado | APROBADO | E2, U |
| TP-11 | RF-001 | Integridad Categoría → SubCategoría → Producto | Consulta SQL de huérfanos | 0 huérfanos | 0 | APROBADO | I |

## Autenticación y autorización

| ID | Requisito | Escenario | Datos de entrada | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| TP-12 | RF-008, RT-005 | Login válido | admin / Admin123! | 200 `{accessToken}`; HS256 con `role` | Según lo esperado; `exp` = 1h | APROBADO | E3, U, I |
| TP-13 | RF-009 | Contraseña incorrecta | admin / mala | 401 genérico | 401 "Usuario o contraseña incorrectos" | APROBADO | E3, U, I, P |
| TP-14 | RF-009 | Usuario inexistente | nadie@… | 401 idéntico (DT-07) | 401 idéntico | APROBADO | E3, U |
| TP-15 | RF-008 | Login sin password | sin `password` | 400 indicando el campo | 400 "password es obligatorio" | APROBADO | E3 |
| TP-16 | RF-010 | Sin token | GET /products, /categories | 401 | 401 | APROBADO | E3, I, U |
| TP-17 | RF-010 | Token manipulado | firma alterada | 401 | 401 | APROBADO | E3, U |
| TP-18 | RF-010 | Token expirado | `exp` en el pasado | 401 | 401 | APROBADO | E3, U |
| TP-19 | DT-12 | Token firmado con otro secreto | HMAC con otro secreto | 401 | 401 | APROBADO | E3, U |
| TP-20 | DT-12 | `alg: none` | sin firma | 401 | 401 | APROBADO | E3 |
| TP-21 | RF-011, RN-007 | Manager crea, edita o elimina | token manager | 403 | 403 en POST, PUT y DELETE | APROBADO | E3, I, U |
| TP-22 | RF-030 | Token en el body para mutaciones | `{token, …}` | Aceptado y retirado del DTO | 201 y body sin `token` | APROBADO | E3, U |
| TP-23 | RF-030 | Token en el body para GET | GET con body | 401 | 401 | APROBADO | U |

## Productos y catálogo

| ID | Requisito | Escenario | Datos de entrada | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| TP-24 | RF-012 | Listar | GET /products | 200 con todos los productos | 108 productos | APROBADO | E3, I |
| TP-25 | RF-013 | Detalle | GET /products/21 | 200 con todos los campos | Según lo esperado | APROBADO | E3 |
| TP-26 | RF-014 | Id inexistente | GET, PUT y DELETE /products/999999 | 404 con mensaje | 404 "El producto con id … no existe" | APROBADO | E3, I |
| TP-27 | RF-014 | Id inválido | `abc`, `99999999999` | 400 (no 500) | 400 | APROBADO | E3 |
| TP-28 | RN-001 | Crear sin obligatorios | `{}` | 400 con los 3 campos | 400 con `errors` por campo | APROBADO | E3, U, I |
| TP-29 | RN-001 | Editar sin subCategoryCode | PUT | 400 | 400 | APROBADO | E3 |
| TP-30 | RN-006 | UPC con letras o numérico | `12345678901O`, `123456789012` (número) | 400 | 400 | APROBADO | E3, U |
| TP-31 | RN-002 | UPC duplicado al crear | `010433218194` | 409 | 409 | APROBADO | E3, U, I |
| TP-32 | RN-002 | UPC de otro producto al editar | PUT | 409 | 409 | APROBADO | E3 |
| TP-33 | RN-003 | Subcategoría de otra categoría | `BEB` + `LAC-LEC` | 400 | 400 | APROBADO | E3, U, I |
| TP-34 | RN-003 | Categoría inexistente | `ZZZ` | 400 | 400 | APROBADO | E3, U |
| TP-35 | RF-015, DT-08 | Crear válido con auditoría falsa | `addedBy: hacker` | 201; auditoría del servidor | 201; `addedBy` = admin | APROBADO | E3, U |
| TP-36 | RF-016 | Editar válido | PUT | 200; se conserva `dateAdded` | Según lo esperado | APROBADO | E3, U, I |
| TP-37 | RF-017 | Eliminar | DELETE | 204; luego 404 | Según lo esperado | APROBADO | E3, I |
| TP-38 | DT-09 | Eliminar por GET | GET /products/:id/delete | 405 explicativo | 405 | **SUPERADO** | Comportamiento reemplazado por el alias autenticado (DT-09b); ver TP-71 a TP-73 |
| TP-39 | RF-018, RF-019 | Categorías y subcategorías | GET /categories, /categories/lac/subcategories | 200; 404 si no existe | Según lo esperado | APROBADO | E3 |
| TP-40 | RNF-001 | Formato de fechas | Respuestas | `YYYY-MM-DDTHH:mm:ssZ` | Según lo esperado | APROBADO | I |
| TP-41 | RNF-004 | Validación estricta | campo extra, JSON malformado | 400 | 400 | APROBADO | E3 |
| TP-42 | RF-034 | Health | GET /health | 200 `{database: up}` | Según lo esperado | APROBADO | E3, I |
| TP-43 | RF-034 | Health con la BD caída | `DataSource.query` falla (simulado) | 503 `{database: down}` | 503 | APROBADO | U (`health.controller.spec.ts`). No se detuvo la BD real |

## Front (navegador real, Playwright + Edge)

| ID | Requisito | Escenario | Datos de entrada | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| TP-44 | RF-020 | Login con campos vacíos e inválidos | — / contraseña mala | Mensajes por campo y error genérico | Según lo esperado | APROBADO | P, captura 01 |
| TP-45 | RF-021 | Sesión persiste al recargar | reload | Sigue en /products; token en localStorage | Según lo esperado | APROBADO | P |
| TP-46 | RF-023 | Tabla con las columnas exigidas | admin | 6 columnas y ≥100 filas | Según lo esperado | APROBADO | P, captura 02 |
| TP-47 | RF-024 | Detalle | Ver producto | Todos los campos | Según lo esperado | APROBADO | P, captura 03 |
| TP-48 | RF-025 | Validación del formulario | envío vacío | 3 mensajes de obligatorio | Según lo esperado | APROBADO | P, captura 04 |
| TP-49 | RF-026 | Aviso de UPC duplicado antes de enviar | `010433218194` | Mensaje junto al campo | Según lo esperado | APROBADO | P, captura 05 |
| TP-50 | RF-027, RF-035 | Subcategorías dependientes | LAC → BEB | Lista filtrada; selección limpiada | Según lo esperado | APROBADO | P |
| TP-51 | RF-028 | Crear y editar con confirmación y listado actualizado | UPC aleatorio | Aviso + fila visible | Según lo esperado | APROBADO | P, captura 06 |
| TP-52 | RF-029 | Eliminar con confirmación | diálogo | Desaparece del listado | Según lo esperado | APROBADO | P, captura 07 |
| TP-53 | RF-031 | Manager sin opciones de escritura | manager | Sin Nuevo/Editar/Eliminar | Según lo esperado | APROBADO | P, captura 08 |
| TP-54 | RF-022 | Logout | botón | localStorage vacío; /products redirige al login | Según lo esperado | APROBADO | P |
| TP-55 | RF-021 | Sesión inválida o expirada | token falso en localStorage | Redirección a /login?expired=1 con aviso | Falló en la 1.ª ejecución (bug real); aprobado tras la corrección | APROBADO | P, E4 |
| TP-56 | RNF | Responsive | 390×844 | Usable | Según lo esperado | APROBADO | P, captura 09 |
| TP-57 | RNF | Sin errores de consola | flujos admin | 0 errores JS | 0 | APROBADO | P |

## Seguridad, calidad y entrega

| ID | Requisito | Escenario | Datos de entrada | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| TP-58 | RNF-007 | Contraseñas con hash | `SELECT password_hash` | Prefijo `$2b$` | `$2b$10$` | APROBADO | E2 |
| TP-59 | Seguridad | Inyección SQL | `' OR '1'='1`, `DROP TABLE` | 400; sin error SQL | 400 | APROBADO | E3, E6 |
| TP-60 | RNF-005 | Error 500 sin información interna | Error con texto de SQL interno | 500 con `errorId`, sin stack ni SQL; detalle en log con el mismo id | Según lo esperado | APROBADO | U (`all-exceptions.filter.spec.ts`) |
| TP-61 | RNF-003 | CORS | Origen :3001 frente a otro | Permitido o bloqueado | Según lo esperado | APROBADO | E3 |
| TP-62 | RE-005 | Secretos en Git | `git grep` de patrones | Sin coincidencias | Sin coincidencias | APROBADO | E6 |
| TP-63 | Seguridad | Dependencias | `npm audit --omit=dev` | Analizado | 2 hallazgos de compilación aceptados | APROBADO | E6 |
| TP-64 | RT-001/002 | Compilación y lint | build + lint | Sin errores | Sin errores | APROBADO | E7 |
| TP-65 | RE-004 | Instalación desde cero según README | clon limpio | Todo funcional | Todo funcional | APROBADO | E7 |
| TP-66 | RE-001 | Repositorio público accesible | URL | Accesible sin sesión | — | PENDIENTE | Depende de la URL del candidato |

**Totales (sin TP-66):** 65 casos · 65 APROBADOS · 0 FALLIDOS · 0 NO EJECUTADOS.
TP-43 y TP-60 quedaron como NO EJECUTADO en la primera versión del plan; luego se cubrieron con pruebas unitarias.
Pruebas automatizadas: Jest unitarias 46/46 · Jest e2e 12/12 · Playwright 7/7 · curl 44 escenarios.

---

## Actualización tras la auditoría y las correcciones (2026-12-01, ~20:05–20:12 CST)

Evidencia: **E8** `ia/evidencias/08-cors.md` · **E9** `ia/evidencias/09-regresion-auditoria.md`. Las pruebas ahora verifican el **contrato del PDF**, no solo el comportamiento elegido. Las pruebas que esperaban 405 se reemplazaron por las del alias; no se eliminó ninguna prueba que fallara.

| ID | Requisito (PDF) | Escenario | Datos de entrada | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|
| TP-67 | §9 PUT / PATCH | PATCH parcial | `{token, upcDescription}` | 200; el resto intacto | Según lo esperado | APROBADO | U, I, E9 |
| TP-68 | §9 + RN-001 | PATCH que vacía un obligatorio | `upcCode: ""` | 400 | 400 | APROBADO | U, I, E9 |
| TP-69 | §9 | PATCH sin campos editables | `{token}` | 400 | 400 | APROBADO | U, I, E9 |
| TP-70 | RN-002, RN-003 | PATCH con UPC de otro producto / categoría incoherente | `010433218194` / `LAC` | 409 / 400 | 409 / 400 | APROBADO | U, I |
| TP-71 | §9 GET delete | Alias sin token / manager / id inválido | — | 401 / 403 / 400; el producto sigue existiendo | Según lo esperado (verificado en la BD) | APROBADO | I, E9 |
| TP-72 | §9 GET delete | Alias con Bearer admin | id válido | 204 + `Cache-Control: no-store`; luego 404 | Según lo esperado | APROBADO | I, E9 |
| TP-73 | §9 GET delete | Alias repetido | id ya eliminado | 404 con `no-store` | Según lo esperado | APROBADO | I |
| TP-74 | Nota HU-03 CORS | Preflight desde localhost, 127.0.0.1 e IP de LAN | `Origin` variable | `Access-Control-Allow-Origin: *`, sin credenciales | Según lo esperado | APROBADO | E8, E9 |
| TP-75 | Nota HU-03 CORS | Front abierto desde `http://127.0.0.1:3001` | navegador | Login y listado funcionan | Según lo esperado | APROBADO | P (8.ª prueba) |
| TP-76 | DT-11b | CORS restringido por lista | `CORS_ORIGIN=a,b` | Permitido para la lista; bloqueado para otros | Según lo esperado | APROBADO | E8 |
| TP-77 | DT-13b | TTL del token | login | `exp − iat` = 43200 s | 43200 | APROBADO | I |
| TP-78 | HU-03 #1 (contrato literal) | Token devuelto tras enviar `X-Jwt-Secret` | secreto del cliente | Literal: valida con ese secreto | **No valida** (firma del servidor) | NO APLICA (desviación ratificada, DT-12) | E9 |
| TP-79 | HU-03 #1 (contrato literal) | Token firmado por el cliente con su `X-Jwt-Secret` | JWT propio | Literal: aceptado | **401** | NO APLICA (desviación ratificada) | E9 |
| TP-80 | Dependencias | `npm audit` tras los overrides | `npm ci` | Producción sin vulnerabilidades | Front 0 · back producción 0 · back dev 19 moderadas | APROBADO (con riesgo residual documentado) | E9, `06-seguridad.md` |
| TP-81 | Regresión | `npm ci` + build + lint + seed | ambos proyectos | Sin errores; seed idempotente | Según lo esperado | APROBADO | E9 |
| TP-82 | Navegador | Suite Playwright completa | 8 flujos | 8/8 | 1.ª ejecución 7/8 (`ERR_NETWORK_IO_SUSPENDED`, del sistema operativo); 2.ª ejecución 8/8 | APROBADO (con incidencia registrada) | E9 |

**Totales actualizados (sin TP-66 y sin TP-38 superado):**
- 80 casos: 78 APROBADOS · 0 FALLIDOS · 2 NO APLICA (contrato `X-Jwt-Secret`, desviación ratificada) · 0 NO EJECUTADOS.
- Automatizadas: Jest unitarias 53/53 · Jest e2e 19/19 · Playwright 8/8 · curl 54 escenarios.
