# Task: add API test coverage for `GET /api/tareas` without `usuarioId` (all users' tasks)

## What changed in the backend

- Calling `GET /api/tareas` with no `usuarioId` now returns 200 with every task from every user. It's an array of `Tarea` objects (`id`, `usuarioId`, `titulo`, `hecha`, `prioridad`, `creadaEn`, `etiquetas[]`), ordered by `id` descending (newest first).
- `GET /api/tareas?usuarioId=N` still returns only that user's tasks. This hasn't changed.
- If `usuarioId` is present but invalid (`abc`, `0`, `-1`, `1.5`, empty string), the endpoint returns 400 with `{ error: ERROR_MESSAGES.USUARIO_ID_INVALIDO }`. This constant replaces the old `FALTA_USUARIO_ID`.
- Relevant code: `backend/controllers/tareas.controller.ts` (`getTareas`) and `backend/models/tareas.model.ts` (`listarTodasLasTareas`).

## Where to write the tests

- Add them to `tests/api.spec.ts`, inside the existing `test.describe("API de Mis Tareas")` block, next to the current `GET /api/tareas` test.
- Follow the file's existing style:
  - Spanish test names.
  - `request` fixture.
  - `HTTP_STATUS` and `ERROR_MESSAGES` imported from `mis-tareas-backend/constants/http.ts`.
  - `Tarea` and `ErrorRespuesta` types.
  - `USUARIOS_DE_EJEMPLO`, `ETIQUETAS_DE_EJEMPLO` and `ID_INEXISTENTE` from `./constantes.ts`.
- Don't hardcode IDs or totals. The suite runs serially on one shared `test.db` (reset when the server starts), and other tests create and delete tasks, so the total count changes depending on test order.

## Cases to cover

1. **All tasks:** `GET /api/tareas` with no params returns 200 and an array. It contains tasks from both Ana (`USUARIOS_DE_EJEMPLO.ana`) and Luis (`USUARIOS_DE_EJEMPLO.luis`).
2. **Equals the union of per-user calls:** the set of IDs from the no-param call equals the IDs from `?usuarioId=ana` plus the IDs from `?usuarioId=luis`, with no duplicates.
3. **Order:** IDs are strictly descending.
4. **Shape:** every item has the correct field types (`hecha` is a boolean, `etiquetas` is an array). Labels are included. For example, Luis's "Pagar el internet" has the labels `casa` and `urgente`.
5. **New tasks show up:** create a task with `POST`, check it's the first item of `GET /api/tareas`, then delete it. Clean up even if an assertion fails, using `try/finally`.
6. **Invalid `usuarioId` returns 400:** use a data-driven loop over `abc`, `0`, `-1`, `1.5` and `""`, like the existing validation table in `tests/api.spec.ts`. Each should return 400 with `ERROR_MESSAGES.USUARIO_ID_INVALIDO`.
7. **User with no tasks:** `?usuarioId=ID_INEXISTENTE` returns 200 with `[]`, confirming current behavior.

## Done when

- `npm run test:api` (from the repo root: `npm test -w tests -- --project=api`) passes.
- `npm run typecheck` passes.
- No existing tests are changed, except any that referenced `FALTA_USUARIO_ID` (there currently are none).
- Report which cases were added and the test output.
