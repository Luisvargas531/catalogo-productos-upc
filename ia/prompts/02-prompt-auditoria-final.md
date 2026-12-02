# Prompt de auditoría final (texto literal)

> Exportado del registro local de la sesión de Claude Code. El candidato lo entregó al agente el 2026-12-01 a las 19:25 CST, con la implementación terminada y antes de publicar. Le pide al agente actuar como revisor independiente. No fue editado. El resultado está en `ia/planes/07-auditoria-final.md`.

> **Anonimización:** las rutas locales y los datos personales se sustituyeron por marcadores (`<DIRECTORIO_PROYECTO>`, `<USUARIO_WINDOWS>`, etc.). El resto del texto es literal.

---

# AUDITORÍA FINAL DE PRUEBA TÉCNICA — RELEASE CANDIDATE

Actúa como un Senior QA Engineer, Software Architect y Technical Reviewer independiente del agente que desarrolló la aplicación.

El proyecto se encuentra en:

`<DIRECTORIO_PROYECTO>`

El enunciado original y los recursos suministrados por la empresa se encuentran en:

`<DIRECTORIO_PAQUETE_CANDIDATO>`

La implementación está aparentemente terminada, cuenta con 31 commits locales y todavía no ha sido publicada.

Tu misión no es reconstruir la aplicación ni incorporar nuevas funcionalidades. Tu misión es realizar una auditoría objetiva antes de autorizar su publicación.

## 1. Auditoría de cumplimiento contractual

Lee nuevamente el enunciado original completo y compara cada requisito con el código realmente implementado.

No tomes como fuente de verdad el informe del agente desarrollador, el README ni la matriz de requisitos existente.

Verifica especialmente:

- Endpoints y métodos HTTP.
- Parámetros de entrada.
- Encabezados HTTP.
- Estructuras JSON de respuesta.
- Códigos HTTP.
- Reglas de negocio.
- Validaciones.
- Autenticación.
- Persistencia.
- Carga inicial.
- Historias de usuario obligatorias.
- Historias adicionales.

Identifica requisitos incumplidos, parcialmente cumplidos o modificados.

## 2. Evaluación de desviaciones

Analiza específicamente las siguientes decisiones:

- Contraseñas almacenadas con bcrypt.
- Omisión del encabezado X-Jwt-Secret.
- Expiración del JWT en una hora.
- Mensajes genéricos de autenticación.
- Error 500 con errorId.
- Uso de DELETE y respuesta 405 para GET /products/:id/delete.

Para cada decisión, establece:

- Qué solicita exactamente el enunciado.
- Qué implementa actualmente el código.
- Justificación técnica.
- Impacto funcional.
- Riesgo frente a pruebas automatizadas.
- Recomendación de mantener o modificar.
- Esfuerzo requerido para corregirla.

No reviertas automáticamente controles de seguridad ni decisiones aprobadas por el candidato. Presenta primero el impacto contractual y las alternativas.

## 3. Auditoría de calidad

Verifica:

- Arquitectura NestJS.
- Arquitectura Next.js.
- Modelo de datos PostgreSQL.
- Separación de responsabilidades.
- DTOs y validaciones.
- Manejo de excepciones.
- Gestión de sesiones.
- Integridad referencial.
- Restricciones de unicidad.
- Posibles condiciones de carrera.
- Código duplicado.
- Código muerto.
- Dependencias innecesarias.
- Sobreingeniería.
- Facilidad de mantenimiento.

## 4. Auditoría de pruebas

Revisa las pruebas existentes y determina si realmente comprueban los requisitos.

No asumas que una prueba aprobada implica cumplimiento contractual.

Ejecuta nuevamente las pruebas críticas que sea posible realizar dentro del tiempo disponible.

Comprueba que los resultados documentados correspondan a ejecuciones reales.

## 5. Auditoría de seguridad y publicación

Revisa:

- Archivos versionados.
- Historial completo de Git.
- Secretos presentes en commits anteriores.
- Archivos .env.
- Credenciales sensibles.
- Tokens.
- Información personal.
- Evidencias que puedan contener información confidencial.
- Vulnerabilidades de dependencias y su exposición real.
- Configuración CORS.
- Autenticación y autorización.
- Exposición de información interna.

No consideres una vulnerabilidad aceptable únicamente porque corregirla requiere actualizar una versión mayor.

Determina su impacto real sobre la aplicación.

## 6. Auditoría de reproducibilidad

Verifica:

- Integridad del docker-compose.yml original.
- Instrucciones del README.
- Versiones de Node.js y npm.
- Instalación mediante npm ci.
- Variables de entorno.
- Migraciones.
- Seed.
- Conflicto del puerto 5432.
- Procedimiento alternativo mediante el puerto 5433.
- Compilación de backend y frontend.

No detengas ni modifiques el contenedor <CONTENEDOR_POSTGRES_EXISTENTE> ni recursos pertenecientes a otros proyectos.

## 7. Auditoría de trazabilidad de IA

Verifica que la carpeta ia/ contenga:

- Prompts reales.
- Planes generados antes de implementar.
- Extractos o resúmenes identificados como tales.
- Decisiones aceptadas.
- Decisiones modificadas.
- Decisiones descartadas.
- Justificaciones.
- Evidencias.

Diferencia las decisiones del candidato de las decisiones autónomas del agente.

Verifica que los commits reflejen un desarrollo incremental real.

## 8. Informe final

Genera el archivo:

`ia/planes/07-auditoria-final.md`

Clasifica cada hallazgo como:

- CRÍTICO: impide la entrega.
- ALTO: puede comprometer la evaluación.
- MEDIO: afecta parcialmente la calidad o el cumplimiento.
- BAJO: mejora opcional.

Incluye una matriz de cumplimiento corregida y un porcentaje basado exclusivamente en requisitos verificados.

Finaliza con una decisión de publicación:

- GO: autorizado para publicar.
- GO CON OBSERVACIONES: publicable con riesgos documentados.
- NO GO: existen problemas que deben resolverse antes de publicar.

No modifiques el código durante la auditoría inicial. No publiques el repositorio todavía.

Prioriza los hallazgos que puedan afectar directamente la evaluación. Evita refactorizaciones innecesarias y respeta el plazo de entrega establecido a las 22:00, hora de El Salvador.
