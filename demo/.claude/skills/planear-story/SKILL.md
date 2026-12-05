---
name: planear-story
description: Planea un feature nuevo de Mis Tareas antes de programarlo. Primero hace todas las preguntas necesarias sobre el feature y después arma una página HTML temporal con la story, el acceptance criteria, 3 opciones de UI interactivas y un formulario de decisiones. Úsalo cuando pidan planear un feature o una story, ver opciones de cómo se va a ver algo, o escribir el acceptance criteria antes de empezar.
---

# Planear una story con 3 opciones de UI

El objetivo es que la persona **decida** antes de programar. El resultado es una página HTML temporal: la story, las reglas con ejemplos en vivo, 3 prototipos interactivos, acceptance criteria que cambian con sus decisiones, notas técnicas y un botón para copiar las decisiones al chat.

`ejemplo-fecha-limite.html`, en esta carpeta, es una página terminada. Ábrela antes de escribir la tuya y copia su estructura, sus estilos y su JavaScript (`decisiones()`, `criterios()`, `resumen()`, `dibujarTodo()`).

**No escribas la página hasta terminar las preguntas y confirmar el resumen (pasos 1 a 3).**

## 1. Entender lo que hay hoy

Antes de preguntar, lee lo que el feature va a tocar, así las preguntas son concretas y no preguntas lo que el código ya responde:

- El `CLAUDE.md` de `demo/` y el skill de cada capa que se toque (`backend`, `frontend`, `pruebas`).
- Los componentes, endpoints, tablas y pruebas relacionados. Si la persona mandó una captura, ubica en el código qué parte de la pantalla es.
- Datos reales para los ejemplos: los usuarios, tareas y etiquetas del seed (`backend/database/seed.ts`).

## 2. Preguntar todo lo que haga falta

Pregunta con `AskUserQuestion`, en **varias rondas**, hasta que no quede una duda que cambie el diseño, el alcance o las pruebas. Cada llamada admite hasta 4 preguntas, con 2 a 4 opciones. Pon tu recomendación primero y márcala con "(Recommended)". La persona siempre puede escribir otra respuesta.

Reglas:
- Cada pregunta dice lo que ya sabes del código ("Hoy el frontend ya recibe todos los usuarios con `GET /api/usuarios`").
- Las opciones son concretas, con un ejemplo: "'gom' encuentra a 'Gómez'", no "búsqueda flexible".
- Lee las respuestas con cuidado. Si contestan con texto libre ("todos y que haga inferred searches"), eso manda, aunque no sea una de tus opciones. Si una respuesta abre dudas nuevas, haz otra ronda.
- No preguntes lo que es convención de la casa (dónde van los tipos, nombres de una letra, textos en español): eso ya está en `CLAUDE.md`.
- Una pregunta que la persona prefiere decidir viendo los prototipos no se fuerza: va a la sección "Tus decisiones" de la página.

Banco de preguntas. Elige las que apliquen al feature, no todas:

| Tema | Preguntas |
|---|---|
| Problema | ¿Quién lo usa y qué intenta lograr? ¿Qué hace hoy en su lugar? ¿Cómo sabemos que quedó bien? |
| Alcance | ¿Qué entra en esta story y qué queda para otra? ¿Hay un mínimo para la primera versión? |
| Capas | ¿Cambia la base de datos, la API, solo la pantalla, o las tres? ¿Se calcula en el backend o en el frontend? |
| Datos | ¿Qué campos nuevos? ¿Obligatorios u opcionales? ¿Qué pasa con los registros que ya existen? ¿Límites (largo, rango, formato)? |
| API | ¿Endpoint nuevo o un campo nuevo en uno que existe? ¿Qué códigos y mensajes de error? ¿Cambia el PUT (que reemplaza todo)? |
| Comportamiento | El camino feliz paso a paso. Casos límite: vacío, muy largo, repetido, acentos y mayúsculas, sin resultados, sin conexión. ¿Qué pasa al fallar? |
| UI | ¿Dónde vive en la pantalla? ¿Qué tan visible? ¿Hay una referencia (otra app, una captura)? ¿Algo que no le gusta? |
| Accesibilidad | ¿Teclado y atajos? ¿Qué debe anunciar el lector de pantalla? ¿A dónde va el foco? |
| Textos | ¿Cómo se llaman las cosas en la pantalla? Mensajes de vacío y de error. |
| Pruebas | ¿Qué pruebas existentes se van a romper? ¿Hay casos negativos importantes (lo que NO debe pasar)? |
| Las 3 opciones | ¿Ya tiene una idea de cómo se ve, o propongo tres distintas? ¿Algo fijo que las tres deban respetar? |
| La página | ¿Dónde la guardo? Por defecto, en el scratchpad de la sesión (fuera del repo). Otra opción es `code-review/`, que está en `.gitignore`. |

## 3. Confirmar antes de escribir

Escribe en el chat un resumen corto: la story en una línea, lo que entra y lo que no, las decisiones ya tomadas, y lo que va a quedar como decisión en la página. Pregunta si falta algo. Solo con su "sí" pasa al paso 4.

## 4. Armar la página

Un solo archivo HTML, sin dependencias externas, en español, con `lang="es"`. Las mismas 6 secciones que el ejemplo, con un índice arriba:

1. **Story**
   - Etiqueta con el id (`MT-?` si no hay ticket) y las capas que toca.
   - "**Como** … **quiero** … **para** …".
   - Contexto con los archivos reales de hoy, alcance y fuera de alcance.
2. **Reglas del feature**, con una tabla de **ejemplos en vivo**. Se calculan con la misma lógica que los prototipos y cambian con las decisiones. Si una regla depende de una decisión, lleva la etiqueta "Decidir".
3. **Las 3 opciones de diseño**
   - **Realmente distintas**: dónde vive, cuántos pasos lleva, cuánto código cuesta. No tres colores de lo mismo.
   - Cada una es un **prototipo que funciona** (se puede escribir, hacer clic y usar con teclado), dentro de una maqueta con el encabezado de Mis Tareas.
   - Al lado de cada una: qué es, a favor y en contra. Uno de los "en contra" siempre habla del costo en código o en pruebas.
   - Datos reales del seed, más algunos inventados para probar los casos raros (acentos, nombres largos, vacío).
4. **Acceptance criteria**
   - En formato **Dado / Cuando / Entonces**, agrupados (Diseño, Comportamiento, API, Teclado y accesibilidad, Técnico).
   - Numerados AC1, AC2… y concretos, con ejemplos y los textos exactos.
   - Los que dependen de una decisión llevan "Decidir" y se tachan si se apaga.
   - Siempre uno de axe y uno de "las pruebas actuales siguen pasando".
5. **Notas técnicas y plan de pruebas**
   - Los archivos a tocar con su ruta real y qué cambia en cada uno: migración nueva, tipos, validación, modelo, componentes, textos.
   - Las pruebas que se van a romper (búscalas en `tests/`) y las nuevas, de API y de pantalla.
   - Trampas conocidas, como el PUT que reemplaza todo.
6. **Tus decisiones**
   - Formulario con la opción de diseño (marca tu recomendación), los "Decidir" y un campo de notas.
   - Todo cambio se aplica en vivo a los prototipos, ejemplos, criterios y pruebas (`formulario.addEventListener("input", dibujarTodo)`).
   - Botón "Copiar decisiones" que copia un resumen en Markdown: las decisiones, el AC final numerado y las pruebas.

Reglas del código de la página:
- Las mismas de la casa: nombres descriptivos (nunca `i`, `e`, `a`, `b`), textos en español, `…` en los placeholders.
- Escapa todo lo que escribe la persona antes de meterlo en `innerHTML` (`escapar()`).
- Accesible, porque la página también enseña: etiquetas en cada campo, foco visible, `role="status"` para lo que cambia y `role="alert"` para errores. Patrones ARIA correctos en los prototipos (combobox, radios en `fieldset`, `aria-pressed`). El color nunca es la única señal.
- Si algo depende de la fecha, usa la fecha local de la computadora y dilo en el aviso de arriba.

## 5. Revisar antes de abrir

1. Sin errores de JavaScript y axe sin problemas:
   ```bash
   node demo/.claude/skills/planear-story/verificar.mjs <pagina.html> <captura.png>
   ```
   Usa el Playwright de `demo/`. Si falta, `npm install` en `demo/` y `npx playwright install chromium`.
2. Prueba los prototipos con un script de Playwright en el scratchpad: agregar o buscar en cada opción, el caso vacío, el teclado, y cambiar una decisión para ver que los criterios y ejemplos cambian. Para importar Playwright desde el scratchpad, usa la ruta absoluta: `demo/node_modules/@playwright/test/index.mjs`.
3. Mira la captura: bordes cortados, textos encimados, espacios raros.
4. Corrige y vuelve a correr hasta que todo pase.

## 6. Entregar

- Ábrela con `open <pagina.html>`.
- Responde con la ruta completa y un resumen corto de cada sección: qué hace cada opción y cuál recomiendas.
- Pide que elija en la sección 6 y pegue el resumen.

Cuando pegue las decisiones (empiezan con `# Decisiones:`):
- Ese es el acceptance criteria acordado.
- Haz lo que la persona pida después: ajustar la página, o empezar a programar siguiendo los skills `backend`, `frontend` y `pruebas`.
- No empieces a programar sin que lo pida.
