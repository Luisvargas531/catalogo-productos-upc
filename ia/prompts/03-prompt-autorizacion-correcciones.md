# Prompt de autorización de correcciones (texto literal)

> Exportado del registro local de la sesión de Claude Code. El candidato lo entregó el 2026-12-01 a las 19:40 CST, después de revisar la auditoría final (`ia/planes/07-auditoria-final.md`). Contiene las decisiones que el candidato aprobó **expresamente** para la versión final.
>
> **Anonimización:** las rutas locales y los datos personales se sustituyeron por marcadores. El resto del texto es literal.

---

# AUTORIZACIÓN DE CORRECCIONES Y CIERRE DE PRUEBA TÉCNICA

He revisado los resultados de la auditoría. Autorizo la ejecución de las siguientes correcciones antes de publicar el repositorio.

El objetivo es maximizar el cumplimiento contractual del enunciado original, conservando las buenas prácticas de ingeniería y seguridad que puedan justificarse durante la defensa técnica.

No realices una reconstrucción de la aplicación ni refactorizaciones masivas. Trabaja mediante correcciones incrementales, pruebas de regresión y commits independientes.

## 1. CORS

Autorizo la corrección de CORS.

- Implementa la configuración mediante la variable de entorno `CORS_ORIGIN`.
- Permite `CORS_ORIGIN=*` para cumplir el escenario de evaluación solicitado en el PDF.
- Mantén la posibilidad de restringir los orígenes mediante configuración.
- Verifica la compatibilidad con el mecanismo de autenticación implementado.
- No combines una política wildcard con credenciales de navegador cuando resulte incompatible.
- Actualiza `.env.example` y README.
- Prueba desde localhost y 127.0.0.1.
- Verifica las peticiones preflight.
- Corrige la documentación que atribuye al candidato una decisión que fue tomada autónomamente por el agente.

## 2. Endpoint GET de eliminación

Autorizo implementar `GET /products/:id/delete` como alias de compatibilidad contractual.

Condiciones:

- Mantener `DELETE` como método principal de eliminación.
- El frontend debe continuar utilizando DELETE.
- Ambos endpoints deben reutilizar el mismo servicio y las mismas reglas de negocio.
- Exigir autenticación y los permisos correspondientes.
- No duplicar lógica de eliminación.
- Implementar controles para evitar almacenamiento en caché de la respuesta del endpoint GET.
- Validar identificadores incorrectos y registros inexistentes.
- Verificar que un usuario no autorizado no pueda eliminar productos.
- Documentar que GET con efectos secundarios se implementó por compatibilidad con el PDF y no constituye la práctica recomendada para una API REST.

Actualiza las pruebas que anteriormente esperaban una respuesta 405.

## 3. Soporte de PATCH

Autorizo implementar PATCH para la actualización parcial de productos, respetando exactamente las rutas y condiciones establecidas en el PDF.

- Mantener PUT.
- Diferenciar correctamente la actualización total de la actualización parcial, según el contrato.
- Reutilizar servicios y validaciones existentes.
- Evitar duplicación de código.
- Garantizar que los campos omitidos no se sobrescriban involuntariamente.
- Validar restricciones de unicidad.
- Probar actualizaciones parciales válidas e inválidas.
- Actualizar la documentación de la API.

## 4. Autenticación y JWT

Mantener las siguientes decisiones:

- Contraseñas almacenadas mediante bcrypt.
- Algoritmo JWT HS256.
- Secreto JWT almacenado exclusivamente en el servidor.
- No permitir que el cliente controle el secreto efectivo de firma o validación.
- No exponer secretos en respuestas, encabezados o código frontend.

No implementar el comportamiento inseguro de `X-Jwt-Secret` si implica confiar en secretos controlados por el cliente.

Documenta la diferencia exacta entre el contrato solicitado y la implementación segura, incluyendo los riesgos asociados y la justificación técnica para la defensa.

Configura la expiración mediante la variable de entorno `JWT_EXPIRES_IN`, utilizando 12 horas como valor predeterminado para el entorno de evaluación.

Actualiza las pruebas de expiración y documenta que en producción podría utilizarse una política de sesiones más restrictiva.

Mantén los mensajes genéricos de autenticación y los mecanismos de protección de información interna, salvo que la revisión contractual determine que puede alcanzarse una mayor compatibilidad sin introducir riesgos de seguridad.

## 5. Carga inicial y registros rechazados

Revisa nuevamente los requisitos del PDF relacionados con la carga del CSV.

Actualmente se reportan:

- 120 filas procesadas.
- 108 productos cargados.
- 2 duplicados.
- 10 registros rechazados.

Determina si el enunciado exige que todos los registros procesados puedan consultarse desde la aplicación.

Si existe dicha exigencia:

- Implementa el mecanismo mínimo necesario para consultar los registros rechazados y duplicados.
- Presenta sus motivos de rechazo.
- Diferencia claramente los productos válidos de los registros que no pudieron importarse.
- Reutiliza la información que ya se encuentra persistida.
- No conviertas registros inválidos en productos válidos.
- No alteres el CSV original.
- Mantén la idempotencia de la carga.
- Aplica los controles de autorización correspondientes.
- Implementa pruebas funcionales.

Si el PDF no exige una interfaz o endpoint para visualizar estos registros, no agregues funcionalidades innecesarias. Documenta la evidencia que sustenta esa decisión.

## 6. Dependencias y vulnerabilidades

Revisa nuevamente los resultados de npm audit.

Autorizo aplicar correcciones compatibles con las versiones actuales, incluyendo overrides cuando exista una justificación técnica y se compruebe su compatibilidad.

- No ejecutar `npm audit fix --force` indiscriminadamente.
- No actualizar versiones mayores sin evaluar su impacto.
- Mantener los archivos lock actualizados.
- Ejecutar `npm ci` después de las modificaciones.
- Ejecutar compilación, lint y pruebas de regresión.
- Documentar las vulnerabilidades restantes y su exposición real.
- No afirmar que una vulnerabilidad carece de impacto sin evidencia suficiente.

## 7. Privacidad y datos personales

Anonimiza la información personal o ajena al alcance de la prueba que aparece en la documentación.

Esto incluye:

- Usuario local de Windows.
- Rutas absolutas que contienen información personal.
- Identidades Git que no corresponden al candidato.
- Referencias al nombre de otros proyectos.
- Nombres de contenedores pertenecientes a otros proyectos.
- Correos electrónicos personales innecesarios.
- Información privada incluida en conversaciones, prompts o capturas.

Utiliza rutas relativas o marcadores descriptivos.

Por ejemplo:

- `<DIRECTORIO_PROYECTO>`
- `<USUARIO_WINDOWS>`
- `<CONTENEDOR_POSTGRES_EXISTENTE>`

Conserva la información técnicamente relevante.

Identifica explícitamente que los extractos de conversaciones fueron anonimizados para proteger datos personales.

IMPORTANTE: revisa también el historial completo de Git. Eliminar información de los archivos actuales no significa eliminarla de commits anteriores.

Si existen datos personales en el historial, identifica su alcance y presenta el procedimiento mínimo para sanearlos antes de publicar, preservando los commits incrementales y sus fechas originales. No reescribas el historial sin autorización específica.

Mantén el nombre de autor `lvargasmontoya456`, siempre que corresponda efectivamente a la identidad del candidato.

No atribuyas al candidato decisiones que no haya tomado.

## 8. Trazabilidad de inteligencia artificial

Actualiza la documentación de IA para registrar:

- Este prompt de autorización.
- Los resultados de la auditoría.
- Las decisiones aprobadas expresamente.
- Las decisiones autónomas del agente.
- Las correcciones implementadas.
- Las propuestas descartadas.
- Las justificaciones técnicas.
- Los resultados reales de las pruebas.

Corrige cualquier afirmación anterior que haya atribuido incorrectamente decisiones al candidato.

No elimines los hallazgos originales de la auditoría para aparentar que nunca existieron.

Conserva la evolución del proyecto y evidencia cómo se identificaron y corrigieron los problemas.

## 9. Commits incrementales

Realiza un commit independiente por cada unidad lógica de corrección.

Mensajes orientativos:

- `fix(cors): permitir origenes configurables`
- `feat(products): implementar actualizacion parcial mediante PATCH`
- `feat(products): agregar alias de eliminacion requerido por el contrato`
- `fix(auth): parametrizar expiracion del token JWT`
- `feat(import): permitir consulta de resultados de importacion`
- `fix(dependencies): corregir vulnerabilidades compatibles`
- `docs(ia): corregir atribucion de decisiones y anonimizar datos`
- `test(regression): verificar correcciones de auditoria`
- `docs(release): actualizar cumplimiento contractual`

Utiliza únicamente los commits que correspondan a cambios reales.

No crees commits vacíos, no alteres fechas y no agrupes todas las correcciones en un único commit.

## 10. Pruebas de regresión

Después de cada corrección, ejecuta las pruebas correspondientes.

Al finalizar, ejecuta nuevamente:

- Pruebas unitarias.
- Pruebas de integración.
- Pruebas contractuales de API.
- Pruebas de navegador.
- Compilación del backend.
- Compilación del frontend.
- Lint.
- Verificación del seed.
- Verificación de dependencias.
- Verificación de secretos en Git.
- Validación de las instrucciones actualizadas del README.

Actualiza las pruebas para verificar el contrato original y no únicamente el comportamiento elegido durante la implementación.

No elimines pruebas fallidas para mejorar artificialmente los resultados.

## 11. Recalcular cumplimiento

Actualiza la matriz de requisitos utilizando el PDF como fuente de verdad.

Diferencia:

- CUMPLIDO LITERALMENTE.
- CUMPLIDO MEDIANTE IMPLEMENTACIÓN ALTERNATIVA.
- CUMPLIDO PARCIALMENTE.
- INCUMPLIDO.
- NO APLICA.
- PENDIENTE DE ENTREGA.

Reporta por separado:

1. Cumplimiento contractual literal.
2. Cumplimiento del objetivo funcional.
3. Cumplimiento de requisitos obligatorios.
4. Cumplimiento de requisitos adicionales.
5. Cumplimiento de requisitos de publicación.

Explica los denominadores utilizados y evita contabilizar un requisito como cumplido literalmente si presenta una desviación.

El objetivo no es conseguir artificialmente un porcentaje del 100 %, sino obtener una medición verificable.

## 12. Segunda auditoría y Release Candidate

Crea:

`ia/planes/08-validacion-release-candidate.md`

Incluye:

- Hallazgos originales.
- Correcciones realizadas.
- Hallazgos pendientes.
- Desviaciones justificadas.
- Evidencias de pruebas.
- Resultados de seguridad.
- Estado del historial Git.
- Resultado contractual actualizado.
- Decisión final GO, GO CON OBSERVACIONES o NO GO.

Actualiza también la guía de defensa técnica con las nuevas decisiones.

## 13. Control del tiempo

Prioriza en este orden:

1. CORS.
2. Alias GET de eliminación.
3. PATCH.
4. Validación del requisito de importación.
5. Privacidad y trazabilidad.
6. Pruebas de regresión.
7. Expiración configurable.
8. Dependencias.
9. Documentación final.

Reserva al menos 30 minutos antes del cierre para publicar, verificar el repositorio y permitir el envío del correo de entrega.

No introduzcas nuevas funcionalidades ajenas al enunciado.

Si el tiempo disponible disminuye, suspende las mejoras no esenciales y prepara una versión estable y publicable.

## 14. Autorización de publicación

Ejecuta las correcciones autorizadas desde ahora, sin esperar la URL del repositorio.

Una vez finalizadas, presenta el informe de Release Candidate.

Cuando te proporcione la URL del repositorio público, realiza el push, verifica el acceso sin autenticación y comprueba que todos los commits estén disponibles.

No inventes una URL ni declares publicada la aplicación sin comprobarlo.

Comienza inmediatamente con las correcciones.
