# Prompt de autorización final de publicación (texto literal)

> Exportado del registro local de la sesión de Claude Code. El candidato lo entregó el 2026-12-01 a las 20:31 CST. Autoriza expresamente el saneamiento del historial de Git por privacidad, ratifica las decisiones técnicas finales y establece el congelamiento funcional (feature freeze).
>
> **Anonimización:** las rutas locales y los datos personales se sustituyeron por marcadores. El resto del texto es literal, incluido el marcador `[PEGAR AQUÍ LA URL DEL REPOSITORIO]`, que llegó sin completar.

---

# AUTORIZACIÓN FINAL DE PUBLICACIÓN — RELEASE CANDIDATE

He revisado el informe final del Release Candidate y autorizo el cierre del desarrollo con estado GO CON OBSERVACIONES.

A partir de este momento se establece un congelamiento funcional del código (feature freeze). No se deben incorporar funcionalidades adicionales ni realizar refactorizaciones innecesarias.

## 1. Autorización de saneamiento del historial Git

Autorizo expresamente la reescritura del historial local de Git exclusivamente para eliminar los datos personales y las referencias ajenas al proyecto identificadas durante la auditoría.

Esta autorización no permite alterar artificialmente la evidencia del desarrollo incremental.

Condiciones obligatorias:

- Crear una copia de respaldo local antes del procedimiento.
- Preservar los 47 commits existentes.
- Preservar la secuencia y estructura del historial.
- Preservar las fechas originales de autoría y commit.
- Preservar los mensajes de los commits.
- Preservar la identidad legítima del autor.
- Mantener intactos los cambios funcionales del proyecto.
- Eliminar exclusivamente la información personal previamente identificada.
- Verificar todas las ramas y referencias que podrían publicarse.
- No publicar respaldos ni referencias que contengan los datos originales.

Acepto que los identificadores SHA de los commits cambien como consecuencia del saneamiento.

Documenta en `ia/README.md` que el historial fue saneado antes de su primera publicación por motivos de privacidad, conservando la cronología y las unidades incrementales de trabajo.

Registra la autorización mediante este prompt.

## 2. Decisiones técnicas finales

Ratifico las siguientes decisiones:

- Mantener bcrypt para el almacenamiento de contraseñas.
- Mantener JWT HS256 con el secreto exclusivamente en el servidor.
- No confiar en secretos JWT suministrados por el cliente.
- Mantener mensajes genéricos de autenticación.
- Mantener errorId como mecanismo de identificación de errores internos.
- Mantener la expiración configurable del JWT.
- Mantener DELETE como método principal del frontend.
- Mantener el alias GET de eliminación por compatibilidad contractual.
- Mantener PATCH y PUT.
- Mantener CORS configurable.
- No incorporar la pantalla de registros rechazados, conforme a la justificación contractual documentada.
- No modificar el docker-compose.yml original para incorporar el healthcheck adicional.
- Mantener documentadas las vulnerabilidades de desarrollo pendientes.

No intentes aumentar artificialmente los porcentajes de cumplimiento.

## 3. Verificación posterior al saneamiento

Una vez finalizado el procedimiento sobre Git:

- Verifica la cantidad de commits.
- Verifica sus fechas originales.
- Verifica sus mensajes.
- Verifica la integridad de los archivos funcionales.
- Verifica que el directorio de trabajo esté limpio.
- Ejecuta nuevamente la búsqueda de secretos e información personal en el historial.
- Verifica el README.
- Verifica la carpeta ia/.
- Verifica que el Docker Compose y el CSV original permanezcan intactos.

Si el código funcional no ha cambiado, no es necesario repetir todas las pruebas extensivas únicamente por el cambio de hashes. Comprueba la equivalencia del código y ejecuta las verificaciones mínimas necesarias.

## 4. Publicación

La URL del repositorio público será:

[PEGAR AQUÍ LA URL DEL REPOSITORIO]

Configura el repositorio remoto y realiza el push de la rama principal.

Verifica:

- Acceso público sin autenticación.
- Disponibilidad del historial incremental.
- Disponibilidad de backend y frontend.
- Disponibilidad del README.
- Disponibilidad del docker-compose.yml.
- Disponibilidad de la carpeta ia/.
- Disponibilidad de migraciones y seed.
- Ausencia de secretos.
- Ausencia de información personal no autorizada.
- Coincidencia entre la rama principal local y remota.
- Fecha y hora del último commit.
- Fecha y hora efectiva de publicación.

No utilices force push salvo que exista una necesidad técnica demostrada y autorización expresa. El repositorio remoto debe estar vacío antes del primer push.

## 5. Informe final

Entrega un resumen que contenga:

- Estado definitivo del proyecto.
- URL pública del repositorio.
- Rama principal.
- Número definitivo de commits.
- Hash del último commit.
- Confirmación del saneamiento del historial.
- Confirmación de acceso público.
- Resultado de las verificaciones finales.
- Cumplimiento contractual literal.
- Cumplimiento funcional.
- Desviaciones pendientes.
- Fecha y hora de publicación en la zona horaria de El Salvador.
- Confirmación de que los entregables están disponibles.

Actualiza los requisitos de publicación únicamente cuando hayas verificado que el repositorio está efectivamente disponible.

No marques el envío del correo como completado, dado que esa actividad corresponde al candidato.

No realices nuevos cambios funcionales.

Procede inmediatamente con el saneamiento autorizado y la publicación.
