# Roadmap: Construir un proyecto de software con AI

> Curso introductorio de **4 clases**. La idea no es profundizar, sino que cada persona entienda **todas las piezas** de un proyecto real y vea cómo la AI ayuda en cada una.

## Proyecto guía

Todo el curso gira alrededor de **un solo proyecto** que se construye con AI de principio a fin:

**"Mis Tareas"**: una app web donde un usuario se registra, crea tareas y las marca como hechas.

Es simple a propósito: tiene frontend, backend, base de datos, login y deploy. Es todo lo que necesita un proyecto real.

## Resumen

| Clase | Tema | Al terminar, la persona... |
|-------|------|----------------------------|
| 1 | Introducción: el mapa completo | Entiende las piezas de una app y qué son Claude, un agente y un harness |
| 2 | Frontend y Backend con AI | Tiene "Mis Tareas" funcionando en su computadora |
| 3 | GitHub y el agente a fondo | Tiene su código en GitHub y un agente configurado para su proyecto |
| 4 | Flujo de trabajo y Deploy | Tiene "Mis Tareas" publicada en internet y un método para seguir construyendo |

---

## Clase 1: Introducción, el mapa completo

**Objetivo:** que todos tengan el panorama. Casi nada de código: conceptos, ejemplos y una demo que muestre lo que se puede lograr.

### 1.1 ¿Qué significa construir software con AI?
- Antes: la persona escribe cada línea de código.
- Ahora: la persona **define, dirige y revisa**. La AI escribe gran parte del código.
- La AI no reemplaza entender: si no sabes qué pedir ni cómo revisar, el resultado es malo.

### 1.2 Cómo funciona una app
- Cliente (navegador o app) ↔ servidor ↔ base de datos.
- **Frontend:** lo que el usuario ve. **Backend:** la lógica y los datos.
- HTTP y APIs: el "contrato" entre frontend y backend. JSON.
- Local (tu computadora) vs. producción (la nube).
- **Ejemplo:** abrir las DevTools del navegador en una página real y ver los requests.

### 1.3 Cómo funciona Claude (y los LLM en general)
- Un LLM predice el siguiente texto. Fue entrenado con muchísimo texto y código.
- Tokens y ventana de contexto: lo que el modelo no "ve", no lo sabe.
- No tiene memoria entre conversaciones (salvo que se la demos).
- Limitaciones: alucinaciones, fecha de corte, errores dichos con confianza.
- **Ejemplo:** el mismo pedido con un prompt vago y con un prompt bien escrito.

### 1.4 Chat vs. Agente vs. Harness
- **Chat:** tú preguntas, el modelo responde texto.
- **Agente:** el modelo **usa herramientas** (lee archivos, edita código, corre comandos) en un ciclo: `pensar → actuar → ver resultado → repetir`.
- **Harness:** el programa que envuelve al modelo y le da herramientas y permisos. El modelo es el cerebro; el harness es el cuerpo.
  - Ejemplos: Claude Code, Cursor, GitHub Copilot, OpenAI Codex, Gemini CLI.

### 1.5 Demo en vivo
- Con Claude Code, crear una versión mínima de "Mis Tareas" en pocos minutos, de cero.
- Señalar en cada paso qué pieza del mapa está tocando el agente.

### Tarea para la Clase 2
Crear cuentas e instalar: GitHub, Node.js, VS Code o Cursor, Claude Code (u otro agente), Supabase.

---

## Clase 2: Frontend y Backend con AI

**Objetivo:** construir "Mis Tareas" en la computadora de cada persona, entendiendo qué pide y qué recibe.

### 2.1 Bases de Frontend
- HTML (estructura), CSS (estilo), JavaScript (comportamiento).
- React: componentes y estado. Vite para crear el proyecto.
- Estilos: Tailwind o una librería de componentes.
- **Demo con AI:**
  1. "Crea una app React con Vite que muestre una lista de tareas y un botón para agregar."
  2. Pedir cambios de diseño con una captura de pantalla o un boceto.

### 2.2 Bases de Backend
- Servidor y endpoints (`GET /tareas`, `POST /tareas`, `DELETE /tareas/:id`).
- Base de datos: SQL (Postgres) vs. NoSQL (MongoDB). Tablas, filas, relaciones.
- Autenticación: registro, login, tokens.
- Variables de entorno y secretos (`.env`). **Nunca** subir claves a GitHub.
- Backend "como servicio": Supabase (base de datos + login listos).
- **Demo con AI:**
  1. "Crea la tabla de tareas en Supabase y conecta mi app."
  2. "Agrega login con email."

### Ejercicio
Cada persona tiene "Mis Tareas" con login y datos guardados, corriendo en local, y le pide a la AI un cambio propio (visual o funcional).

---

## Clase 3: GitHub y el agente a fondo

**Objetivo:** guardar y compartir el código, y enseñarle al agente las reglas del proyecto.

### 3.1 Git y GitHub
- Git: historial del proyecto. `commit`, `log`.
- Ramas (`branch`): trabajar sin romper lo principal.
- GitHub: el repo en la nube. `push`, `pull`, `clone`.
- Pull Requests: proponer un cambio y revisarlo antes de unirlo.
- Issues y GitHub Actions (por encima).
- **Demo con AI:** "Crea una rama, haz commit de este cambio y abre un PR con una buena descripción." Luego pedirle a la AI que revise el PR.

### 3.2 Configurar el agente para tu proyecto
- **`CLAUDE.md`** (o `AGENTS.md`, reglas de Cursor): instrucciones permanentes. Stack, comandos, convenciones.
- **Skills:** instrucciones para tareas específicas que el agente carga cuando las necesita.
- **Slash commands:** atajos para flujos repetidos (`/review`, `/deploy`).
- **Subagentes:** agentes especializados a los que el agente principal delega trabajo.
- **Hooks:** acciones automáticas antes o después de algo (ej.: formatear después de cada edición).
- **MCP:** conectar el agente a otros sistemas (GitHub, Supabase, Figma, Slack).
- Permisos: qué puede hacer el agente sin preguntar.
- **Demo con AI:** "Crea un CLAUDE.md para este proyecto." Luego crear un skill simple (ej.: "cada formulario debe validar los datos").

### Ejercicio
Subir "Mis Tareas" a GitHub, abrir el primer PR, y escribir el `CLAUDE.md` y un skill propio.

---

## Clase 4: Flujo de trabajo y Deploy

**Objetivo:** un método repetible para construir, y publicar la app en internet.

### 4.1 El flujo de trabajo con AI
1. **Definir:** qué se quiere y cómo se sabe que está listo.
2. **Planear:** pedir un plan antes de escribir código. Revisarlo.
3. **Construir:** pasos pequeños. Un cambio a la vez.
4. **Probar:** tests automáticos y prueba a mano. La AI también escribe tests.
5. **Revisar:** leer el código. Pedir una revisión a otra AI o a otra persona.
6. **Guardar:** commit + PR.

- **Demo con AI:** agregar "fecha límite" a las tareas siguiendo los 6 pasos.

### 4.2 Buenas prácticas y riesgos
- No aceptar código que no entiendes.
- Secretos fuera del código.
- Cuidado con comandos destructivos (borrar archivos o bases de datos).
- Si el agente se pierde, empezar una conversación nueva con mejor contexto.

### 4.3 Deploy
- Frontend en Vercel o Netlify, conectado a GitHub (deploy automático en cada push).
- Backend y base de datos en Supabase.
- Variables de entorno en producción.
- **Demo con AI:** "Ayúdame a publicar este proyecto en Vercel." Abrir la URL pública.

### 4.4 Cierre
- Cada persona comparte la URL de su "Mis Tareas".
- Proyecto propio para después del curso: una idea pequeña, construida con este mismo flujo.
- Recursos para seguir aprendiendo.

---

## Herramientas que se necesitan

| Herramienta | Para qué |
|-------------|----------|
| Cuenta de GitHub | Repositorios y PRs |
| Node.js | Correr el proyecto |
| Editor (VS Code o Cursor) | Ver y editar código |
| Claude Code (u otro agente) | Construir con AI |
| Cuenta de Supabase | Base de datos y login |
| Cuenta de Vercel | Publicar la app |

## Siguiente paso

Convertir este roadmap en una presentación HTML: una por clase.
