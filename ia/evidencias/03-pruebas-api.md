# Evidencia: pruebas HTTP de la API

Ejecutado el 2026-12-01 a las 16:50 CST con `bash ia/evidencias/api-smoke.sh` contra la API compilada (`node dist/main`) y la BD real. Los tokens se truncan en la salida.

```

### Health (público)
{"status":"ok","api":"up","database":"up","timestamp":"2026-12-01T22:50:02Z"}
-> HTTP 200

### Login admin OK
{"accessToken":"eyJhbGciOiJIU…"}
-> HTTP 200

### Login con X-Jwt-Secret distinto (se ignora, DT-12)
{"accessToken":"eyJhbGciOiJIU…"}
-> HTTP 200

### Login contraseña incorrecta → 401 genérico
{"statusCode":401,"error":"Unauthorized","message":"Usuario o contraseña incorrectos","path":"/auth/login","timestamp":"2026-12-01T22:50:02Z"}
-> HTTP 401

### Login usuario inexistente → 401 genérico
{"statusCode":401,"error":"Unauthorized","message":"Usuario o contraseña incorrectos","path":"/auth/login","timestamp":"2026-12-01T22:50:02Z"}
-> HTTP 401

### Login sin password → 400
{"statusCode":400,"error":"Bad Request","message":["password es obligatorio"],"errors":{"password":["password es obligatorio"]},"path":"/auth/login","timestamp":"2026-12-01T22:50:02Z"}
-> HTTP 400

### GET /products sin token → 401
{"statusCode":401,"error":"Unauthorized","message":"Se requiere un token de acceso","path":"/products","timestamp":"2026-12-01T22:50:02Z"}
-> HTTP 401

### GET /products token manipulado → 401
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-01T22:50:02Z"}
-> HTTP 401

### Token firmado con otro secreto → 401
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-01T22:50:03Z"}
-> HTTP 401

### Token alg=none → 401
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-01T22:50:04Z"}
-> HTTP 401

### Token expirado → 401
{"statusCode":401,"error":"Unauthorized","message":"Token inválido o expirado","path":"/products","timestamp":"2026-12-01T22:50:05Z"}
-> HTTP 401

### GET /products (manager) → cantidad de productos
108 productos; primero: {"id":1,"upcCode":"795106933306","upcDescription":"Bebida Energizante Sin Azúcar 473ml Pack 6","categoryCode":"BEB","subCategoryCode":"BEB-ENE","dateAdded":"2025-11-26T17:03:38Z","updatedDate":"2025-11-30T17:03:38Z","addedBy":"dhernandez","modifiedBy":"kmartinez"}

### GET /products/21 (UPC con cero inicial)
{"id":21,"upcCode":"010433218194","upcDescription":"Agua Mineral 1.5L","categoryCode":"BEB","subCategoryCode":"BEB-AGU","dateAdded":"2026-03-10T15:20:00Z","updatedDate":"2026-04-02T18:45:00Z","addedBy":"mrivera","modifiedBy":"mrivera"}
-> HTTP 200

### GET /products/999999 → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 999999 no existe","path":"/products/999999","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 404

### GET /products/abc → 400
{"statusCode":400,"error":"Bad Request","message":"El id del producto no es válido: debe ser un entero positivo","path":"/products/abc","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 400

### GET /products/99999999999 → 400 (fuera de rango)
{"statusCode":400,"error":"Bad Request","message":"El id del producto no es válido: debe ser un entero positivo","path":"/products/99999999999","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 400

### GET /categories
[{"code":"BEB"},{"code":"LAC"},{"code":"LIM"},{"code":"PAN"},{"code":"SNK"}]
-> HTTP 200

### GET /categories/lac/subcategories
[{"code":"LAC-LEC","categoryCode":"LAC"},{"code":"LAC-QUE","categoryCode":"LAC"},{"code":"LAC-YOG","categoryCode":"LAC"}]
-> HTTP 200

### GET /categories/XXX/subcategories → 404
{"statusCode":404,"error":"Not Found","message":"La categoría 'XXX' no existe","path":"/categories/XXX/subcategories","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 404

### GET /categories sin token → 401
{"statusCode":401,"error":"Unauthorized","message":"Se requiere un token de acceso","path":"/categories","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 401

### POST manager (token en body) → 403
{"statusCode":403,"error":"Forbidden","message":"El rol 'manager' no tiene permiso para esta operación","path":"/products","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 403

### POST sin token → 401
{"statusCode":401,"error":"Unauthorized","message":"Se requiere un token de acceso","path":"/products","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 401

### POST sin campos obligatorios → 400
{"statusCode":400,"error":"Bad Request","message":["upcCode es obligatorio","categoryCode es obligatorio","subCategoryCode es obligatorio"],"errors":{"upcCode":["upcCode es obligatorio"],"categoryCode":["categoryCode es obligatorio"],"subCategoryCode":["subCategoryCode es obligatorio"]},"path":"/products","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 400

### POST UPC con letras → 400
{"statusCode":400,"error":"Bad Request","message":["upcCode debe tener exactamente 12 dígitos numéricos"],"errors":{"upcCode":["upcCode debe tener exactamente 12 dígitos numéricos"]},"path":"/products","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 400

### POST UPC numérico (no string) → 400
{"statusCode":400,"error":"Bad Request","message":["upcCode debe ser texto (12 dígitos)"],"errors":{"upcCode":["upcCode debe ser texto (12 dígitos)"]},"path":"/products","timestamp":"2026-12-01T22:50:06Z"}
-> HTTP 400

### POST subcategoría de otra categoría → 400
{"statusCode":400,"error":"Bad Request","message":"La subcategoría 'LAC-LEC' no pertenece a la categoría 'BEB'","path":"/products","timestamp":"2026-12-01T22:50:07Z"}
-> HTTP 400

### POST categoría inexistente → 400
{"statusCode":400,"error":"Bad Request","message":"La categoría 'ZZZ' no existe","path":"/products","timestamp":"2026-12-01T22:50:07Z"}
-> HTTP 400

### POST UPC duplicado → 409
{"statusCode":409,"error":"Conflict","message":"Ya existe un producto con el UpcCode 010433218194","path":"/products","timestamp":"2026-12-01T22:50:07Z"}
-> HTTP 409

### POST campo desconocido → 400
{"statusCode":400,"error":"Bad Request","message":["property precio should not exist"],"errors":{"precio":["property precio should not exist"]},"path":"/products","timestamp":"2026-12-01T22:50:07Z"}
-> HTTP 400

### POST JSON malformado → 400
{"statusCode":400,"error":"Bad Request","message":"Unexpected end of JSON input","path":"/products","timestamp":"2026-12-01T22:50:07Z"}
-> HTTP 400

### POST SQL injection en campos → 400 (validación) sin error SQL
{"statusCode":400,"error":"Bad Request","message":["upcCode debe tener exactamente 12 dígitos numéricos","categoryCode admite máximo 20 caracteres"],"errors":{"upcCode":["upcCode debe tener exactamente 12 dígitos numéricos"],"categoryCode":["categoryCode admite máximo 20 caracteres"]},"path":"/products","timestamp":"2026-12-01T22:50:07Z"}
-> HTTP 400

### POST válido (token en body, auditoría enviada por el cliente se ignora) → 201
{"id":218,"upcCode":"000000000123","upcDescription":"Producto de prueba","categoryCode":"BEB","subCategoryCode":"BEB-JUG","dateAdded":"2026-12-01T22:50:07Z","updatedDate":"2026-12-01T22:50:07Z","addedBy":"admin@prueba.local","modifiedBy":"admin@prueba.local"}
201

### PUT /products/218 manager → 403
{"statusCode":403,"error":"Forbidden","message":"El rol 'manager' no tiene permiso para esta operación","path":"/products/218","timestamp":"2026-12-01T22:50:08Z"}
-> HTTP 403

### PUT /products/218 sin subCategoryCode → 400
{"statusCode":400,"error":"Bad Request","message":["subCategoryCode es obligatorio"],"errors":{"subCategoryCode":["subCategoryCode es obligatorio"]},"path":"/products/218","timestamp":"2026-12-01T22:50:08Z"}
-> HTTP 400

### PUT /products/218 UPC de otro producto → 409
{"statusCode":409,"error":"Conflict","message":"Ya existe un producto con el UpcCode 010433218194","path":"/products/218","timestamp":"2026-12-01T22:50:08Z"}
-> HTTP 409

### PUT /products/218 válido → 200
{"id":218,"upcCode":"000000000124","upcDescription":"Editado","categoryCode":"LAC","subCategoryCode":"LAC-YOG","dateAdded":"2026-12-01T22:50:07Z","updatedDate":"2026-12-01T22:50:09Z","addedBy":"admin@prueba.local","modifiedBy":"admin@prueba.local"}
-> HTTP 200

### PUT /products/999999 → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 999999 no existe","path":"/products/999999","timestamp":"2026-12-01T22:50:09Z"}
-> HTTP 404

### GET /products/218/delete → 405 (DT-09)
{"statusCode":405,"error":"Method Not Allowed","message":"Eliminar mediante GET no está permitido. Use DELETE /products/:id con el token en el body o en Authorization.","path":"/products/218/delete","timestamp":"2026-12-01T22:50:09Z"}
-> HTTP 405

### DELETE /products/218 manager → 403
{"statusCode":403,"error":"Forbidden","message":"El rol 'manager' no tiene permiso para esta operación","path":"/products/218","timestamp":"2026-12-01T22:50:09Z"}
-> HTTP 403

### DELETE /products/218 admin (token en body) → 204

-> HTTP 204

### GET /products/218 después de eliminar → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 218 no existe","path":"/products/218","timestamp":"2026-12-01T22:50:09Z"}
-> HTTP 404

### DELETE /products/218 otra vez → 404
{"statusCode":404,"error":"Not Found","message":"El producto con id 218 no existe","path":"/products/218","timestamp":"2026-12-01T22:50:09Z"}
-> HTTP 404

### CORS: preflight desde el Front (origen permitido)
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:3001
Vary: Origin
Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS
Access-Control-Allow-Headers: Content-Type,Authorization,X-Jwt-Secret
Content-Length: 0
Date: Tue, 01 Dec 2026 22:50:09 GMT
Connection: keep-alive
Keep-Alive: timeout=5


-> HTTP 204

### CORS: origen no permitido (sin Access-Control-Allow-Origin)
HTTP/1.1 204 No Content
Vary: Origin
Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS
Access-Control-Allow-Headers: Content-Type,Authorization,X-Jwt-Secret
Content-Length: 0
Date: Tue, 01 Dec 2026 22:50:09 GMT
Connection: keep-alive
Keep-Alive: timeout=5


-> HTTP 204
```
