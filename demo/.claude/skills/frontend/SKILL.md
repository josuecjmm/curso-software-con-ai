---
name: frontend
description: Cómo está hecha la pantalla de Mis Tareas (React + Vite en demo/frontend) y los pasos para cambiarla. Úsalo al agregar o cambiar un componente, un hook, una llamada a la API, un texto o un estilo, o al revisar código del frontend.
---

# Frontend de Mis Tareas

React 19 + Vite 7, en TypeScript. Vite compila para el navegador y `tsc` solo revisa tipos. El frontend nunca toca la base de datos: le pide todo a la API.

## Cómo fluyen los datos

```
api/  (fetch)  →  hooks/  (estado)  →  App.tsx  →  components/  (pantalla)
                    ↑                                   │
                    └──────── callbacks onAlgo ─────────┘
lib/        lógica pura que usan los hooks y los componentes
constants/  textos, filtros, prioridades (las reglas vienen del backend)
types/      todos los tipos (los de la API vienen del backend)
```

| Carpeta | Qué hace | Qué NO hace |
|---|---|---|
| `api/` | `client.ts` tiene `pedir()`, el único que usa `fetch`. Un archivo por recurso (`tareas.api.ts`) | Guardar estado |
| `hooks/` | Estado, carga y acciones (`useTareas`, `useUsuarios`, `useCarga`) | Dibujar |
| `components/` | La pantalla, en carpetas por tema: `ui/`, `layout/`, `tareas/`, `usuarios/`, `base-de-datos/` | `fetch` ni lógica larga |
| `lib/` | Funciones puras: contar, filtrar, buscar, armar el cuerpo de un PUT | React ni `fetch` |
| `constants/` | `textos.ts`, `tareas.ts`, `usuarios.ts`, `api.ts` | |
| `types/` | `components.types.ts` (todas las props), `tareas.types.ts`, `usuarios.types.ts`, `api.types.ts` (reexporta los del backend) | |

`App.tsx` guarda el estado que comparten varias piezas (usuario elegido, filtro, anuncio para el lector, versión de la base de datos) y lo pasa por props.

## El contrato con el backend

- `types/api.types.ts` solo reexporta tipos de `mis-tareas-backend/types/api.types.ts`.
- `constants/tareas.ts` y `constants/usuarios.ts` reexportan las reglas del backend (`TITULO_MAXIMO`, `PRIORIDADES`, `EMAIL_PATTERN`…). Así el formulario valida igual que la API.
- Nunca copies un tipo o una regla del backend. Si falta algo, se exporta desde `demo/backend/constants/` o `types/`.
- Vite pasa `/api/...` al backend (`vite.config.ts`, puerto `API_PORT` o 3001). Por eso `API_BASE = "/api"`, sin host.

## Receta: usar un endpoint nuevo

1. **Tipo**: si el backend agregó un tipo, reexportarlo en `types/api.types.ts`.
2. **Llamada**: función en `api/<recurso>.api.ts` con `pedir<Tipo>(ruta, { metodo, cuerpo }, TEXTOS.NO_SE_PUDO_…)`. JSDoc con el método y la ruta. Nombres: `fetch<Algo>` para leer; `crear…`, `actualizar…`, `borrar…` para escribir.
3. **Estado**: hook en `hooks/`.
   - Si se carga una vez al abrir: `useCarga(fetchAlgo)`, que devuelve `{ estado: "cargando" | "error" | "listo" }`.
   - Si depende de algo (como `usuarioId`): `useEffect` con la bandera `vigente`.
4. **Pantalla**: componente que recibe datos y callbacks por props.
5. **Pruebas**: en `tests/frontend.spec.ts` (ver el skill `pruebas`).

## Receta: un componente nuevo

1. Archivo `components/<tema>/<Nombre>.tsx`, un componente por archivo, `export function Nombre(...)` (export con nombre, sin default).
2. Sus props van en `types/components.types.ts` como `NombreProps`. Las desestructuras en la firma.
3. JSDoc de una línea arriba: qué muestra.
4. Textos en `constants/textos.ts`:
   - Fijos, en `TEXTOS`.
   - Con un valor, como función pequeña: `tareaAgregadaMensaje(titulo)`, `pendientesTexto(cantidad)`.
   - Algunos textos de la pantalla (etiquetas, placeholders) están escritos en el JSX. Lo nuevo y lo que se repite va en `constants/`.
5. Callbacks que vienen del padre: `onAlgo` (`onAgregar`, `onCambiarUsuario`, `onBorrar`).
6. Estilos en `styles/index.css` con clases en español (`.tarea.hecha`, `.contador.alerta`). Un color dinámico se pasa con `variableColor(color)` → variable CSS `--color`.

## Patrones de React que usamos

- **Valores derivados, no estado**: conteos, filtro aplicado, progreso y usuario actual se calculan en cada render (`contarTareas(tareas)`). Si se puede calcular, no va en un `useState`.
- **Respuestas viejas**: todo `useEffect` que pide datos usa una bandera `vigente` y la apaga al limpiar. Así una respuesta que llega tarde no pisa la nueva.
  ```ts
  useEffect(() => {
    if (!usuarioId) return;
    let vigente = true;
    fetchTareas(usuarioId)
      .then((lista) => vigente && setTareas(lista))
      .catch((fallo: unknown) => vigente && setError(toErrorMessage(fallo)));
    return () => { vigente = false; };
  }, [usuarioId]);
  ```
- **Actualizar con la versión anterior**: `setTareas((actuales) => [nueva, ...actuales])`, nunca leer `tareas` directo dentro de un callback asíncrono.
- **Optimista** (marcar como hecha): la pantalla cambia al instante, se confirma con el backend, y si falla vuelve al estado anterior y muestra el error.
- **PUT manda el recurso completo**: `tareaAlternada(tarea)` arma el cuerpo con todos los campos.
- **Errores**:
  - `pedir()` lanza un `Error` con el mensaje del backend (`{ error }`).
  - Los componentes lo muestran con `toErrorMessage(fallo)`.
  - Errores de un formulario, junto al campo. Errores generales, en `MensajeError`.
- **Formularios**:
  - `<form noValidate onSubmit>` y `evento.preventDefault()`.
  - Validación rápida en el cliente con las reglas del backend, pero **el backend tiene la última palabra** (por ejemplo, el email repetido).
  - Estado `enviando` para deshabilitar el botón ("Guardando…").
  - Si sale bien, se vacía el formulario. Si falla, lo escrito se queda para corregirlo.
- **Ids únicos** para atributos ARIA dentro de un componente reutilizable: `useId()`.

## Accesibilidad (es parte del trabajo, no un extra)

- Cada campo con `<label>` (o `aria-label`). Grupos de checkboxes en `<fieldset>` + `<legend>`.
- Un campo con error:
  - `aria-invalid` y `aria-describedby` apuntando al mensaje.
  - El mensaje con `role="alert"`.
  - El foco al campo que hay que corregir.
- Avisos para lectores de pantalla: llamar a `avisar(mensaje)` en `App.tsx`, que actualiza `AnuncioLector` (`role="status"`, `aria-live="polite"`) y recarga el panel de la base de datos.
- **El foco nunca se pierde**:
  - Al borrar una tarea, va al título de la lista (`tabIndex={-1}` + `ref`).
  - Al cerrar el selector con teclado, vuelve al botón.
  - Después de agregar, se queda en el campo.
- Todo se usa con teclado. Los widgets siguen su patrón ARIA (el selector de usuario es un `combobox` con `listbox`, `aria-activedescendant` y las teclas ↑ ↓ Enter Esc).
- Botones de solo ícono con `aria-label` ("Eliminar "Leer""). Lo decorativo, con `aria-hidden="true"`.
- Filtros como botones con `aria-pressed`.
- Foco visible (`:focus-visible`), contraste AA, enlace "Saltar a la lista", y `prefers-reduced-motion` para apagar animaciones.
- Texto solo para lectores: clase `solo-lector`.
- La prueba de axe (`tests/frontend.spec.ts`) tiene que seguir en verde.

## El panel "La base de datos en vivo"

Es solo para la clase. `PanelBaseDeDatos` recibe `version`. Cada vez que `App` llama a `avisar()`, `version` sube, `useTablasDb` vuelve a pedir `GET /api/db/tablas`, y `lib/tablas.ts` marca las filas que no estaban antes (se iluminan).

Si una acción nueva cambia la base de datos, llama a `avisar()` para que el panel se entere.

## Comandos (desde `demo/frontend/`)

```
npm run dev         http://localhost:5173 (necesita el backend en otra terminal)
npm run typecheck   revisa los tipos
npm run build       revisa los tipos y genera dist/
```

Sin backend, la app muestra `TEXTOS.SIN_CONEXION`.

## Antes de terminar

- [ ] Solo `api/client.ts` usa `fetch`; nada de lógica de datos en los componentes
- [ ] Props en `types/components.types.ts`; textos nuevos en `constants/textos.ts`
- [ ] Un componente por archivo, export con nombre, JSDoc corto, imports con `.ts` / `.tsx`
- [ ] Nada copiado del backend: tipos y reglas se reexportan
- [ ] Campos con etiqueta, foco cuidado, avisos con `avisar()`, todo con teclado
- [ ] Nombres descriptivos, sin letras sueltas
- [ ] Pruebas en `tests/frontend.spec.ts`; `npm run typecheck` y `npm test` en verde (desde `demo/`)
