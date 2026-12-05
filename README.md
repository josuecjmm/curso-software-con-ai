# Curso: Software con AI

Material del curso, una carpeta por clase. Cada clase tiene su presentación, sus imágenes y sus demos.

```
curso-software-con-ai/
├── ROADMAP.md               Plan completo del curso (4 clases)
├── clase-1/
│   ├── presentacion.html
│   ├── roadmap-imagen.html  Fuente de roadmap.png
│   ├── roadmap.png          Slide 2 de la presentación
│   ├── img/
│   ├── demo-clase-1/        Masa Madre: investigación y guías
│   └── demo-clase-1-2/      Lucky Lantern: direcciones de entrega
└── clase-2/
    ├── presentacion.html
    ├── img/
    └── demo-clase-2/        Mis Tareas: base de datos + backend + frontend
└── clase-3/
    └── presentacion.html
```

Las presentaciones son un solo archivo HTML. Para verlas, abre `presentacion.html` en el navegador. Las imágenes se cargan desde la carpeta `img/` de esa clase.

---

## Clase 1 · Introducción

### Presentación (`clase-1/presentacion.html`)

- **Construir software antes y ahora.**
- **Cómo funciona una app:** tres piezas (frontend, backend, base de datos). Una app es como un restaurante.
- **Frontend:** HTML, CSS y JavaScript, y los frameworks (React, Vue, Angular, Svelte).
- **Qué es una API**, y la diferencia entre local y producción.
- **Cómo funciona la AI:** un modelo estadístico, tokens, ventana de contexto, limitaciones.
- **Usar bien la AI:** el prompt importa, chat vs. agente, "copiar > inventar", cerebro + cuerpo.
- **Las herramientas:** Claude, ChatGPT, Gemini, Copilot, Cursor, VS Code, GitHub, Vercel, Supabase.
- **Demo en vivo y tarea:** construir el frontend de Mis Tareas.

### Demo 1: Masa Madre (`clase-1/demo-clase-1/`)

Investigación sobre la masa madre, escrita como documentación. Muestra cómo la documentación se vuelve la **especificación** de una app (calculadora de alimentación + proyección del pico).

- `docs/`: 7 documentos (cómo funciona, cantidades, proyección, guías, problemas comunes, modelo de cálculo) y las fuentes.
- `index.html`: la app "Mi Masa Madre". Se abre directo en el navegador.

### Demo 2: Lucky Lantern (`clase-1/demo-clase-1-2/`)

Prueba de concepto para **guardar direcciones de entrega** en una app de comida china, basada en Uber Eats y Glovo. React + Vite + TypeScript. Corre solo en el navegador, sin backend; los datos se guardan en `localStorage`.

- `docs/`: investigación de Uber Eats y Glovo, comparación y cómo construirlo.

```bash
cd clase-1/demo-clase-1-2
npm install
npm run dev          # http://localhost:5173
```

El README de la demo tiene un guion de 5 minutos para presentarla.

---

## Clase 2 · Base de datos, Backend y Frontend

### Presentación (`clase-2/presentacion.html`)

Construye Mis Tareas de abajo hacia arriba:

- **Base de datos:** tablas, columnas con reglas, uno a muchos (usuario → tareas), muchos a muchos (tareas ⇄ etiquetas), SQL en 4 verbos, JOIN, migraciones (nunca editar una vieja), borrado en cascada. Incluye ejercicios para hacer con las manos.
- **Backend:** qué pasa al tocar "Agregar", un trabajo por archivo, los endpoints, códigos de estado, probar la API a mano y con Playwright.
- **Frontend:** componentes, reactividad (estado → pantalla), valores derivados, accesibilidad.

### Demo: Mis Tareas (`clase-2/demo-clase-2/`)

Un monorepo (npm workspaces) con tres proyectos en TypeScript. Necesita **Node 24**.

| Carpeta | Qué es |
|---|---|
| `backend/` | API con Express + SQLite (`node:sqlite`, no hay que instalar nada) |
| `frontend/` | React + Vite |
| `tests/` | Playwright: pruebas de la API y de la pantalla |

Los tipos de la API (`backend/types/api.types.ts`) son el contrato que usan el frontend y las pruebas.

```bash
cd clase-2/demo-clase-2
npm install
npx playwright install chromium   # solo la primera vez
npm run db:reset                  # crea la base de datos con datos de ejemplo
npm test                          # todas las pruebas

# Dos terminales:
npm run dev:backend               # http://localhost:3001/api/salud
npm run dev:frontend              # http://localhost:5173
```

El README de la demo explica las tablas, las migraciones, los endpoints y los comandos de la base de datos.

---

## Clase 3 · GitHub y el agente a fondo

### Presentación (`clase-3/presentacion.html`)

- **Git y GitHub:** commits, el viaje de un cambio (`add` → `commit` → `push`), ramas, publicar un repo con `gh`, Pull Requests.
- **Worktrees:** varias ramas abiertas a la vez, cada una en su carpeta, y un color de VS Code por worktree.
- **El agente a fondo:** `CLAUDE.md`, qué es un skill, ejemplos (skills de backend, frontend y pruebas para Mis Tareas, `/pr-feedback`, `/code-review-page`) y las otras piezas (slash commands, subagentes, hooks, MCP, permisos, memoria).
- **Bonus opcional:** SSH para usar la terminal de otra computadora, y Herdr para ver los agentes de varias máquinas en una ventana.
