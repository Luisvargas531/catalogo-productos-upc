# 01 · Decisiones consultadas al candidato

Después de leer el PDF y analizar el CSV, el agente detuvo la ejecución **una sola vez** para hacer cuatro preguntas cuya respuesta correspondía al candidato y no al agente. Se transcriben literalmente la pregunta, las opciones ofrecidas y la respuesta seleccionada por el candidato en la interfaz de Claude Code (herramienta `AskUserQuestion`), el 2026-12-01 hacia las 16:37 CST.

## Pregunta 1 · Seguridad
> El PDF pide varias prácticas inseguras que parecen trampas deliberadas: contraseñas legibles en la BD, el Front envía el JWT_SECRET (NEXT_PUBLIC) y la API firma con él, el token no expira, 401 que revela si el usuario existe, errores 500 con el detalle técnico completo, auditoría (AddedBy/fechas) enviada por el cliente y borrado mediante GET (Next.js `<Link>` haría prefetch y borraría productos). ¿Cómo las manejamos?

Opciones: **Híbrido (Recomendado)** · Literal al PDF · Literal + flags seguros
**Respuesta del candidato: Híbrido (Recomendado).**

## Pregunta 2 · Carga del CSV
> El CSV tiene 120 filas con datos sucios intencionales (…). Pero el PDF dice "cargar todas las filas tal como vienen". ¿Qué estrategia usamos?

Opciones: **Staging + rechazos (Recomendado)** · Forzar todo a products · Solo válidas, descartar resto
**Respuesta del candidato: Staging + rechazos (Recomendado).**

## Pregunta 3 · Repositorio
> No hay `gh` CLI. Para publicar necesito un repositorio público vacío en GitHub/GitLab. Además, el user.name global de git es "<IDENTIDAD_GIT_GLOBAL_DE_TERCERO>". ¿Cómo procedemos?

Opciones: Te paso la URL luego (identidad local con el correo del candidato) · Usar identidad global
**Respuesta del candidato: Te paso la URL luego.** El agente configuró `user.email` con el correo del candidato **solo en este repositorio**. Como `user.name` usó `lvargasmontoya456`, derivado del correo; el candidato puede ajustarlo.

## Pregunta 4 · Ubicación
**Respuesta del candidato: `Escritorio\catalogo-productos-upc`.**

## Observación
Las opciones marcadas como "Recomendado" fueron propuestas por el agente. El candidato aceptó las recomendaciones en las preguntas 1 y 2.
