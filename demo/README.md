# Demo · Mis Tareas

Un **monorepo** con tres proyectos Node.js independientes, **todos en TypeScript**, cada uno con su propio `package.json` y `tsconfig.json`:

```
demo/
├── package.json        une los 3 proyectos (npm workspaces)
├── backend/            API con Express
│   ├── server.ts       arranca el servidor
│   ├── app.ts          monta las rutas
│   ├── routes/         URL → controlador
│   ├── controllers/    lee la petición, valida, llama al modelo y responde
│   ├── models/         el único lugar con SQL: filas → objetos de la API
│   ├── middlewares/    registro de peticiones y manejo de errores
│   ├── lib/            validación y transacciones
│   ├── types/          todos los tipos (api.types.ts es el contrato con el frontend)
│   ├── constants/      códigos HTTP, mensajes de error, reglas de las tareas, regex
│   └── database/       SQLite: migraciones, datos de ejemplo, scripts
├── frontend/           React + Vite
│   └── src/
│       ├── api/        llamadas al backend (client.ts + una por recurso)
│       ├── hooks/      estado y carga de datos (useTareas, useCarga…)
│       ├── components/ ui/, layout/, tareas/, base-de-datos/
│       ├── lib/        lógica pura (contar, filtrar, progreso)
│       ├── types/      todos los tipos (los de la API vienen del backend)
│       ├── constants/  textos, filtros, prioridades
│       └── styles/
└── tests/              Playwright: pruebas de la API y de la pantalla
```

```
 Navegador (React)  ──HTTP/JSON──▶  API (Express)  ──SQL──▶  Base de datos (SQLite)
   frontend/                          backend/                 backend/database/
```

- La base de datos vive **dentro** del backend porque solo el backend la toca.
- **TypeScript sin compilar:** Node 24 ejecuta los `.ts` del backend directamente; Vite y Playwright también entienden TypeScript. `tsc` solo revisa los tipos (`npm run typecheck`).
- **Un solo contrato:** los tipos de la API (`backend/types/api.types.ts`) y las reglas compartidas (`backend/constants/tareas.ts`) se importan desde el frontend y las pruebas como `mis-tareas-backend/...`. Si cambias la API, TypeScript marca cada lugar que se rompe.

## Convenciones

- Nada de nombres de una letra: `tarea`, `evento`, `fallo`, `peticion`, `respuesta`.
- Todos los tipos en `types/`, los valores fijos en `constants/` (nunca un `404` o un mensaje suelto).
- Un comentario JSDoc corto en cada función y componente.
- Imports relativos terminan en `.ts` / `.tsx`.
- Un componente por archivo, con export con nombre.
- Los mensajes que ve la persona, en español.

## Empezar (desde la raíz)

```bash
npm install                                 # instala los 3 proyectos de una vez
npx playwright install chromium             # solo la primera vez
npm run db:reset                            # crea la base de datos: migraciones + datos de ejemplo
npm run typecheck                           # revisa los tipos de los 3 proyectos
npm test                                    # todas las pruebas
```

## Arrancar la app: dos terminales

El backend y el frontend son dos programas distintos, así que cada uno corre en su propia terminal.
Así ves los mensajes de cada uno por separado, y si uno falla el otro sigue funcionando.

```bash
# Terminal 1 · backend → http://localhost:3001/api/salud
cd backend
npm run dev

# Terminal 2 · frontend → http://localhost:5173
cd frontend
npm run dev
```

Desde la raíz también funcionan `npm run dev:backend` y `npm run dev:frontend`.
El frontend necesita el backend: sin él, la app muestra "No se pudo conectar con la API".

También puedes entrar a cada carpeta y usar sus propios scripts, o correrlos desde la raíz con `-w`:
`npm run db:explorar -w backend`.

## backend/

```bash
cd backend
npm run dev           # API con recarga automática (node --watch server.ts)
npm run typecheck     # revisa los tipos
npm run db:status     # ✅ aplicadas / ⏳ pendientes
npm run db:migrate    # aplica las pendientes
npm run db:rollback   # deshace la última
npm run db:reset      # borra todo y vuelve a crear
npm run db:explorar   # imprime tablas, JOINs, GROUP BY y las restricciones en acción
npm run db:sql -- "SELECT * FROM tareas WHERE hecha = 0"
```

### La base de datos (`backend/database/`)

Todo vive en un solo archivo: `backend/database/mis-tareas.db`. No hay que instalar nada: usamos `node:sqlite`, que viene con Node.js.

| Tabla | Qué guarda | Relación |
|---|---|---|
| `usuarios` | Personas | — |
| `tareas` | Tareas | **uno a muchos**: `tareas.usuario_id → usuarios.id` |
| `etiquetas` | casa, trabajo, … | — |
| `tarea_etiquetas` | Qué etiqueta tiene cada tarea | **muchos a muchos** (tabla intermedia) |
| `migraciones` | Qué migraciones ya corrieron | — |

**Migraciones** (`backend/database/migrations/`): cada archivo es un cambio, con `-- up` (aplicar) y `-- down` (deshacer). Corren en orden y una sola vez. Más consultas de ejemplo en `backend/database/consultas.sql`.

### La API

`backend/app.ts` monta la API: `routes/` → `controllers/` → `models/`. `backend/peticiones.http` tiene ejemplos listos (extensión REST Client de VS Code).

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/salud` | 200 |
| GET | `/api/usuarios` · `/api/etiquetas` | 200 |
| POST | `/api/usuarios` (`nombre`, `apellido` opcional, `email` único) | 201 · 400 · 409 |
| GET | `/api/tareas` | 200 |
| GET | `/api/tareas?usuarioId=1` | 200 |
| GET | `/api/tareas/:id` | 200 · 404 |
| POST | `/api/tareas` | 201 · 400 · 409 (ya hay una pendiente con ese título) |
| PUT | `/api/tareas/:id` (la tarea completa) | 200 · 400 · 404 |
| DELETE | `/api/tareas/:id` | 204 · 404 |

## frontend/

```bash
cd frontend
npm run dev           # necesita el backend corriendo (Vite le pasa /api al puerto 3001)
npm run build         # revisa los tipos y genera dist/
npm run typecheck
```

Arriba de todo está el formulario **"Nuevo usuario"**: al crear uno, aparece en el selector, queda elegido y su fila se ilumina en la tabla `usuarios`.

Reactividad: contador de caracteres, contadores, barra de progreso, filtros, título de la pestaña y el panel **"La base de datos en vivo"**, que ilumina la fila que cambió.

Accesibilidad: etiquetas en todos los campos, navegación con teclado, foco visible, enlace "saltar a la lista", avisos para lectores de pantalla (`role="status"`), contraste AA y respeto a "reducir movimiento".

## tests/

Las pruebas levantan su propio backend y frontend en otros puertos, con `backend/database/test.db`, así que no tocan tus datos.

```bash
cd tests
npm test              # todo (API + frontend)
npm run test:api      # solo API (sin navegador)
npm run test:web      # solo frontend (navegador invisible)
npm run test:show     # frontend con el navegador visible y en cámara lenta 👀
npm run test:ui       # modo interactivo de Playwright
npm run test:report   # reporte HTML de la última corrida
```
