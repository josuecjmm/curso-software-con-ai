# Mis Tareas

## Stack
Backend Express + SQLite (`node:sqlite`) · Frontend React + Vite
Pruebas con Playwright · Todo en TypeScript, con Node 24
Monorepo (npm workspaces): `backend/` · `frontend/` · `tests/`

## Comandos
npm run db:reset · npm run typecheck · npm test
npm run dev:backend · npm run dev:frontend (cada uno en su terminal)
npm run test:api -w tests · npm run test:web -w tests

## Reglas
- Nada de nombres de una letra ni abreviaturas: `tarea`, `evento`, `fallo`, `fila`. En SQL, la tabla completa y sin alias (`tareas.titulo`, no `t.titulo`)
- Tipos en types/, valores fijos en constants/: nunca un `404` ni un mensaje suelto
- Textos para la persona, en español
- Cada cambio de la API, con su prueba
- Un solo contrato: los tipos de la API (`backend/types/api.types.ts`) y las reglas (`backend/constants/`) se importan como `mis-tareas-backend/...`; no se copian
- Un JSDoc corto en cada función y componente
- Imports relativos con `.ts` / `.tsx`. Node corre TypeScript sin compilar: nada de `enum`
- Antes de terminar: `npm run typecheck` y `npm test`

### Backend
- `routes/` → `controllers/` → `models/`. El controlador lee, valida, llama al modelo y responde. SQL solo en `models/`
- SQL siempre con `?`; nunca valores pegados en el texto
- Varias escrituras juntas, dentro de `enTransaccion` (todo o nada)
- Validar en `lib/validation/` con `parse…Input` → `{ valido, datos }` o `{ valido, error }`. El email repetido y los ids que no existen los detecta la base de datos (UNIQUE, FOREIGN KEY)
- Fallas esperadas: el modelo devuelve `{ tipo: "no-existe" }` y el controlador elige el código. Las inesperadas se lanzan y el middleware responde 500
- Responder con `HTTP_STATUS` y `{ error: ERROR_MESSAGES.… }`. PUT reemplaza el recurso completo
- Cambiar una tabla = migración nueva numerada, con `-- up` y `-- down`. Nunca editar una vieja

### Frontend
- Solo `api/client.ts` usa `fetch`; un archivo por recurso en `api/`
- Estado y carga en `hooks/`, lógica pura en `lib/` (sin React ni fetch), textos en `constants/textos.ts`, props en `types/components.types.ts`
- Un componente por archivo, con export con nombre
- Lo que se puede calcular (conteos, filtros, progreso) se deriva en el render; no va en un estado
- Accesible: etiqueta en cada campo, todo con teclado, foco visible y que no se pierda, avisos con `role="status"`, contraste AA

### Pruebas
- API en `tests/api.spec.ts` (código de estado y JSON); pantalla en `tests/frontend.spec.ts`
- Comparar con `HTTP_STATUS` y `ERROR_MESSAGES` del backend, no con números ni textos copiados
- En la pantalla, buscar por rol y nombre accesible (`getByRole`, `getByLabel`). La prueba de axe tiene que pasar
- Todas comparten `test.db`: datos únicos (`emailUnico`, `tituloUnico`), borrar lo que se crea, y los ids de ejemplo en `tests/constantes.ts`
