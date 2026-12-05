---
name: backend
description: Cómo está hecha la API de Mis Tareas (Express + SQLite en demo/backend) y los pasos para cambiarla. Úsalo al agregar o cambiar un endpoint, una validación, un modelo, una tabla o una migración, o al revisar código del backend.
---

# Backend de Mis Tareas

API en Express 5 con SQLite (`node:sqlite`, viene con Node 24). TypeScript sin compilar: Node corre los `.ts` directo y `tsc` solo revisa tipos.

## El camino de una petición

```
app.ts → routes/ → controllers/ → lib/validation/ → models/ → SQLite
                         ↓
               middlewares/errores (404 de ruta, JSON inválido, 500)
```

| Carpeta | Qué hace | Qué NO hace |
|---|---|---|
| `routes/` | URL + método → controlador. Un `Router()` por recurso, export default | Lógica |
| `controllers/` | Lee la petición, valida, llama al modelo, elige el código y responde | SQL |
| `lib/validation/` | Convierte `unknown` en datos limpios o un mensaje de error | Ir a la base de datos |
| `models/` | El único lugar con SQL. Fila de SQLite → objeto de la API | Conocer HTTP |
| `types/` | Todos los tipos. `api.types.ts` es el contrato con el frontend y las pruebas | |
| `constants/` | `HTTP_STATUS`, `ERROR_MESSAGES`, reglas (`TITULO_MAXIMO`…), regex | |
| `database/` | Conexión, migraciones, seed, scripts | |

`crearApp(db)` recibe la base de datos (así las pruebas usan otra) y la guarda en `app.locals.db`. Los controladores la leen con `peticion.app.locals.db`; su tipo viene de `types/express.types.ts`.

## Receta: agregar un endpoint

Ejemplo: `GET /api/tareas/:id/comentarios` (la tabla `comentarios` ya existe y aún no tiene API).

1. **Tipos** (`types/`)
   - Lo que responde o recibe la API va en `api.types.ts` (camelCase): `Comentario`, `NuevoComentarioInput`.
   - La fila de SQLite va en `db.types.ts` (snake_case, tal como sale): `ComentarioFila`.
   - Resultados del modelo y params de la ruta, en `<recurso>.types.ts`.
2. **Constantes**: mensajes nuevos en `ERROR_MESSAGES` (en español, interpolando la regla: `` `El texto no puede pasar de ${TEXTO_MAXIMO} caracteres` ``). Los límites, en `constants/<recurso>.ts`.
3. **Validación** (si recibe cuerpo): `lib/validation/<recurso>.validation.ts` con `parse<Algo>Input(cuerpo: unknown): ResultadoValidacion<...>`.
4. **Modelo**: `models/<recurso>.model.ts`.
5. **Controlador**: `controllers/<recurso>.controller.ts`, nombrado por el verbo HTTP (`getComentarios`, `postComentario`).
6. **Ruta**: en `routes/` y, si es un recurso nuevo, montarla en `app.ts` **antes** de `rutaNoEncontrada`.
7. **Documentar**: la tabla de comentarios arriba de `app.ts`, la tabla "La API" de `demo/README.md` y un ejemplo en `backend/peticiones.http`.
8. **Pruebas** en `tests/api.spec.ts`: el caso feliz, cada 400, el 404 y lo que no debe guardarse.
9. `npm run typecheck` y `npm test` desde `demo/`.

## Controladores

Tipados con los genéricos de Express: `RequestHandler<Params, CuerpoRespuesta, CuerpoPeticion, Query>`. Si no hay params, `SinParametros`.

Patrón: salir temprano en cada error, con `status(...).json(...)` y `return`.

```ts
/** `GET /api/tareas/:id`: responde una tarea. 404 si no existe. */
export const getTarea: RequestHandler<ParametrosId, Tarea | ErrorRespuesta> = (peticion, respuesta) => {
  const id = parseId(peticion.params.id);
  const tarea = id ? buscarTarea(peticion.app.locals.db, id) : undefined;
  if (!tarea) {
    respuesta.status(HTTP_STATUS.NOT_FOUND).json({ error: ERROR_MESSAGES.TAREA_NO_EXISTE });
    return;
  }
  respuesta.status(HTTP_STATUS.OK).json(tarea);
};
```

- Los ids de la URL o del query se leen con `parseId` (entero positivo, `ID_PATTERN`).
- El JSDoc dice el método, la ruta y los códigos que puede responder.

## Códigos de estado

| Código | Cuándo |
|---|---|
| 200 | GET y PUT que salen bien |
| 201 | POST que crea; responde el recurso creado |
| 204 | DELETE que sale bien; sin cuerpo (`.end()`) |
| 400 | Datos inválidos, JSON roto, `usuarioId` del query inválido, o un id del cuerpo que no existe (usuario, etiqueta) |
| 404 | El recurso de la URL no existe, **o el id de la URL no es válido** (`/api/tareas/abc` → 404) |
| 409 | Conflicto con un valor único (email repetido) |
| 500 | Lo inesperado. Lo responde `manejarErrores`: el detalle va a la terminal, al cliente solo `ERROR_MESSAGES.INTERNO` |

Todo error responde `{ error: string }` (`ErrorRespuesta`), con un mensaje de `ERROR_MESSAGES`.

## Validación

- Se recibe `unknown`. Primero `esObjeto(cuerpo)`, después campo por campo, cada uno con su función `validar<Campo>`.
- Devuelve `{ valido: true, datos }` o `{ valido: false, error }` (`ResultadoValidacion<Datos>`). Si un campo falla, se devuelve ese resultado tal cual.
- Limpia los datos: `trim()`, email en minúsculas, apellido vacío → `null`, valores por defecto (`cuerpo.prioridad ?? PRIORIDAD_POR_DEFECTO`).
- POST: los opcionales toman su valor por defecto. **PUT reemplaza el recurso completo**: todos los campos son obligatorios.
- No revisa lo que sabe la base de datos (si el email se repite, si una etiqueta existe). Eso lo detectan UNIQUE y FOREIGN KEY, y el modelo lo traduce. Excepción: `existeUsuario` antes de crear una tarea, para responder `USUARIO_NO_EXISTE`.
- Los límites salen de `constants/` y coinciden con el `CHECK` de la tabla (`TITULO_MAXIMO = 120` ↔ `BETWEEN 1 AND 120`).

## Modelos y SQL

- `node:sqlite` es **síncrono**: los modelos no usan `async`/`await`.
- Siempre parámetros `?`. Nunca valores dentro del texto del SQL.
- Nombres de tabla completos, sin alias: `tareas.titulo`, `etiquetas.id`.
- Las columnas que se responden van en una constante (`SELECT_TAREAS`, `SELECT_USUARIOS`), para no repetirlas.
- La fila se convierte en el objeto de la API con una función `a<Recurso>(fila)`: snake_case → camelCase, `hecha` 0/1 → boolean, JSON → lista.
- Muchos a muchos en una consulta: `LEFT JOIN` + `json_group_array(json_object(...)) FILTER (WHERE etiquetas.id IS NOT NULL)` + `GROUP BY tareas.id`, y `JSON.parse` en la conversión.
- Varias escrituras juntas → `enTransaccion(db, () => { ... })` (todo o nada).
- Después de un INSERT, vuelve a leer el registro con su `SELECT` y lo devuelve. Si no aparece, `throw new Error(...)`.

**Fallas esperadas vs. inesperadas:**

```ts
export type ResultadoActualizarTarea =
  | { tipo: "actualizada"; tarea: Tarea }
  | { tipo: "no-existe" }
  | { tipo: "etiqueta-no-existe" };
```

- Lo esperado (no existe, repetido, llave foránea) se devuelve como `{ tipo: "..." }` y el controlador elige el código.
- Se detecta con el mensaje de SQLite y las constantes de `constants/db.ts` (`ERROR_LLAVE_FORANEA`, `ERROR_UNICO`).
- Cualquier otro error se vuelve a lanzar (`throw error`) y termina en un 500.
- UPDATE/DELETE: `changes === 0` significa que no existía.

## Base de datos y migraciones

- Un solo archivo: `database/mis-tareas.db` (desarrollo) o `database/test.db` (pruebas, por `DB_FILE`). Están en `.gitignore`.
- `abrirDb()` activa `PRAGMA foreign_keys = ON` (SQLite no lo hace sola). Abre siempre con `abrirDb()`.
- El servidor aplica las migraciones pendientes al arrancar.

Tablas: `usuarios`, `tareas` (uno a muchos con `usuarios`), `etiquetas` y `tarea_etiquetas` (muchos a muchos), `comentarios` (uno a muchos con `tareas`, sin API todavía), `migraciones`.

**Receta: cambiar la estructura**

1. Archivo nuevo en `database/migrations/` con el número siguiente: `007_<verbo>_<que>.sql`. **Nunca editar uno que ya existe** (ya corrió en otras computadoras).
2. Arriba, un comentario con el porqué. Después `-- up` y `-- down`. El `down` deshace en orden inverso (primero el índice, después la tabla).
3. Reglas de las columnas:
   - Columna nueva opcional: NULLABLE (sin `NOT NULL`), así las filas viejas quedan en `NULL`.
   - `NOT NULL` en una tabla con datos necesita `DEFAULT`.
   - Reglas en la tabla: `CHECK` (largos, valores permitidos), `UNIQUE`, `REFERENCES ... ON DELETE CASCADE`.
   - Índice para cada llave foránea que se busca (`idx_<tabla>_<columna>`).
   - Booleanos como `INTEGER` con `CHECK (columna IN (0, 1))`.
4. Actualizar lo que depende de la tabla:
   - `types/db.types.ts` y `types/api.types.ts`
   - el `SELECT_*` y la conversión del modelo
   - `database/seed.ts`: los datos y el `DELETE FROM` del inicio, en orden de hijos a padres
   - `TABLAS_VISIBLES` en `constants/db.ts`, si se debe ver en el panel
5. Probar: `npm run db:migrate`, `npm run db:status`, `npm run db:rollback` (prueba el `down`), de nuevo `db:migrate`. Al final, `npm run db:reset` desde `demo/`.

Datos de ejemplo (`seed.ts`, los ids siempre quedan iguales):
- Usuarios: Ana (1) y Luis (2).
- Etiquetas: casa (1), trabajo (2), estudio (3), urgente (4).
- 5 tareas: 1-3 de Ana, 4-5 de Luis.

Las pruebas dependen de estos datos. Si los cambias, revisa `tests/constantes.ts`.

## El contrato con el frontend y las pruebas

- `package.json` exporta solo `./types/*` y `./constants/*`. El frontend y las pruebas importan `mis-tareas-backend/types/api.types.ts` y `mis-tareas-backend/constants/...`.
- Por eso, lo que compartan (tipos de la API, límites, prioridades, regex del email) va en esas carpetas, nunca copiado.
- Si cambias un tipo de `api.types.ts`, `npm run typecheck` marca cada lugar que se rompe en los tres proyectos.

## Scripts (desde `demo/backend/`)

```
npm run dev            API con recarga (http://localhost:3001/api/salud)
npm run db:status      ✅ aplicadas / ⏳ pendientes
npm run db:migrate     aplica las pendientes
npm run db:rollback    deshace la última
npm run db:reset       borra todo, migra y siembra
npm run db:explorar    tablas, JOINs y restricciones en acción
npm run db:sql -- "SELECT * FROM tareas WHERE hecha = 0"
```

Variables de entorno: `API_PORT` (3001), `DB_FILE`, `DB_RESET=1` (reinicia al arrancar), `LOG=0` (sin registro de peticiones). Las pruebas usan las cuatro.

## Antes de terminar

- [ ] Nada de SQL fuera de `models/`, nada de HTTP dentro de `models/`
- [ ] Sin números ni mensajes sueltos: `HTTP_STATUS`, `ERROR_MESSAGES`, constantes
- [ ] Tipos en `types/`, JSDoc corto en cada función, imports con `.ts`
- [ ] Nombres descriptivos, sin letras sueltas ni alias de tabla
- [ ] Migración nueva (si cambió una tabla), con su `down` probado
- [ ] `app.ts`, `README.md` y `peticiones.http` al día
- [ ] Pruebas en `tests/api.spec.ts`; `npm run typecheck` y `npm test` en verde
