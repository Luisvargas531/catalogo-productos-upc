#!/usr/bin/env bash
# Pruebas HTTP manuales de la API (evidencia reproducible).
# Uso: bash ia/evidencias/api-smoke.sh [http://localhost:3000]
# Requiere: curl y node. Los tokens se truncan en la salida.
B=${1:-http://localhost:3000}
J='Content-Type: application/json'
req() { # $1 = título, resto = argumentos de curl
  local t=$1; shift
  printf '\n### %s\n' "$t"
  curl -s -w '\n-> HTTP %{http_code}\n' "$@" | sed -E 's/(eyJ[A-Za-z0-9_-]{10})[A-Za-z0-9._-]+/\1…/g' | cut -c1-400
}
tok() { curl -s "$B/auth/login?username=$1&password=$2" | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken'; }

A=$(tok admin@prueba.local 'Admin123!')
M=$(tok manager@prueba.local 'Manager123!')

req 'Health (público)' "$B/health"
req 'Login admin OK' "$B/auth/login?username=admin@prueba.local&password=Admin123!"
req 'Login con X-Jwt-Secret distinto (se ignora, DT-12)' -H 'X-Jwt-Secret: otro' "$B/auth/login?username=admin@prueba.local&password=Admin123!"
req 'Login contraseña incorrecta → 401 genérico' "$B/auth/login?username=admin@prueba.local&password=mala"
req 'Login usuario inexistente → 401 genérico' "$B/auth/login?username=nadie@prueba.local&password=x"
req 'Login sin password → 400' "$B/auth/login?username=admin@prueba.local"
req 'GET /products sin token → 401' "$B/products"
req 'GET /products token manipulado → 401' -H "Authorization: Bearer ${A%?}x" "$B/products"
FORGED=$(node -e 'const c=require("crypto");const b=o=>Buffer.from(JSON.stringify(o)).toString("base64url");const h=b({alg:"HS256",typ:"JWT"}),p=b({sub:1,username:"x",role:"admin"});console.log(h+"."+p+"."+c.createHmac("sha256","cambia-este-secreto-NO").update(h+"."+p).digest("base64url"))')
req 'Token firmado con otro secreto → 401' -H "Authorization: Bearer $FORGED" "$B/products"
NONE=$(node -e 'const b=o=>Buffer.from(JSON.stringify(o)).toString("base64url");console.log(b({alg:"none",typ:"JWT"})+"."+b({sub:1,username:"x",role:"admin"})+".")')
req 'Token alg=none → 401' -H "Authorization: Bearer $NONE" "$B/products"
EXPIRED=$(cd "$(dirname "$0")/../../backend" && node -e 'require("dotenv").config({path:["../.env"],quiet:true});const j=require("@nestjs/jwt");console.log(new j.JwtService({secret:process.env.JWT_SECRET}).sign({sub:1,username:"admin@prueba.local",role:"admin"},{algorithm:"HS256",expiresIn:-10}))')
req 'Token expirado → 401' -H "Authorization: Bearer $EXPIRED" "$B/products"
printf '\n### GET /products (manager) → cantidad de productos\n'
curl -s -H "Authorization: Bearer $M" "$B/products" | node -pe 'const a=JSON.parse(require("fs").readFileSync(0));a.length+" productos; primero: "+JSON.stringify(a[0])'
req 'GET /products/21 (UPC con cero inicial)' -H "Authorization: Bearer $M" "$B/products/21"
req 'GET /products/999999 → 404' -H "Authorization: Bearer $A" "$B/products/999999"
req 'GET /products/abc → 400' -H "Authorization: Bearer $A" "$B/products/abc"
req 'GET /products/99999999999 → 400 (fuera de rango)' -H "Authorization: Bearer $A" "$B/products/99999999999"
req 'GET /categories' -H "Authorization: Bearer $M" "$B/categories"
req 'GET /categories/lac/subcategories' -H "Authorization: Bearer $M" "$B/categories/lac/subcategories"
req 'GET /categories/XXX/subcategories → 404' -H "Authorization: Bearer $M" "$B/categories/XXX/subcategories"
req 'GET /categories sin token → 401' "$B/categories"

req 'POST manager (token en body) → 403' -X POST -H "$J" -d "{\"token\":\"$M\",\"upcCode\":\"123456789012\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\"}" "$B/products"
req 'POST sin token → 401' -X POST -H "$J" -d '{"upcCode":"123456789012","categoryCode":"BEB","subCategoryCode":"BEB-JUG"}' "$B/products"
req 'POST sin campos obligatorios → 400' -X POST -H "$J" -d "{\"token\":\"$A\",\"upcDescription\":\"x\"}" "$B/products"
req 'POST UPC con letras → 400' -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"12345678901O\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\"}" "$B/products"
req 'POST UPC numérico (no string) → 400' -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":123456789012,\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\"}" "$B/products"
req 'POST subcategoría de otra categoría → 400' -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"123456789012\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"LAC-LEC\"}" "$B/products"
req 'POST categoría inexistente → 400' -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"123456789012\",\"categoryCode\":\"ZZZ\",\"subCategoryCode\":\"ZZZ-A\"}" "$B/products"
req 'POST UPC duplicado → 409' -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"010433218194\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-AGU\"}" "$B/products"
req 'POST campo desconocido → 400' -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"123456789012\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\",\"precio\":5}" "$B/products"
req 'POST JSON malformado → 400' -X POST -H "$J" -H "Authorization: Bearer $A" -d '{"upcCode":' "$B/products"
req 'POST SQL injection en campos → 400 (validación) sin error SQL' -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"1' OR '1'='1\",\"categoryCode\":\"BEB'; DROP TABLE products;--\",\"subCategoryCode\":\"BEB-JUG\"}" "$B/products"
printf '\n### POST válido (token en body, auditoría enviada por el cliente se ignora) → 201\n'
CREATED=$(curl -s -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"000000000123\",\"upcDescription\":\"  Producto de prueba  \",\"categoryCode\":\"beb\",\"subCategoryCode\":\"beb-jug\",\"addedBy\":\"hacker\",\"dateAdded\":\"2000-01-01T00:00:00Z\"}" -w '\n%{http_code}' "$B/products")
echo "$CREATED"
ID=$(echo "$CREATED" | head -1 | node -pe 'JSON.parse(require("fs").readFileSync(0)).id')
req "PUT /products/$ID manager → 403" -X PUT -H "$J" -d "{\"token\":\"$M\",\"upcCode\":\"000000000123\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\"}" "$B/products/$ID"
req "PUT /products/$ID sin subCategoryCode → 400" -X PUT -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"000000000123\",\"categoryCode\":\"BEB\"}" "$B/products/$ID"
req "PUT /products/$ID UPC de otro producto → 409" -X PUT -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"010433218194\",\"categoryCode\":\"BEB\",\"subCategoryCode\":\"BEB-JUG\"}" "$B/products/$ID"
req "PUT /products/$ID válido → 200" -X PUT -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"000000000124\",\"upcDescription\":\"Editado\",\"categoryCode\":\"LAC\",\"subCategoryCode\":\"LAC-YOG\"}" "$B/products/$ID"
req 'PUT /products/999999 → 404' -X PUT -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"000000000125\",\"categoryCode\":\"LAC\",\"subCategoryCode\":\"LAC-YOG\"}" "$B/products/999999"
req "PATCH /products/$ID solo descripción → 200 (resto intacto)" -X PATCH -H "$J" -d "{\"token\":\"$A\",\"upcDescription\":\"Solo descripción\"}" "$B/products/$ID"
req "PATCH /products/$ID upcCode vacío → 400" -X PATCH -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"\"}" "$B/products/$ID"
req "PATCH /products/$ID sin campos → 400" -X PATCH -H "$J" -d "{\"token\":\"$A\"}" "$B/products/$ID"
req "PATCH /products/$ID manager → 403" -X PATCH -H "$J" -d "{\"token\":\"$M\",\"upcDescription\":\"x\"}" "$B/products/$ID"
req "GET /products/$ID/delete sin token → 401" "$B/products/$ID/delete"
req "GET /products/$ID/delete manager → 403" -H "Authorization: Bearer $M" "$B/products/$ID/delete"
req "DELETE /products/$ID manager → 403" -X DELETE -H "$J" -d "{\"token\":\"$M\"}" "$B/products/$ID"
req "DELETE /products/$ID admin (token en body) → 204" -X DELETE -H "$J" -d "{\"token\":\"$A\"}" "$B/products/$ID"
printf '\n### Alias de compatibilidad: crear otro producto y eliminarlo con GET /products/:id/delete\n'
ALIAS=$(curl -s -X POST -H "$J" -d "{\"token\":\"$A\",\"upcCode\":\"000000000777\",\"categoryCode\":\"SNK\",\"subCategoryCode\":\"SNK-PAP\"}" "$B/products" | node -pe 'JSON.parse(require("fs").readFileSync(0)).id')
req "GET /products/$ALIAS/delete admin (Bearer) → 204 + Cache-Control no-store" -D - -H "Authorization: Bearer $A" "$B/products/$ALIAS/delete"
req "GET /products/$ALIAS/delete otra vez → 404" -H "Authorization: Bearer $A" "$B/products/$ALIAS/delete"
req "GET /products/$ID después de eliminar → 404" -H "Authorization: Bearer $A" "$B/products/$ID"
req "DELETE /products/$ID otra vez → 404" -X DELETE -H "Authorization: Bearer $A" "$B/products/$ID"
req 'CORS (CORS_ORIGIN=*): preflight desde http://localhost:3001' -X OPTIONS -H 'Origin: http://localhost:3001' -H 'Access-Control-Request-Method: POST' -D - -o /dev/null "$B/products"
req 'CORS (CORS_ORIGIN=*): preflight desde http://127.0.0.1:3001' -X OPTIONS -H 'Origin: http://127.0.0.1:3001' -H 'Access-Control-Request-Method: DELETE' -D - -o /dev/null "$B/products"

printf '\n## Contrato literal del PDF: X-Jwt-Secret (desviación deliberada DT-12, se documenta el resultado)\n'
S=secreto-elegido-por-el-cliente
TS=$(curl -s -H "X-Jwt-Secret: $S" "$B/auth/login?username=admin@prueba.local&password=Admin123!" | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')
printf '\n### Login con X-Jwt-Secret: ¿el token valida con el secreto enviado por el cliente?\n'
(cd "$(dirname "$0")/../../backend" && node -e 'const {JwtService}=require("@nestjs/jwt");try{new JwtService({secret:process.argv[1]}).verify(process.argv[2],{algorithms:["HS256"]});console.log("SÍ (comportamiento literal)")}catch(e){console.log("NO: el token se firma con el secreto del servidor (DT-12)")}' "$S" "$TS")
CLIENT=$(cd "$(dirname "$0")/../../backend" && node -e 'const {JwtService}=require("@nestjs/jwt");console.log(new JwtService({secret:process.argv[1]}).sign({sub:1,username:"admin@prueba.local",role:"admin"},{algorithm:"HS256"}))' "$S")
req 'Token firmado por el cliente con su X-Jwt-Secret → 401 (la API no confía en secretos del cliente)' -H "X-Jwt-Secret: $S" -H "Authorization: Bearer $CLIENT" "$B/products"
