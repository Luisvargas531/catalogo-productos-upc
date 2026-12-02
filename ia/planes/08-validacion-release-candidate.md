# 08 · Validación de Release Candidate (segunda auditoría)

- **Fecha:** 2026-12-01, 20:20 CST (plazo: 22:00 CST).
- **Base:** auditoría `07-auditoria-final.md` + correcciones autorizadas en `ia/prompts/03-prompt-autorizacion-correcciones.md`.
- **Responsable:** Claude Code (Opus 5.5).

> Igual que en `07`, el revisor es el mismo agente que implementó; cada afirmación remite a una ejecución real registrada en `ia/evidencias/`.

## 1. Hallazgos originales y su estado

| ID | Sev. | Hallazgo (07) | Estado | Corrección / justificación | Commit |
|---|---|---|---|---|---|
| A-01 | ALTO | CORS bloqueaba el Front fuera de `localhost:3001` | **CORREGIDO** | `CORS_ORIGIN=*`, sin credenciales; restringible por lista. Verificado desde localhost, 127.0.0.1 e IP de LAN, más Playwright desde 127.0.0.1 | `84a4029` |
| A-02 | ALTO | `GET /products/:id/delete` → 405 | **CORREGIDO** | Alias Bearer + admin que reutiliza `remove`, con `no-store`. El Front sigue con `DELETE` | `4aaf81f` |
| A-03 | ALTO | Contrato `X-Jwt-Secret` incumplido | **DESVIACIÓN RATIFICADA** | Decisión del candidato (prompt 03 §4). El resultado literal se prueba y documenta (TP-78/79) | — |
| A-04 | ALTO | 108 productos frente a 120 filas; sin consulta de rechazados | **CERRADO SIN CAMBIO DE CÓDIGO** | El PDF exige no perder registros y un resumen, no su consulta (DT-24) | `d26c403` (doc) |
| A-05 | MEDIO | PATCH ausente | **CORREGIDO** | `PartialType` + `applyChanges` compartido con PUT | `b0047d9` |
| A-06 | MEDIO | Token de 1 h | **CORREGIDO** | `JWT_EXPIRES_IN=12h` por defecto (autorizado); la expiración se conserva | `fde393b` |
| A-07 | MEDIO | Las pruebas codificaban las desviaciones | **CORREGIDO** | Pruebas del contrato: PATCH, alias, CORS por origen, TTL y X-Jwt-Secret literal. TP-38 marcado como superado, no eliminado | `17cded8` |
| A-08 | MEDIO | La matriz sobrestimaba el cumplimiento | **CORREGIDO** | Matriz v2 con estados CL/CA/CP/IN y denominadores explícitos | `c809fbe` |
| A-09 | MEDIO | CORS atribuido al candidato | **CORREGIDO** | DT-11 y `ia/README.md` corregidos y explicados | `d26c403` |
| A-10 | MEDIO | Datos personales en `ia/` y en el historial | **CORREGIDO** (historial saneado con autorización, §6) | Archivos actuales anonimizados (`dd03bbb`). Historial: procedimiento probado, **pendiente de autorización** (§6) | `dd03bbb` |
| A-11 | BAJO | HU-E2 sin healthcheck en el compose | **PENDIENTE (aceptado)** | Requiere contenerizar la API; no se hace cerca del plazo | — |
| A-12 | BAJO | Análisis de `npm audit` inexacto | **CORREGIDO** | Overrides compatibles: frontend 0 y backend de producción 0; dev 19 moderadas documentadas | `6628113` |
| A-13 | BAJO | Detalles del README | **CORREGIDO (a, b)** · pendiente (c, d, e) | Terminales aclaradas. Sin `engines`/`.nvmrc`; variante PowerShell del puerto 5433 no ejecutada literalmente | `5a224da` |
| A-14 | BAJO | Commits agrupados en el tiempo | **ACEPTADO** | Fechas reales, sin manipular; cada commit es una unidad lógica | — |
| A-15 | BAJO | Conversación exportada desactualizada | **CORREGIDO al cierre** | Reexportada y anonimizada en el último commit de documentación | (ver `git log`) |
| A-16 | BAJO | Sin límite de intentos de login ni revocación | **PENDIENTE (aceptado)** | Fuera del alcance de la prueba; documentado en limitaciones | — |
| A-17 | BAJO | Entidad `ProductImportRow` sin repositorio | **ACEPTADO** | Inofensivo; aporta el tipo de estado | — |
| A-18 | BAJO | Cobertura unitaria del 41 % | **ACEPTADO** | Controladores cubiertos por e2e (19) y Playwright (8) | — |

## 2. Desviaciones justificadas que permanecen

| Requisito del PDF | Implementación | Justificación | Origen |
|---|---|---|---|
| La API firma y valida con el `X-Jwt-Secret` del Front (HU-03 #1 y #4) | Secreto solo en el servidor; el header se ignora | Con el diseño literal, cualquiera falsifica un token admin; no existe variante literal segura | Candidato (16:29 y prompt 03) |
| El token no expira | 12 h configurable | Un token robado no debe valer para siempre | Candidato (prompt 03) |
| Contraseña legible desde la BD | bcrypt | OWASP ASVS V2.4 | Candidato |
| 401 que indica cuál credencial falló | Mensaje genérico | Evita la enumeración de usuarios | Candidato |
| 500 con el detalle técnico completo | `errorId` + log | No expone SQL ni rutas internas | Candidato |
| Auditoría tal como la ve el usuario | El servidor la fija desde el token | Auditoría no falsificable | Candidato |
| Cargar todas las filas | 120 en staging, 108 válidas en el catálogo | UPC único y datos inválidos impiden cargar las 120 | Candidato (16:29) |
| Healthcheck en docker-compose (extra) | No implementado | Requiere contenerizar la API | Agente |

## 3. Evidencias de pruebas (última ejecución, 20:05–20:12 CST)

Detalle en `ia/evidencias/09-regresion-auditoria.md`.

| Suite | Resultado |
|---|---|
| `npm ci` backend y frontend | OK |
| Jest unitarias | **53/53** |
| Jest e2e (API + PostgreSQL) | **19/19** |
| Pruebas HTTP (curl) | **54** escenarios, ningún 5xx |
| Playwright | **8/8** (la 1.ª ejecución dio 7/8 por `ERR_NETWORK_IO_SUSPENDED` del sistema operativo; registrado) |
| Build y lint backend y frontend | OK, sin errores |
| Seed repetido | 0 nuevos; 5 categorías, 17 subcategorías, 108 productos, 120 filas, 2 usuarios |
| `docker-compose.yml` | SHA-256 idéntico al original |

## 4. Seguridad

| Control | Resultado |
|---|---|
| Secretos en `git log -p --all` | 0 coincidencias |
| `npm audit` frontend | 0 |
| `npm audit --omit=dev` backend | 0 |
| `npm audit` backend (dev) | 19 moderadas (jest, nest-cli → glob/minimatch). Solo herramientas de desarrollo; corrección con major |
| CORS | `*` sin credenciales; auth sin cookies |
| Alias GET delete | 401 sin token, 403 manager, `no-store` |
| JWT | HS256 fijo en firma y verificación; secreto del servidor; token del cliente → 401; `alg: none` → 401 |
| Errores | Sin stack; `errorId` |
| Contraseñas | bcrypt |

## 5. Resultado contractual actualizado

Fuente: matriz v2 en `01-requisitos.md`.

| Medida | Antes (07) | Ahora |
|---|---|---|
| Literal (base 49) | 75,5 % (37) | **81,6 % (40)** |
| Objetivo funcional (CL + CA) | 83,7 % (41) | **89,8 % (44)** |
| Obligatorios: literal / funcional (base 43) | — | **81,4 % / 90,7 %** |
| Adicionales (base 3) | — | **66,7 %** (HU-E2 parcial) |
| Publicación (base 4) | — | **75 %** hasta el push |

## 6. Estado del historial Git y datos personales

- **Commits:** 46 o más, todos con autor `lvargasmontoya456`, fechas reales y Conventional Commits. Sin squash ni reescritura.
- **Archivos actuales:** sin datos personales. Verificado con `git grep` de: usuario de Windows, rutas absolutas, la identidad Git global del tercero, el correo personal y los nombres de otros proyectos.
- **Historial:** 7 commits (`f1fd8e3`, `17c71b8`, `a462d1b`, `dd8edd3`, `c1f1ee2`, `7282ae7`, `a5cabb0`) contienen esos datos en archivos de `ia/`. Ningún mensaje de commit los contiene. El campo de email de autor de todos los commits es el correo del propio candidato.

**Actualización (20:42 CST): saneamiento EJECUTADO** con la autorización expresa del prompt `04`.
- Respaldo: bundle de Git fuera del repositorio.
- Resultado: 47 commits; autor, email, fechas de autoría y de commit, y mensajes completos idénticos (comparación campo por campo y hash de los mensajes); árbol final idéntico (`172db52…`); 0 diferencias en archivos fuera de `ia/` y del README en todos los commits; 10 documentos de `ia/` saneados.
- Limpieza: `refs/original`, reflog y `gc` → 0 objetos inalcanzables. Referencias: solo `refs/heads/main`.
- Escaneo del historial completo: 0 datos personales en el contenido, 0 secretos. El correo del candidato solo permanece como email de autor (identidad legítima).

**Procedimiento usado:**
```bash
# Antes del primer push. Conserva el orden, los autores, las fechas y los mensajes; cambia los hashes.
git branch respaldo-antes-de-sanear
FILTER_BRANCH_SQUELCH_WARNING=1 git filter-branch -f \
  --tree-filter "git ls-files -z -- ia README.md | xargs -0 -r node <ruta>/anonymize.js >/dev/null" -- main
git log -p main | grep -ciE '<patrones>'      # debe dar 0 (excepto el email de autor)
git update-ref -d refs/original/refs/heads/main && git reflog expire --expire=now --all && git gc --prune=now
```
`anonymize.js` es un script del agente guardado en un directorio temporal fuera del repositorio: contiene los propios patrones de los datos personales, por eso **no se versiona**.

**Ensayo realizado** en un clon desechable: los 38 commits del momento se conservaron con fechas y mensajes idénticos. El contenido quedó limpio; las 38 coincidencias restantes eran solo el email de autor (el correo del candidato). Como no se ha publicado nada, reescribir no afecta a terceros.

**Opcional:** si el candidato prefiere no exponer su correo, añadir `--env-filter` para sustituirlo por el email `noreply` de GitHub. Requiere la misma autorización.

## 7. Decisión final

### GO CON OBSERVACIONES

**Motivos:** no hay hallazgos críticos ni altos abiertos. Los cuatro altos de `07` quedaron corregidos (A-01, A-02), ratificados por el candidato (A-03) o cerrados con evidencia del PDF (A-04). Todas las pruebas pasan sobre un `npm ci` limpio, no hay secretos y la producción no tiene vulnerabilidades conocidas.

**Observaciones que el candidato debe conocer:**
1. **Historial con datos personales (A-10):** decidir **antes del push** si se autoriza el saneamiento de §6. Después del push solo podría hacerse con un force-push.
2. **Desviaciones ratificadas:** contrato `X-Jwt-Secret`, expiración, bcrypt, 401 genérico y `errorId`. Las pruebas literales correspondientes fallarán a propósito; la explicación está en la guía (preguntas 5–9 y 28).
3. **Extra parcial:** HU-E2 sin healthcheck en el compose.
4. **Riesgo residual:** 19 avisos moderados de dependencias de desarrollo.
5. **Publicación pendiente:** RE-001 (repositorio público).

## 8. Publicación (verificada)

| Verificación (anónima, sin credenciales) | Resultado |
|---|---|
| URL | https://github.com/Luisvargas531/catalogo-productos-upc |
| Estado previo del remoto | Público (`private: false`), `size: 0`, sin referencias (vacío) |
| Push | `git push -u origin main`, sin force-push. Fin: **2026-12-01 21:04:15 CST** |
| `main` local frente a remoto | Ambos `c126f86` en el momento del push |
| Página pública | HTTP 200 sin sesión |
| Commits públicos | 48/48; último `c126f86` (20:42:42 CST) |
| Ramas o tags remotos | Solo `refs/heads/main` (el respaldo del saneamiento no se publicó; está fuera del repositorio) |
| Archivos publicados | 122 = archivos versionados; 0 de `node_modules`, `dist` o `.next` |
| Archivos clave (raw) | README, compose, CSV, `.env`, migración, carga, controlador, cliente del Front y carpeta `ia/`: todos HTTP 200 |
| `docker-compose.yml` publicado | SHA-256 idéntico al original |
| Secretos y datos personales en el historial publicado | 0 y 0 (escaneo previo al push sobre el mismo historial) |

Este documento se actualizó **después** de verificar la publicación, en un commit adicional enviado con un push normal. **Pendiente del candidato:** enviar el correo de entrega con la URL (no lo realiza el agente).
