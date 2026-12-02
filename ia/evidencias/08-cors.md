# Evidencia: corrección de CORS (auditoría A-01)

Fecha: 2026-12-01 ~19:45 CST. API compilada con `CORS_ORIGIN=*` (valor del `.env`), y una segunda instancia en el puerto 3002 con lista restringida.

| Modo | Origen | Resultado |
|---|---|---|
| `*` | http://localhost:3001 | Preflight 204, `Access-Control-Allow-Origin: *` |
| `*` | http://127.0.0.1:3001 | Preflight 204, `*` (antes: bloqueado) |
| `*` | IP de LAN :3001 | Preflight 204, `*` |
| `*` | cualquier origen | Sin `Access-Control-Allow-Credentials` (no se usan cookies) |
| lista `localhost:3001,127.0.0.1:3001` | http://127.0.0.1:3001 | `Access-Control-Allow-Origin: http://127.0.0.1:3001` |
| lista | http://evil.example | Sin `Allow-Origin` (bloqueado) |
