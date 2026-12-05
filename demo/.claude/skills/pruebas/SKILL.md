---
name: pruebas
description: Cómo están hechas las pruebas de Mis Tareas (Playwright en demo/tests) y los pasos para escribir nuevas. Úsalo al agregar o cambiar pruebas de la API o de la pantalla, cuando una prueba falla, o al terminar un cambio del backend o del frontend que necesita su prueba.
---

# Pruebas de Mis Tareas

Playwright en TypeScript, dos proyectos:

| Proyecto | Archivo | Qué prueba |
|---|---|---|
| `api` | `tests/api.spec.ts` | Requests HTTP directo al backend, sin navegador: código de estado y JSON |
| `frontend` | `tests/frontend.spec.ts` | Un navegador de verdad que usa la app como una persona |

Regla de la casa: **cada cambio de la API, con su prueba**. Y cada cambio visible de la pantalla, también.

## Cómo corren

`playwright.config.ts` levanta su **propio** backend y frontend, aparte de los de desarrollo:

- Backend en el puerto 3101, con `DB_FILE=database/test.db`, `DB_RESET=1` (base limpia con el seed en cada corrida) y `LOG=0`.
- Frontend en el puerto 5174, apuntando a ese backend.
- No toca `mis-tareas.db`, y puedes tener `npm run dev` corriendo a la vez.
- `workers: 1` y `fullyParallel: false`: todas las pruebas comparten la misma base de datos, una detrás de otra.
- Al fallar guarda la traza y una captura (`npm run test:report`).

```
npm test                      todo (desde demo/ o demo/tests/)
npm run test:api -w tests     solo la API
npm run test:web -w tests     solo la pantalla
npm run test:show -w tests    pantalla con el navegador visible y en cámara lenta
npm run test:ui -w tests      modo interactivo
npx playwright test -g "texto del nombre"   una prueba (desde demo/tests/)
```

La primera vez: `npx playwright install chromium`.

## Los datos

- La base empieza con el seed del backend: Ana (1) y Luis (2), etiquetas casa (1), trabajo (2), estudio (3), urgente (4), y 5 tareas (1-3 de Ana, 4-5 de Luis).
- Los ids y datos de ejemplo están en `tests/constantes.ts`: `USUARIOS_DE_EJEMPLO`, `ETIQUETAS_DE_EJEMPLO`, `ID_INEXISTENTE`, `EMAIL_DE_ANA`. Úsalos; no escribas un `1` o un `999` suelto. Lo nuevo que se repite va ahí.
- Como todo comparte una base de datos:
  - Datos únicos: `emailUnico("marta")` y `tituloUnico("Comprar")` (en `frontend.spec.ts`).
  - **Borra lo que creas**, con `try / finally`, si otra prueba cuenta filas o espera solo los datos del seed.
  - Los usuarios no se pueden borrar (no hay DELETE). Compara por id o con `slice(0, 2)`, no el total.
  - No dependas del orden en que corren las pruebas.

## Pruebas de la API (`api.spec.ts`)

Importa el contrato del backend, nunca lo copies:

```ts
import { ERROR_MESSAGES, HTTP_STATUS } from "mis-tareas-backend/constants/http.ts";
import type { ErrorRespuesta, Tarea } from "mis-tareas-backend/types/api.types.ts";
```

Qué probar en un endpoint:

1. **Caso feliz**: el código (`HTTP_STATUS.CREATED`) y el cuerpo completo (`toEqual` o `toMatchObject`, con `expect.any(Number)` para el id).
2. **Que quedó guardado**: leerlo de vuelta con un GET.
3. **Cada 400**, en una tabla de casos con su `ERROR_MESSAGES`. Revisar que **no se guardó nada** (contar antes y después).
4. **404** (id que no existe) y **409** si aplica.
5. **Reglas finas**: limpieza (`trim`, minúsculas), valores por defecto, orden, transacciones (si falla una parte, no se guarda nada).

Tabla de casos, un `test` por caso:

```ts
test.describe("validaciones: rechaza datos malos con 400", () => {
  const casos = [
    { nombre: "título vacío", datos: { usuarioId: USUARIOS_DE_EJEMPLO.ana, titulo: "   " }, error: ERROR_MESSAGES.TITULO_OBLIGATORIO },
    { nombre: "prioridad inválida", datos: { usuarioId: USUARIOS_DE_EJEMPLO.ana, titulo: "Hola", prioridad: "urgentísima" }, error: ERROR_MESSAGES.PRIORIDAD_INVALIDA },
  ];
  for (const caso of casos) {
    test(caso.nombre, async ({ request }) => {
      const respuesta = await request.post("/api/tareas", { data: caso.datos });
      expect(respuesta.status()).toBe(HTTP_STATUS.BAD_REQUEST);
      const cuerpo: ErrorRespuesta = await respuesta.json();
      expect(cuerpo.error).toBe(caso.error);
    });
  }
});
```

- Tipa lo que respondió: `const tarea: Tarea = await respuesta.json();`.
- Agrupa con `test.describe` por endpoint (`"POST /api/usuarios crea usuarios"`).

## Pruebas de la pantalla (`frontend.spec.ts`)

Se busca como lo haría un lector de pantalla: **por rol y nombre accesible**. Si la prueba encuentra el botón, un lector de pantalla también.

```ts
await page.getByLabel("Nueva tarea").fill(titulo);
await page.getByRole("button", { name: "Agregar" }).click();
await expect(page.getByRole("checkbox", { name: titulo })).toBeVisible();
await expect(page.getByRole("status")).toHaveText(`Tarea "${titulo}" agregada`);
```

- Orden de preferencia: `getByRole` → `getByLabel` → `getByText` → `getByTestId` (solo para números sin nombre accesible, como los contadores `pendientes` y `hechas`).
- Nada de selectores CSS ni de clases: si cambia el estilo, la prueba no debe romperse.
- Si hay dos elementos parecidos, acota dentro de uno: `formularioUsuario(page).getByLabel("Nombre")`.
- Las búsquedas que se repiten van en funciones con JSDoc arriba del archivo: `botonUsuario(page)`, `elegirUsuario(page, nombre)`.
- Usa los `expect` que esperan solos (`toBeVisible`, `toHaveText`, `toHaveCount(0)`). Nunca `waitForTimeout`.
- Los textos de la pantalla se comparan tal como los ve la persona ("Escribe un título para la tarea.").
- `test.beforeEach` abre `/` y espera "Tareas de Ana".
- Para preparar datos rápido, usa la API desde la página: `page.request.post("/api/usuarios", ...)` y después `page.reload()` (ver `crearUsuariosPorApi`).

Qué revisar en un cambio de pantalla:

1. Lo que aparece en la lista o en el componente.
2. Lo que **reacciona solo**: contadores, filtros, título, el panel de la base de datos (`getByRole("table", { name: "tareas" })`).
3. El aviso para el lector (`role="status"`) y los errores (`role="alert"` + `aria-invalid`).
4. **Dónde queda el foco** (`toBeFocused`) y que se pueda hacer **solo con teclado**.
5. **Casos negativos**: lo que NO debe pasar, con un "control" positivo antes para probar que la prueba sí puede encontrar algo (ver "selector de usuario: casos negativos").
6. **axe** en verde, con las animaciones apagadas:
   ```ts
   await page.emulateMedia({ reducedMotion: "reduce" });
   const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
   expect(resultado.violations).toEqual([]);
   ```
   Si el cambio abre un panel o un estado nuevo, agrega otra prueba de axe con ese estado abierto.

## Estilo

- Nombres de prueba en español, que digan el comportamiento: `"un email repetido responde 409 (aunque cambien las mayúsculas)"`.
- Nombres descriptivos también aquí: `respuesta`, `cuerpo`, `tarea`, `fila`. En un `sort`: `(primero, segundo) => primero - segundo`. En un `for`: `indice`, nunca `i`.
- Comentarios cortos para separar los pasos de una prueba larga (`// CREATE`, `// Y la fila aparece en el panel`).
- Tipos de `@playwright/test` (`Page`, `APIRequestContext`) para los helpers.

## Cuando una prueba falla

1. Lee el mensaje: Playwright dice qué esperaba y qué encontró.
2. `npm run test:report -w tests`: abre la traza (cada paso, el DOM y las peticiones de red).
3. `npm run test:show -w tests` para verla en cámara lenta.
4. Si falla por datos que dejó otra prueba, el problema es esa otra prueba: que use datos únicos y borre lo que crea.
5. No cambies lo que espera la prueba para que pase sin entender por qué falló. Si el comportamiento cambió a propósito, dilo.

## Antes de terminar

- [ ] Cada endpoint nuevo o cambiado tiene su caso feliz, sus 400 y su 404/409
- [ ] Constantes del backend y de `tests/constantes.ts`, sin números ni mensajes de la API copiados
- [ ] Pantalla: por rol y nombre, foco, teclado, aviso al lector y axe
- [ ] Datos únicos y lo creado se borra
- [ ] `npm run typecheck` y `npm test` en verde (desde `demo/`)
