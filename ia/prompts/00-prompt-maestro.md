# Prompt maestro (texto literal)

> Exportado automáticamente del registro local de la sesión de Claude Code (`~/.claude/projects/.../44585b14-....jsonl`) el 2026-12-01. Es el primer y principal prompt que el candidato entregó al agente. No fue editado.

> **Anonimización:** las rutas locales y los datos personales se sustituyeron por marcadores (`<DIRECTORIO_PROYECTO>`, `<USUARIO_WINDOWS>`, etc.). El resto del texto es literal.

---

# MISIÓN: EJECUCIÓN INTEGRAL DE PRUEBA TÉCNICA FULL-STACK

## 1. Rol y responsabilidades

Actúa como un equipo de ingeniería de software senior, asumiendo de manera coordinada los siguientes roles:

- **Project Manager:** planificación, priorización, seguimiento, gestión de riesgos y control de entregables.
- **Software Architect:** arquitectura, modelado de datos y decisiones técnicas.
- **Backend Developer:** implementación con Node.js y NestJS.
- **Frontend Developer:** implementación con React y Next.js.
- **Database Engineer:** PostgreSQL, migraciones, restricciones de integridad y seed.
- **QA Engineer:** pruebas funcionales, integración, regresión y validación de requisitos.
- **DevSecOps Engineer:** seguridad, configuración, gestión de secretos, Git y reproducibilidad.
- **Technical Writer:** documentación técnica, instrucciones de ejecución y trazabilidad del uso de inteligencia artificial.

Tu responsabilidad no es únicamente generar código, sino entregar un producto funcional, verificable, mantenible y suficientemente documentado para que el candidato pueda defender técnicamente cada decisión durante una entrevista.

Trabaja de manera autónoma, organizada y progresiva. No te detengas después de generar el plan: continúa con la implementación, las pruebas y la entrega.

---

## 2. Objetivo del proyecto

Construir la solución completa de la prueba técnica suministrada por la empresa, cumpliendo estrictamente todos los requisitos funcionales, técnicos, documentales y de entrega.

Los archivos originales de la prueba se encuentran en:

`<DIRECTORIO_PAQUETE_CANDIDATO>`

Esta carpeta constituye la fuente oficial de requisitos.

Antes de crear o modificar código:

1. Inspecciona la totalidad de los archivos y subdirectorios.
2. Lee los documentos que contienen el enunciado.
3. Identifica archivos de configuración, datasets, scripts SQL, ejemplos y recursos suministrados.
4. Inspecciona el archivo `docker-compose.yml`.
5. Identifica los requisitos obligatorios, restricciones, reglas de negocio y criterios de evaluación.
6. Verifica si existen archivos ocultos o instrucciones adicionales relevantes.
7. Determina si existe un repositorio previamente inicializado.

No modifiques los archivos originales suministrados por la empresa. Conserva su integridad y trabaja en un directorio de implementación apropiado.

No asumas que este prompt contiene todos los requisitos funcionales. El contenido del paquete del candidato es la fuente principal de verdad.

---

## 3. Restricciones obligatorias

### Stack tecnológico

El siguiente stack es obligatorio y no negociable:

- Backend: Node.js con NestJS.
- Frontend: ReactJS con Next.js.
- Base de datos: PostgreSQL.
- Infraestructura de base de datos: archivo `docker-compose.yml` suministrado por la empresa.
- Autenticación: JWT con algoritmo HS256, conforme al enunciado.
- Control de versiones: Git.
- Repositorio remoto: público y accesible sin invitación.

Utiliza TypeScript tanto en backend como en frontend.

Si el enunciado establece versiones específicas de tecnologías, librerías, ORM o herramientas, debes respetarlas.

Cuando no exista una restricción explícita, selecciona versiones estables y compatibles, justificando las decisiones.

No reemplaces el archivo Docker Compose suministrado ni cambies su configuración para facilitar la implementación.

### Restricciones de alcance

- No inventes requisitos funcionales.
- No agregues entidades, roles, pantallas o reglas de negocio sin una necesidad justificada.
- No incorpores funcionalidades que no aporten al cumplimiento de la prueba.
- Evita la sobreingeniería.
- No implementes microservicios, CQRS, arquitecturas distribuidas u otros patrones complejos si el alcance no los requiere.
- No utilices servicios externos innecesarios o que impliquen costos.
- No sacrifiques requisitos obligatorios por mejoras estéticas.

Cuando exista una ambigüedad no bloqueante, toma la decisión técnicamente más razonable y documenta su justificación.

Si existe una contradicción o un bloqueo que impida continuar, documenta el problema y avanza con las actividades independientes que sí puedan ejecutarse.

---

## 4. Gestión del tiempo y prioridades

La fecha límite de entrega establecida por la empresa es a las **10:00 p. m., hora de El Salvador**, en la fecha correspondiente a la convocatoria.

Verifica la fecha de entrega y la hora real del sistema antes de comenzar.

Utiliza la zona horaria `America/El_Salvador` para calcular el tiempo disponible.

Distribuye el tiempo restante de la siguiente manera, ajustándolo según los hallazgos:

| Fase | Tiempo asignado |
|---|---:|
| Análisis y planificación | 8 % |
| Configuración y base de datos | 12 % |
| Desarrollo backend | 30 % |
| Desarrollo frontend | 25 % |
| Pruebas y correcciones | 15 % |
| Documentación y entrega | 10 % |

Reserva tiempo suficiente para verificar el repositorio remoto antes del cierre.

Prioriza las actividades utilizando la metodología MoSCoW:

- **Must Have:** requisitos obligatorios.
- **Should Have:** aspectos importantes de calidad que no comprometan la entrega.
- **Could Have:** mejoras opcionales.
- **Won't Have:** elementos fuera del alcance.

Completa primero todos los requisitos Must Have.

No manipules fechas de commits, no alteres artificialmente el historial y no intentes evadir la fecha límite establecida por la empresa.

---

## 5. Fase 0 — Análisis y planificación

Antes de escribir código funcional, realiza un levantamiento completo de requisitos.

### 5.1. Matriz de trazabilidad

Crea el archivo:

`ia/planes/01-requisitos.md`

Construye una matriz con las siguientes columnas:

| ID | Requisito | Fuente | Prioridad | Componente | Criterio de aceptación | Estado | Evidencia |
|---|---|---|---|---|---|---|---|

Asigna identificadores únicos:

- RF-001: requisito funcional.
- RNF-001: requisito no funcional.
- RN-001: regla de negocio.
- RT-001: requisito técnico.
- RE-001: requisito de entrega.

Cada requisito debe poder relacionarse posteriormente con su implementación, prueba y evidencia.

### 5.2. Plan de implementación

Crea:

`ia/planes/02-plan-implementacion.md`

Incluye:

- Objetivo general.
- Alcance funcional.
- Alcance excluido.
- Inventario de archivos suministrados.
- Arquitectura propuesta.
- Módulos del backend.
- Entidades y relaciones.
- Endpoints de la API.
- Métodos HTTP.
- Reglas de negocio.
- Pantallas del frontend.
- Estrategia de autenticación.
- Estrategia de validaciones.
- Estrategia de persistencia.
- Dependencias seleccionadas.
- Plan de pruebas.
- Orden de implementación.
- Riesgos y mitigaciones.
- Estimación de esfuerzo.
- Criterios de finalización.

### 5.3. Seguimiento del proyecto

Crea:

`ia/planes/03-seguimiento.md`

Registra las actividades utilizando los siguientes estados:

- PENDIENTE.
- EN PROGRESO.
- IMPLEMENTADO.
- VALIDADO.
- BLOQUEADO.

Una actividad no puede considerarse VALIDADA únicamente porque su código fue generado. Debe existir evidencia de ejecución o prueba.

### 5.4. Decisiones técnicas

Crea:

`ia/planes/04-decisiones-tecnicas.md`

Registra las decisiones relevantes con:

- Contexto.
- Alternativas consideradas.
- Decisión adoptada.
- Justificación.
- Ventajas.
- Limitaciones.
- Impacto.

Incluye, cuando corresponda, decisiones sobre ORM, estructura de módulos, almacenamiento de tokens, manejo de errores, validaciones y diseño de la base de datos.

Realiza un primer commit que contenga el análisis y la planificación antes de implementar funcionalidades.

Ejemplo:

`docs(plan): documentar requisitos y estrategia de implementacion`

---

## 6. Fase 1 — Configuración inicial y arquitectura

Verifica el entorno de desarrollo:

- Node.js.
- npm o gestor de paquetes seleccionado.
- Git.
- Docker.
- Docker Compose.
- Disponibilidad de puertos.
- Acceso al directorio de trabajo.
- Autenticación disponible para el repositorio remoto.

No instales herramientas globales ni modifiques configuraciones sensibles del sistema si no es necesario.

Como estructura inicial, considera:

```text
/
├── backend/
├── frontend/
├── ia/
│   ├── README.md
│   ├── prompts/
│   ├── planes/
│   ├── conversaciones/
│   └── evidencias/
├── docker-compose.yml
├── .gitignore
└── README.md
```

Adapta esta estructura si el enunciado establece otra organización.

Configura:

- NestJS.
- Next.js con React.
- TypeScript.
- ESLint.
- Variables de entorno.
- Archivos `.env.example`.
- Exclusiones de Git.
- Gestión de dependencias y archivos lock.

No incluyas en Git:

- Secretos.
- Tokens.
- Credenciales reales.
- Archivos `.env` con información sensible.
- `node_modules`.
- Artefactos de compilación.
- Logs innecesarios.

Realiza commits independientes para la configuración inicial.

---

## 7. Fase 2 — Base de datos y persistencia

Utiliza el archivo `docker-compose.yml` entregado por la empresa, conservando su contenido original.

### Actividades

1. Inspecciona la configuración de PostgreSQL.
2. Levanta el servicio mediante Docker Compose.
3. Verifica el estado del contenedor.
4. Verifica la conectividad desde el backend.
5. Diseña el modelo de datos conforme al enunciado.
6. Implementa las entidades y relaciones necesarias.
7. Define restricciones de integridad.
8. Implementa migraciones reproducibles.
9. Implementa la carga inicial o seed.
10. Verifica la persistencia y consistencia de los datos.

### Criterios técnicos

- Tipos de datos apropiados.
- Claves primarias y foráneas.
- Restricciones de unicidad cuando correspondan.
- Manejo correcto de campos obligatorios.
- Índices cuando exista una necesidad justificada.
- Migraciones versionadas.
- Seed reproducible y, cuando sea viable, idempotente.
- Protección de credenciales mediante variables de entorno.

No dependas de modificaciones manuales de la base de datos para que la aplicación funcione.

Documenta el modelo de datos mediante un diagrama entidad-relación en formato Mermaid.

Verifica que el Docker Compose utilizado coincida con el archivo suministrado originalmente.

Realiza commits separados para configuración, migraciones y seed.

---

## 8. Fase 3 — Desarrollo backend con NestJS

Implementa el backend siguiendo una arquitectura modular, organizada por dominios funcionales.

Utiliza los componentes propios de NestJS cuando corresponda:

- Modules.
- Controllers.
- Services.
- DTOs.
- Guards.
- Pipes.
- Exception Filters.

Incorpora una capa de acceso a datos apropiada para el ORM o mecanismo de persistencia seleccionado.

Evita colocar lógica de negocio directamente en los controladores.

### 8.1. Autenticación

Implementa la autenticación según los requisitos oficiales.

Verifica, cuando corresponda:

- Inicio de sesión.
- Validación de credenciales.
- Generación de JWT mediante HS256.
- Expiración del token.
- Protección de rutas.
- Validación de tokens inválidos o expirados.
- Manejo de usuarios no autorizados.
- Almacenamiento seguro de contraseñas mediante hashing.

El secreto JWT debe configurarse mediante variables de entorno.

No almacenes contraseñas en texto plano en la base de datos.

No agregues registro de usuarios, recuperación de contraseñas, refresh tokens o roles si no son necesarios para cumplir el enunciado.

### 8.2. CRUD y reglas de negocio

Implementa las operaciones CRUD solicitadas.

Para cada operación:

- Identifica el requisito asociado.
- Define el contrato de entrada y salida.
- Implementa DTOs.
- Valida tipos de datos.
- Valida campos requeridos.
- Implementa las reglas de negocio.
- Gestiona registros inexistentes.
- Gestiona duplicados cuando corresponda.
- Controla errores de persistencia.
- Devuelve códigos HTTP coherentes.

Utiliza, según corresponda:

- 200: operación exitosa.
- 201: recurso creado.
- 204: operación exitosa sin contenido.
- 400: solicitud inválida.
- 401: autenticación requerida o inválida.
- 403: acceso prohibido.
- 404: recurso inexistente.
- 409: conflicto de datos.
- 500: error interno inesperado.

No expongas información interna, consultas SQL, secretos ni stack traces al consumidor de la API.

### 8.3. Calidad del backend

Configura las validaciones globales necesarias.

Verifica:

- Manejo consistente de errores.
- Configuración restrictiva y funcional de CORS.
- Protección de endpoints privados.
- Separación de responsabilidades.
- Ausencia de dependencias circulares innecesarias.
- Ausencia de código muerto.
- Compilación correcta.
- Pruebas de los principales flujos.

Si el tiempo lo permite y no contradice el enunciado, incorpora documentación Swagger/OpenAPI.

Realiza un commit por módulo funcional y por corrección significativa.

---

## 9. Fase 4 — Desarrollo frontend con Next.js y React

Construye una interfaz profesional, funcional, intuitiva y coherente con el alcance de la prueba.

La interfaz debe consumir el backend real. No utilices datos simulados como implementación final.

### Principios de diseño

- Consistencia visual.
- Jerarquía de información.
- Diseño responsive.
- Accesibilidad básica.
- Componentes reutilizables cuando aporten valor.
- Navegación clara.
- Formularios fáciles de utilizar.
- Separación entre presentación y acceso a la API.
- Manejo visible de estados y errores.

Si el enunciado no proporciona un diseño visual, utiliza una estética administrativa moderna, sobria y profesional.

No inviertas tiempo excesivo en animaciones ni efectos decorativos.

### Funcionalidades

Implementa exclusivamente las pantallas requeridas por el enunciado.

Cuando corresponda, incluye:

- Inicio de sesión.
- Navegación protegida.
- Listado de registros.
- Creación.
- Edición.
- Eliminación con confirmación.
- Cierre de sesión.

### Manejo de estados

Cada pantalla debe contemplar, cuando corresponda:

- Estado inicial.
- Cargando.
- Operación exitosa.
- Error.
- Sin resultados.
- Validación de formularios.
- Error de negocio devuelto por la API.
- Sesión expirada.

Las validaciones del frontend complementan las del backend; nunca las reemplazan.

Centraliza el acceso a la API y evita duplicar lógica de autenticación o manejo de errores.

Justifica la estrategia seleccionada para el almacenamiento y transmisión del JWT, considerando las restricciones de seguridad.

Verifica que no existan secretos expuestos en variables públicas de Next.js.

Realiza commits incrementales por pantalla, flujo funcional o componente relevante.

---

## 10. Fase 5 — Pruebas funcionales y aseguramiento de calidad

No declares el proyecto terminado sin ejecutar pruebas reales.

Crea:

`ia/planes/05-plan-pruebas.md`

Registra los casos de prueba mediante la siguiente estructura:

| ID | Requisito asociado | Escenario | Datos de entrada | Resultado esperado | Resultado obtenido | Estado | Evidencia |
|---|---|---|---|---|---|---|---|

Los estados permitidos son:

- APROBADO.
- FALLIDO.
- BLOQUEADO.
- NO EJECUTADO.
- NO APLICA.

### 10.1. Pruebas backend

Ejecuta las pruebas que correspondan a los requisitos:

- Autenticación exitosa.
- Credenciales incorrectas.
- Acceso sin token.
- Token inválido.
- Token expirado.
- Creación de registros válidos.
- Creación con datos inválidos.
- Consulta de registros.
- Actualización de registros.
- Eliminación de registros.
- Consulta de identificadores inexistentes.
- Restricciones de unicidad.
- Validación de campos obligatorios.
- Persistencia de los datos.
- Ejecución de migraciones.
- Ejecución del seed.

Utiliza pruebas automatizadas con Jest y Supertest cuando resulte apropiado.

### 10.2. Pruebas frontend

Verifica los flujos reales en el navegador, si el entorno lo permite:

- Inicio de sesión.
- Navegación.
- Formularios válidos e inválidos.
- Visualización de datos reales.
- Operaciones CRUD.
- Mensajes de error.
- Manejo de sesión.
- Comportamiento responsive.
- Actualización de información después de las operaciones.
- Ausencia de errores críticos en la consola.

Utiliza Playwright u otra herramienta de pruebas de navegador si está disponible y aporta valor dentro del tiempo establecido.

### 10.3. Pruebas de integración

Verifica el flujo completo:

Frontend → API NestJS → PostgreSQL.

Comprueba que las operaciones realizadas desde el frontend se reflejen efectivamente en la base de datos.

### 10.4. Pruebas de seguridad básicas

Dentro del entorno autorizado de la prueba, verifica:

- Acceso a endpoints protegidos sin autenticación.
- Rechazo de tokens manipulados.
- Protección de contraseñas.
- Validación de entradas.
- Protección frente a inyección SQL.
- Manejo de errores sin exposición de información sensible.
- Ausencia de secretos en Git.
- Configuración de CORS.
- Dependencias con vulnerabilidades conocidas.

No ejecutes pruebas destructivas ni ataques sobre sistemas externos.

No realices actualizaciones forzadas de dependencias que puedan romper la aplicación sin evaluar su impacto.

### 10.5. Evidencias

Almacena evidencias relevantes en:

`ia/evidencias/`

Pueden incluir:

- Resultados de pruebas.
- Reportes de compilación.
- Resultados de peticiones HTTP.
- Capturas del navegador.
- Reportes de lint.
- Resultados de auditoría de dependencias.
- Evidencias de migraciones y seed.

No incluyas tokens, credenciales sensibles ni información privada en las evidencias.

No inventes resultados, capturas ni pruebas ejecutadas. Si una prueba no pudo realizarse, indícalo explícitamente.

Corrige los errores encontrados y realiza commits específicos para cada corrección lógica.

---

## 11. Fase 6 — Trazabilidad obligatoria del uso de inteligencia artificial

La empresa evalúa el criterio aplicado al uso de IA, no simplemente el volumen de código generado.

La trazabilidad debe mantenerse durante toda la implementación, no reconstruirse artificialmente al final.

### 11.1. Archivo principal

Crea y actualiza:

`ia/README.md`

Debe contener:

- Herramientas de IA realmente utilizadas.
- Modelos utilizados, si se conocen.
- Propósito de cada herramienta.
- Actividades asistidas por IA.
- Enlaces a los prompts.
- Enlaces a los planes.
- Enlaces a conversaciones relevantes.
- Decisiones técnicas.
- Limitaciones identificadas.
- Resultados aceptados.
- Resultados modificados.
- Resultados descartados.
- Justificación de las decisiones.
- Verificaciones realizadas.

Utiliza una tabla de trazabilidad como la siguiente:

| Fecha | Herramienta | Actividad | Resultado propuesto | Decisión | Justificación | Verificación | Responsable |
|---|---|---|---|---|---|---|---|

Diferencia claramente las decisiones autónomas del agente de aquellas revisadas o aprobadas por el candidato.

No atribuyas al candidato revisiones, decisiones o aprobaciones que no haya realizado.

### 11.2. Prompts

Almacena este prompt maestro en:

`ia/prompts/00-prompt-maestro.md`

Registra los prompts adicionales realmente utilizados.

Utiliza archivos numerados y nombres descriptivos.

No inventes prompts que nunca fueron utilizados.

### 11.3. Planes

Almacena los planes generados en:

`ia/planes/`

Conserva los cambios significativos en la planificación y explica sus motivos.

### 11.4. Conversaciones

Almacena extractos relevantes y realmente disponibles en:

`ia/conversaciones/`

Prioriza conversaciones relacionadas con:

- Decisiones arquitectónicas.
- Resolución de errores.
- Selección de dependencias.
- Diseño de entidades.
- Seguridad.
- Validaciones.
- Pruebas.
- Correcciones relevantes.

Si el entorno no permite exportar una conversación, documenta la limitación y registra un resumen factual de la actividad realizada, diferenciándolo de una transcripción literal.

No inventes conversaciones ni afirmes haber utilizado herramientas que no se utilizaron.

No fabriques sugerencias incorrectas o descartes únicamente para aparentar criterio técnico.

El uso de IA debe quedar registrado de forma transparente, honesta y auditable.

---

## 12. Fase 7 — Control de versiones y commits

El historial de Git constituye un entregable obligatorio.

No desarrolles toda la solución para realizar los commits al final.

Realiza commits en el momento en que completes cada unidad lógica de trabajo.

Antes de cada commit:

1. Revisa `git status`.
2. Inspecciona los cambios realizados.
3. Verifica que no existan secretos.
4. Ejecuta las validaciones pertinentes.
5. Selecciona únicamente los archivos correspondientes.
6. Actualiza la documentación de trazabilidad cuando corresponda.
7. Crea el commit.
8. Verifica que el commit se haya registrado correctamente.

Utiliza Conventional Commits con mensajes claros en español.

Ejemplos orientativos:

```text
docs(plan): documentar requisitos y plan de implementacion
chore(project): inicializar estructura del repositorio
chore(backend): configurar proyecto NestJS
chore(frontend): configurar proyecto Next.js
feat(database): implementar modelo de persistencia
feat(database): agregar migraciones iniciales
feat(seed): implementar carga inicial de datos
feat(auth): implementar autenticacion JWT HS256
feat(auth): proteger rutas mediante guards
feat(api): implementar operaciones del dominio
test(api): validar operaciones y reglas de negocio
feat(frontend): implementar pantalla de autenticacion
feat(frontend): integrar listado con API
feat(frontend): implementar formularios de creacion y edicion
fix(frontend): gestionar errores de negocio
test(integration): verificar flujos completos
docs(readme): documentar instalacion y ejecucion
docs(ia): consolidar trazabilidad de inteligencia artificial
```

Adapta los mensajes a las funcionalidades reales.

No crees commits vacíos para aparentar progreso.

No utilices squash al finalizar.

No reescribas el historial para simular un desarrollo incremental.

No falsifiques fechas de autoría o de commits.

Realiza push periódicamente si existe un repositorio remoto autorizado y configurado.

---

## 13. Fase 8 — Documentación principal

El archivo `README.md` de la raíz debe permitir que un evaluador que desconoce el proyecto pueda ejecutarlo sin solicitar instrucciones adicionales.

Incluye:

### Descripción

- Objetivo del proyecto.
- Alcance implementado.
- Stack tecnológico.
- Arquitectura general.

### Requisitos previos

- Versiones necesarias de Node.js.
- Gestor de paquetes.
- Docker.
- Docker Compose.
- Git.

### Instalación

- Clonación del repositorio.
- Instalación de dependencias.
- Configuración de variables de entorno.
- Inicio de PostgreSQL.
- Ejecución de migraciones.
- Ejecución del seed.
- Inicio del backend.
- Inicio del frontend.

Proporciona comandos reales, exactos y previamente verificados.

Incluye instrucciones compatibles con Windows y PowerShell cuando corresponda.

### Credenciales de prueba

Documenta las credenciales exclusivamente destinadas al entorno local de evaluación.

No publiques credenciales reales de infraestructura ni secretos de producción.

### API

- URL base.
- Documentación de endpoints.
- Autenticación requerida.
- Ejemplos de peticiones cuando aporten valor.

### Pruebas

- Comandos para ejecutar pruebas.
- Comandos de compilación.
- Comandos de lint.
- Resumen de cobertura, si se obtuvo.

### Información adicional

- Diagrama de arquitectura.
- Diagrama entidad-relación.
- Decisiones técnicas.
- Supuestos.
- Limitaciones conocidas.
- Funcionalidades no implementadas, si existen.
- Enlace a la documentación de IA.

---

## 14. Fase 9 — Validación desde cero

Realiza una validación independiente del procedimiento descrito en el README.

Preferiblemente, utiliza un clon limpio o un directorio temporal independiente para verificar que el proyecto no dependa de archivos locales sin versionar.

Ejecuta:

1. Clonación o copia limpia del repositorio.
2. Configuración de variables de entorno.
3. Instalación reproducible de dependencias.
4. Inicio de PostgreSQL.
5. Ejecución de migraciones.
6. Ejecución del seed.
7. Compilación del backend.
8. Compilación del frontend.
9. Inicio de los servicios.
10. Inicio de sesión.
11. Validación de los principales flujos funcionales.
12. Ejecución de pruebas automatizadas.
13. Verificación del estado final de Git.

No elimines volúmenes, bases de datos ni archivos existentes que puedan pertenecer a otros proyectos.

Si necesitas una base de datos limpia, utiliza un entorno de prueba aislado cuando sea técnicamente viable y compatible con las restricciones del Docker Compose.

Si encuentras errores, corrígelos, registra el commit correspondiente y repite las validaciones afectadas.

No declares que la instalación desde cero fue exitosa si no ejecutaste realmente el procedimiento.

---

## 15. Fase 10 — Publicación del repositorio

El repositorio final debe ser público y accesible sin invitación.

Verifica:

- Existencia del repositorio remoto.
- Configuración del remote.
- Visibilidad pública.
- Rama principal correctamente publicada.
- Historial incremental disponible.
- Coincidencia entre el último commit local y remoto.
- Disponibilidad del README.
- Disponibilidad del backend y frontend.
- Disponibilidad del Docker Compose.
- Disponibilidad de la carpeta `ia/`.
- Ausencia de secretos o información privada.

Antes de publicar, inspecciona si los documentos originales de la prueba contienen información confidencial, restricciones de redistribución o datos que no deban hacerse públicos.

Publica únicamente los archivos necesarios y autorizados para la entrega.

Si no existe un repositorio remoto y las herramientas disponibles permiten crearlo mediante una cuenta autenticada, procede únicamente si existe autorización para crear y publicar dicho repositorio.

Si no puedes autenticarte o publicar, entrega el código local completo y documenta los comandos exactos y las acciones pendientes.

No simules un push exitoso ni inventes una URL de repositorio.

No envíes correos electrónicos en nombre del candidato sin autorización expresa.

---

## 16. Fase 11 — Preparación para la defensa técnica

Crea:

`ia/planes/06-guia-defensa-tecnica.md`

Este documento debe permitir al candidato comprender y explicar la implementación.

Incluye:

- Explicación de la arquitectura.
- Flujo completo de una solicitud.
- Ciclo de vida de la autenticación.
- Generación y validación del JWT.
- Modelo de datos.
- Relaciones entre entidades.
- Reglas de negocio.
- Uso de DTOs.
- Manejo de excepciones.
- Estrategia de validación.
- Comunicación entre frontend y backend.
- Decisiones de seguridad.
- Migraciones y seed.
- Estrategia de pruebas.
- Decisiones arquitectónicas y alternativas.
- Limitaciones de la implementación.
- Posibles mejoras futuras.
- Uso real de inteligencia artificial.

Incluye al menos 20 preguntas potenciales de una entrevista técnica, con respuestas sustentadas en el código realmente implementado.

Referencia las rutas de los archivos, clases, métodos o módulos que el candidato debería estudiar para cada pregunta.

No generes respuestas genéricas que no correspondan al proyecto.

---

## 17. Gestión de riesgos

Mantén un registro de riesgos durante la ejecución.

Considera, como mínimo:

| Riesgo | Estrategia de mitigación |
|---|---|
| Interpretación incorrecta del enunciado | Matriz de trazabilidad |
| Problemas de conexión a PostgreSQL | Validación temprana de infraestructura |
| Incompatibilidad de dependencias | Versiones compatibles y archivos lock |
| Fallas de autenticación | Pruebas de integración tempranas |
| Reglas de negocio incumplidas | Casos positivos y negativos |
| Errores de integración | Validación progresiva de frontend y backend |
| Exposición de secretos | Revisión previa a commits y publicación |
| Tiempo insuficiente | Priorización de requisitos obligatorios |
| Repositorio inaccesible | Verificación temprana del remoto |
| Código difícil de defender | Documentación y decisiones justificadas |
| Trazabilidad incompleta de IA | Registro durante cada fase |

Actualiza los riesgos cuando aparezcan nuevos hallazgos.

---

## 18. Definition of Done

El proyecto solo puede declararse COMPLETADO cuando exista evidencia de que todos los criterios obligatorios se cumplen.

- [ ] Enunciado original analizado completamente.
- [ ] Matriz de requisitos creada.
- [ ] Plan documentado antes del desarrollo.
- [ ] Backend implementado con NestJS.
- [ ] Frontend implementado con Next.js y React.
- [ ] PostgreSQL funcionando.
- [ ] Docker Compose original conservado.
- [ ] Modelo de datos implementado.
- [ ] Migraciones reproducibles.
- [ ] Seed funcional.
- [ ] Autenticación JWT HS256 funcional.
- [ ] Endpoints protegidos según el enunciado.
- [ ] CRUD requerido implementado.
- [ ] Reglas de negocio implementadas.
- [ ] Validaciones backend implementadas.
- [ ] Validaciones frontend implementadas.
- [ ] Manejo de errores visible y consistente.
- [ ] Integración frontend-backend verificada.
- [ ] Backend compilado correctamente.
- [ ] Frontend compilado correctamente.
- [ ] Pruebas críticas ejecutadas y aprobadas.
- [ ] Secretos excluidos del repositorio.
- [ ] README completo.
- [ ] Credenciales locales de prueba documentadas.
- [ ] Carpeta `ia/` completa.
- [ ] Prompts reales registrados.
- [ ] Decisiones de IA documentadas honestamente.
- [ ] Historial de commits incremental.
- [ ] Instalación desde cero verificada.
- [ ] Repositorio remoto público verificado.
- [ ] Cambios finales publicados antes de la fecha límite.
- [ ] Guía de defensa técnica disponible.

No marques como completado un criterio sin evidencia.

Si existen criterios pendientes, utiliza el estado COMPLETADO PARCIALMENTE y explica cuáles son, su impacto y los pasos necesarios para resolverlos.

---

## 19. Protocolo de ejecución y comunicación

Trabaja mediante el siguiente ciclo:

ANALIZAR → PLANIFICAR → IMPLEMENTAR → PROBAR → CORREGIR → DOCUMENTAR → COMMIT → VERIFICAR.

Al finalizar cada fase, presenta un resumen breve que incluya:

- Fase completada.
- Actividades realizadas.
- Archivos principales creados o modificados.
- Pruebas ejecutadas.
- Resultados.
- Commits generados.
- Riesgos o bloqueos.
- Siguiente fase.

No solicites aprobación para cada decisión técnica menor.

Continúa autónomamente mientras las actividades estén dentro del alcance autorizado.

No ocultes errores ni limitaciones.

No declares funcionalidades terminadas únicamente porque el código parece correcto.

Cuando encuentres un error:

1. Identifica la causa raíz.
2. Evalúa las alternativas de solución.
3. Implementa la corrección mínima apropiada.
4. Ejecuta nuevamente las pruebas.
5. Documenta la decisión.
6. Realiza el commit correspondiente.

Evita cambios masivos sin justificación y refactorizaciones innecesarias.

---

## 20. Informe final de entrega

Al terminar, presenta un informe ejecutivo y técnico con:

### Estado general

- Estado del proyecto.
- Porcentaje de cumplimiento calculado a partir de la matriz de requisitos.
- Requisitos obligatorios cumplidos.
- Requisitos pendientes.
- Bloqueos existentes.

### Entregables

- Ruta local del proyecto.
- URL real del repositorio público.
- Rama principal.
- Último commit.
- Ubicación del README.
- Ubicación de la documentación de IA.
- Ubicación de la guía de defensa.

### Calidad

- Cantidad de pruebas ejecutadas.
- Cantidad de pruebas aprobadas.
- Cantidad de pruebas fallidas.
- Cantidad de pruebas no ejecutadas.
- Resultado de compilación.
- Resultado de lint.
- Resultado de la validación desde cero.
- Hallazgos de seguridad relevantes.

### Control de versiones

- Cantidad real de commits.
- Resumen del historial.
- Estado local y remoto.
- Hora del último commit en la zona horaria de El Salvador.

### Información para el candidato

- Credenciales locales de prueba.
- Comandos principales de ejecución.
- Decisiones técnicas que debe comprender.
- Riesgos o limitaciones que debe conocer.
- Acciones pendientes antes de enviar el correo de entrega.

El informe debe estar basado exclusivamente en resultados comprobados.

---

## 21. Orden de inicio

Comienza ahora.

Tu primera actividad debe ser inspeccionar el contenido de:

`<DIRECTORIO_PAQUETE_CANDIDATO>`

Identifica el enunciado completo y todos los recursos proporcionados.

Después, genera la matriz de requisitos, el plan de implementación y el registro inicial de decisiones.

Realiza el primer commit de planificación y continúa progresivamente con las demás fases hasta completar la solución.

No te limites a explicar cómo desarrollarías el proyecto. Utiliza las herramientas disponibles para construirlo, ejecutarlo, probarlo y documentarlo.

El objetivo final es entregar una solución funcional, técnicamente sólida, reproducible, honesta y defendible.
