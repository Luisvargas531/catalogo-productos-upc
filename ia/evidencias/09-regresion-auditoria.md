# Evidencia: regresión tras las correcciones de la auditoría

Fecha: 2026-12-01, ~20:05–20:12 CST. Base: `npm ci` limpio en backend y frontend (lockfiles con overrides), API y Front compilados (`node dist/main`, `next start`), PostgreSQL del compose (puerto 5433 en la máquina de desarrollo).

| Verificación | Resultado |
|---|---|
| Jest unitarias | 53 passed, 53 total |
| Jest e2e (API + PostgreSQL), incluidos PATCH, alias GET delete y TTL de 12 h | 19 passed, 19 total |
| Pruebas HTTP (curl, `api-smoke.sh`) | 54 escenarios, ningún 5xx |
| Playwright, 1.ª ejecución | 7/8: falla de `page.goto` con `net::ERR_NETWORK_IO_SUSPENDED` (error de red del sistema operativo; la suite tardó 1,7 min frente a ~25 s) |
| Playwright, 2.ª ejecución (misma suite, sin cambios) | **8/8**, incluido el Front abierto desde `http://127.0.0.1:3001` |
| Lint backend y frontend (sin `--fix`) | Sin errores |
| Compilación backend y frontend | OK |
| Carga (seed) repetida | 0 nuevos; 5 categorías, 17 subcategorías, 108 productos, 120 filas en staging, 2 usuarios |
| `npm audit` frontend | found 0 vulnerabilities |
| `npm audit --omit=dev` backend | found 0 vulnerabilities |
| `npm audit` backend (con dev) | 19 moderadas solo de desarrollo (cadena de jest/test-exclude y @nestjs/cli → glob/minimatch); corrección solo con versiones mayores |
| Secretos en el historial completo (`git log -p --all`) | 0 coincidencias |
| `docker-compose.yml` frente al original | SHA-256 idéntico |

## Salida de las pruebas HTTP
```

### Health (público)
{"status":"ok","api":"up","database":"up","timestamp":"2026-12-02T02:07:28Z"}
-> HTTP 200

### Login admin OK
{"accessToken":"eyJhbGciOiJIU…"}
-> HTTP 200

### Login con X-Jwt-Secret distinto (se ignora, DT-12)
{"accessToken":"eyJhbGciOiJIU…"}
-> HTTP 200

### Login contraseña incorrecta → 401 genérico
{"statusCode":401,"error":"Unauthorized","message":"Usuario o contraseña incorrectos","path":"/auth/login","timestamp":"2026-12-02T02:07:28Z"}
-> HTTP 401

### Login usuario inexistente → 401 genérico
{"statusCode":401,"error":"Unauthorized","message":"Usuario o contraseña incorrectos","path":"/auth/login","timestamp":"2026-12-02T02:07:28Z"}
-> HTTP 401

### Login sin password → 400
{"statusCode":400,"error":"Bad Request","message":["password es obligatorio"],"errors":{"password":["password es obligatorio"]},"path":"/auth/login","timestamp":"2026-12-02T02:07:29Z"}
-> HTTP 400

### GET /products sin token → 401
{"statusCode":401,"error":"Unauthorized","message":"Se requiere un token de acceso","path":"/products","timestamp":"2026-12-02T02:07:29Z"}
-> HTTP 401

### GET /products token manipulado → 401
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-02T02:07:29Z"}
-> HTTP 401

### Token firmado con otro secreto → 401
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-02T02:07:30Z"}
-> HTTP 401

### Token alg=none → 401
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-02T02:07:31Z"}
-> HTTP 401

### Token expirado → 401
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-02T02:07:33Z"}
-> HTTP 401

### GET /products (manager) → cantidad de productos
108 productos; primero: {"id":1,"upcCode":"795106933306","upcDescription":"Bebida Energizante Sin Azúcar 473ml Pack 6","categoryCode":"BEB","subCategoryCode":"BEB-ENE","dateAdded":"2025-11-26T17:03:38Z","updatedDate":"2025-11-30T17:03:38Z","addedBy":"dhernandez","modifiedBy":"kmartinez"}

### GET /products/21 (UPC con cero inicial)
{"id":21,"upcCode":"010433218194","upcDescription":"Agua Mineral 1.5L","categoryCode":"BEB","subCategoryCode":"BEB-AGU","dateAdded":"2026-03-10T15:20:00Z","updatedDate":"2026-04-02T18:45:00Z","addedBy":"mrivera","modifiedBy":"mrivera"}
-> HTTP 200

### GET /products/999999 → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 999999 no existe","path":"/products/999999","timestamp":"2026-12-02T02:07:34Z"}
-> HTTP 404

### GET /products/abc → 400
{"statusCode":400,"error":"Bad Request","message":"El id del producto no es válido: debe ser un entero positivo","path":"/products/abc","timestamp":"2026-12-02T02:07:34Z"}
-> HTTP 400

### GET /products/99999999999 → 400 (fuera de rango)
{"statusCode":400,"error":"Bad Request","message":"El id del producto no es válido: debe ser un entero positivo","path":"/products/99999999999","timestamp":"2026-12-02T02:07:34Z"}
-> HTTP 400

### GET /categories
[{"code":"BEB"},{"code":"LAC"},{"code":"LIM"},{"code":"PAN"},{"code":"SNK"}]
-> HTTP 200

### GET /categories/lac/subcategories
[{"code":"LAC-LEC","categoryCode":"LAC"},{"code":"LAC-QUE","categoryCode":"LAC"},{"code":"LAC-YOG","categoryCode":"LAC"}]
-> HTTP 200

### GET /categories/XXX/subcategories → 404
{"statusCode":404,"error":"Not Found","message":"La categoría 'XXX' no existe","path":"/categories/XXX/subcategories","timestamp":"2026-12-02T02:07:35Z"}
-> HTTP 404

### GET /categories sin token → 401
{"statusCode":401,"error":"Unauthorized","message":"Se requiere un token de acceso","path":"/categories","timestamp":"2026-12-02T02:07:35Z"}
-> HTTP 401

### POST manager (token en body) → 403
{"statusCode":403,"error":"Forbidden","message":"El rol 'manager' no tiene permiso para esta operación","path":"/products","timestamp":"2026-12-02T02:07:35Z"}
-> HTTP 403

### POST sin token → 401
{"statusCode":401,"error":"Unauthorized","message":"Se requiere un token de acceso","path":"/products","timestamp":"2026-12-02T02:07:35Z"}
-> HTTP 401

### POST sin campos obligatorios → 400
{"statusCode":400,"error":"Bad Request","message":["upcCode es obligatorio","categoryCode es obligatorio","subCategoryCode es obligatorio"],"errors":{"upcCode":["upcCode es obligatorio"],"categoryCode":["categoryCode es obligatorio"],"subCategoryCode":["subCategoryCode es obligatorio"]},"path":"/products","timestamp":"2026-12-02T02:07:35Z"}
-> HTTP 400

### POST UPC con letras → 400
{"statusCode":400,"error":"Bad Request","message":["upcCode debe tener exactamente 12 dígitos numéricos"],"errors":{"upcCode":["upcCode debe tener exactamente 12 dígitos numéricos"]},"path":"/products","timestamp":"2026-12-02T02:07:36Z"}
-> HTTP 400

### POST UPC numérico (no string) → 400
{"statusCode":400,"error":"Bad Request","message":["upcCode debe ser texto (12 dígitos)"],"errors":{"upcCode":["upcCode debe ser texto (12 dígitos)"]},"path":"/products","timestamp":"2026-12-02T02:07:36Z"}
-> HTTP 400

### POST subcategoría de otra categoría → 400
{"statusCode":400,"error":"Bad Request","message":"La subcategoría 'LAC-LEC' no pertenece a la categoría 'BEB'","path":"/products","timestamp":"2026-12-02T02:07:36Z"}
-> HTTP 400

### POST categoría inexistente → 400
{"statusCode":400,"error":"Bad Request","message":"La categoría 'ZZZ' no existe","path":"/products","timestamp":"2026-12-02T02:07:36Z"}
-> HTTP 400

### POST UPC duplicado → 409
{"statusCode":409,"error":"Conflict","message":"Ya existe un producto con el UpcCode 010433218194","path":"/products","timestamp":"2026-12-02T02:07:36Z"}
-> HTTP 409

### POST campo desconocido → 400
{"statusCode":400,"error":"Bad Request","message":["property precio should not exist"],"errors":{"precio":["property precio should not exist"]},"path":"/products","timestamp":"2026-12-02T02:07:36Z"}
-> HTTP 400

### POST JSON malformado → 400
{"statusCode":400,"error":"Bad Request","message":"Unexpected end of JSON input","path":"/products","timestamp":"2026-12-02T02:07:36Z"}
-> HTTP 400

### POST SQL injection en campos → 400 (validación) sin error SQL
{"statusCode":400,"error":"Bad Request","message":["upcCode debe tener exactamente 12 dígitos numéricos","categoryCode admite máximo 20 caracteres"],"errors":{"upcCode":["upcCode debe tener exactamente 12 dígitos numéricos"],"categoryCode":["categoryCode admite máximo 20 caracteres"]},"path":"/products","timestamp":"2026-12-02T02:07:36Z"}
-> HTTP 400

### POST válido (token en body, auditoría enviada por el cliente se ignora) → 201
{"id":1636,"upcCode":"000000000123","upcDescription":"Producto de prueba","categoryCode":"BEB","subCategoryCode":"BEB-JUG","dateAdded":"2026-12-02T02:07:37Z","updatedDate":"2026-12-02T02:07:37Z","addedBy":"admin@prueba.local","modifiedBy":"admin@prueba.local"}
201

### PUT /products/1636 manager → 403
{"statusCode":403,"error":"Forbidden","message":"El rol 'manager' no tiene permiso para esta operación","path":"/products/1636","timestamp":"2026-12-02T02:07:38Z"}
-> HTTP 403

### PUT /products/1636 sin subCategoryCode → 400
{"statusCode":400,"error":"Bad Request","message":["subCategoryCode es obligatorio"],"errors":{"subCategoryCode":["subCategoryCode es obligatorio"]},"path":"/products/1636","timestamp":"2026-12-02T02:07:38Z"}
-> HTTP 400

### PUT /products/1636 UPC de otro producto → 409
{"statusCode":409,"error":"Conflict","message":"Ya existe un producto con el UpcCode 010433218194","path":"/products/1636","timestamp":"2026-12-02T02:07:38Z"}
-> HTTP 409

### PUT /products/1636 válido → 200
{"id":1636,"upcCode":"000000000124","upcDescription":"Editado","categoryCode":"LAC","subCategoryCode":"LAC-YOG","dateAdded":"2026-12-02T02:07:37Z","updatedDate":"2026-12-02T02:07:38Z","addedBy":"admin@prueba.local","modifiedBy":"admin@prueba.local"}
-> HTTP 200

### PUT /products/999999 → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 999999 no existe","path":"/products/999999","timestamp":"2026-12-02T02:07:38Z"}
-> HTTP 404

### PATCH /products/1636 solo descripción → 200 (resto intacto)
{"id":1636,"upcCode":"000000000124","upcDescription":"Solo descripci�n","categoryCode":"LAC","subCategoryCode":"LAC-YOG","dateAdded":"2026-12-02T02:07:37Z","updatedDate":"2026-12-02T02:07:38Z","addedBy":"admin@prueba.local","modifiedBy":"admin@prueba.local"}
-> HTTP 200

### PATCH /products/1636 upcCode vacío → 400
{"statusCode":400,"error":"Bad Request","message":["upcCode es obligatorio"],"errors":{"upcCode":["upcCode es obligatorio"]},"path":"/products/1636","timestamp":"2026-12-02T02:07:38Z"}
-> HTTP 400

### PATCH /products/1636 sin campos → 400
{"statusCode":400,"error":"Bad Request","message":"Debe enviar al menos uno de: upcCode, upcDescription, categoryCode, subCategoryCode","path":"/products/1636","timestamp":"2026-12-02T02:07:39Z"}
-> HTTP 400

### PATCH /products/1636 manager → 403
{"statusCode":403,"error":"Forbidden","message":"El rol 'manager' no tiene permiso para esta operación","path":"/products/1636","timestamp":"2026-12-02T02:07:39Z"}
-> HTTP 403

### GET /products/1636/delete sin token → 401
{"statusCode":401,"error":"Unauthorized","message":"Se requiere un token de acceso","path":"/products/1636/delete","timestamp":"2026-12-02T02:07:39Z"}
-> HTTP 401

### GET /products/1636/delete manager → 403
{"statusCode":403,"error":"Forbidden","message":"El rol 'manager' no tiene permiso para esta operación","path":"/products/1636/delete","timestamp":"2026-12-02T02:07:39Z"}
-> HTTP 403

### DELETE /products/1636 manager → 403
{"statusCode":403,"error":"Forbidden","message":"El rol 'manager' no tiene permiso para esta operación","path":"/products/1636","timestamp":"2026-12-02T02:07:39Z"}
-> HTTP 403

### DELETE /products/1636 admin (token en body) → 204

-> HTTP 204

### Alias de compatibilidad: crear otro producto y eliminarlo con GET /products/:id/delete

### GET /products/1637/delete admin (Bearer) → 204 + Cache-Control no-store
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: *
Cache-Control: no-store, no-cache, must-revalidate
Expires: 0
Pragma: no-cache
Date: Wed, 02 Dec 2026 02:07:40 GMT
Connection: keep-alive
Keep-Alive: timeout=5


-> HTTP 204

### GET /products/1637/delete otra vez → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 1637 no existe","path":"/products/1637/delete","timestamp":"2026-12-02T02:07:40Z"}
-> HTTP 404

### GET /products/1636 después de eliminar → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 1636 no existe","path":"/products/1636","timestamp":"2026-12-02T02:07:41Z"}
-> HTTP 404

### DELETE /products/1636 otra vez → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 1636 no existe","path":"/products/1636","timestamp":"2026-12-02T02:07:41Z"}
-> HTTP 404

### CORS (CORS_ORIGIN=*): preflight desde http://localhost:3001
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS
Access-Control-Allow-Headers: Content-Type,Authorization,X-Jwt-Secret
Content-Length: 0
Date: Wed, 02 Dec 2026 02:07:41 GMT
Connection: keep-alive
Keep-Alive: timeout=5


-> HTTP 204

### CORS (CORS_ORIGIN=*): preflight desde http://127.0.0.1:3001
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS
Access-Control-Allow-Headers: Content-Type,Authorization,X-Jwt-Secret
Content-Length: 0
Date: Wed, 02 Dec 2026 02:07:41 GMT
Connection: keep-alive
Keep-Alive: timeout=5


-> HTTP 204

## Contrato literal del PDF: X-Jwt-Secret (desviación deliberada DT-12, se documenta el resultado)

### Login con X-Jwt-Secret: ¿el token valida con el secreto enviado por el cliente?
NO: el token se firma con el secreto del servidor (DT-12)

### Token firmado por el cliente con su X-Jwt-Secret → 401 (la API no confía en secretos del cliente)
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-02T02:07:46Z"}
-> HTTP 401
```

## Playwright (2.ª ejecución)
```

Running 8 tests using 1 worker

  ok 1 e2e\catalog.spec.ts:27:1 › HU-03: login inválido muestra error genérico y no guarda token (1.4s)
  ok 2 e2e\catalog.spec.ts:39:1 › HU-02/HU-03: admin inicia sesión, ve el catálogo y la sesión persiste al recargar (991ms)
  ok 3 e2e\catalog.spec.ts:63:1 › HU-02: crear, validar, editar y eliminar un producto (admin) (2.0s)
  ok 4 e2e\catalog.spec.ts:124:1 › HU-04: el manager consulta pero no ve opciones de crear, editar ni eliminar (930ms)
  ok 5 e2e\catalog.spec.ts:137:1 › HU-03: cerrar sesión descarta el token y vuelve al login (666ms)
  ok 6 e2e\catalog.spec.ts:146:1 › Sesión inválida: un token rechazado por la API redirige al login con aviso (409ms)
  ok 7 e2e\catalog.spec.ts:160:1 › Responsive: el listado es usable en móvil (627ms)
  ok 8 e2e\catalog.spec.ts:167:1 › CORS (auditoría A-01): el Front abierto desde 127.0.0.1 consume la API (648ms)

  8 passed (25.6s)
```

## Playwright (1.ª ejecución, extracto de la falla)
```
  1) e2e\catalog.spec.ts:39:1 › HU-02/HU-03: admin inicia sesión, ve el catálogo y la sesión persiste al recargar 

    Error: page.goto: net::ERR_NETWORK_IO_SUSPENDED at http://localhost:3001/login
    Call log:
      - navigating to "http://localhost:3001/login", waiting until "load"
  1 failed
    e2e\catalog.spec.ts:39:1 › HU-02/HU-03: admin inicia sesión, ve el catálogo y la sesión persiste al recargar 
  7 passed (1.7m)
```
