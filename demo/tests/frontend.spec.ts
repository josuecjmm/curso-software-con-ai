// Pruebas del frontend: Playwright abre un navegador de verdad y usa la app como una persona:
// escribe, hace clic, y revisa lo que aparece en pantalla.
// Buscamos los elementos por su ROL y su NOMBRE accesible (getByRole, getByLabel):
// si una prueba encuentra el botón, un lector de pantalla también.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import type { Tarea } from "mis-tareas-backend/types/api.types.ts";
import {
  EMAIL_DE_ANA,
  emailUnico,
  HECHA_DE_ANA,
  PENDIENTES_DE_EJEMPLO,
  tituloUnico,
  USUARIOS_DE_EJEMPLO,
} from "./constantes.ts";

/**
 * El formulario "Nuevo usuario", para buscar dentro de él sin chocar con el de tareas.
 * @param page - La página.
 */
function formularioUsuario(page: Page) {
  return page.getByRole("form", { name: "Formulario para agregar usuarios" });
}

/**
 * El botón del encabezado con el usuario actual ("Usuario Ana").
 * Empieza con "Usuario " para no confundirlo con el botón "Crear usuario".
 * @param page - La página.
 */
function botonUsuario(page: Page) {
  return page.getByRole("button", { name: /^Usuario / });
}

/**
 * El buscador que aparece al abrir el selector de usuario.
 * @param page - La página.
 */
function buscadorUsuario(page: Page) {
  return page.getByRole("combobox", { name: "Buscar usuario" });
}

/**
 * La lista de usuarios del buscador (no la de prioridades, que también tiene opciones).
 * @param page - La página.
 */
function listaUsuarios(page: Page) {
  return page.getByRole("listbox", { name: "Usuarios" });
}

/**
 * Abre el selector, busca al usuario y lo elige con un clic, como lo haría una persona.
 * @param page - La página.
 * @param nombre - Nombre completo del usuario.
 */
async function elegirUsuario(page: Page, nombre: string) {
  await botonUsuario(page).click();
  await buscadorUsuario(page).fill(nombre);
  await listaUsuarios(page).getByRole("option", { name: nombre }).first().click();
}

/**
 * Crea usuarios directo en la API (pasando por el proxy de Vite) y recarga para que aparezcan en el selector.
 * @param page - La página.
 * @param lista - Nombre y apellido de cada uno; el email se genera único.
 */
async function crearUsuariosPorApi(page: Page, lista: { nombre: string; apellido: string | null }[]) {
  for (const datos of lista) {
    const respuesta = await page.request.post("/api/usuarios", {
      data: { ...datos, email: emailUnico(datos.nombre.toLowerCase()) },
    });
    expect(respuesta.ok()).toBe(true);
  }
  await page.reload();
  await expect(page.getByRole("heading", { name: "Tareas de Ana" })).toBeVisible();
}

/**
 * Crea un usuario directo en la API y recarga para que aparezca en el selector.
 * @param page - La página.
 * @param datos - Nombre y apellido; el email se genera único.
 */
async function crearUsuarioPorApi(page: Page, datos: { nombre: string; apellido: string | null }) {
  await crearUsuariosPorApi(page, [datos]);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tareas de Ana" })).toBeVisible();
});

test("muestra las tareas de Ana al abrir", async ({ page }) => {
  await expect(page.getByRole("checkbox", { name: "Estudiar JavaScript" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Comprar pan" })).toBeChecked();
});

test("agregar una tarea la muestra en la lista y en la base de datos", async ({ page }) => {
  const titulo = tituloUnico("Aprender Playwright");
  const pendientes = page.getByTestId("pendientes");
  const antes = Number(await pendientes.textContent());

  await page.getByLabel("Nueva tarea").fill(titulo);
  await page.getByLabel("Prioridad").selectOption("alta");
  await page.getByRole("checkbox", { name: "estudio" }).check();
  await page.getByRole("button", { name: "Agregar" }).click();

  // Aparece en la lista, y el contador reaccionó solo
  const item = page.getByRole("listitem").filter({ hasText: titulo });
  await expect(item).toBeVisible();
  await expect(item).toContainText("Prioridad alta");
  await expect(item).toContainText("estudio");
  await expect(pendientes).toHaveText(String(antes + 1));

  // El lector de pantalla recibe el aviso
  await expect(page.getByRole("status")).toHaveText(`Tarea "${titulo}" agregada`);

  // Y la fila aparece en la tabla "tareas" del panel de base de datos
  await expect(page.getByRole("table", { name: "tareas" })).toContainText(titulo);

  // El campo quedó vacío y con el foco, listo para la siguiente
  await expect(page.getByLabel("Nueva tarea")).toHaveValue("");
  await expect(page.getByLabel("Nueva tarea")).toBeFocused();
});

test("el contador de caracteres reacciona mientras escribes", async ({ page }) => {
  const campo = page.getByLabel("Nueva tarea");
  await campo.pressSequentially("Hola");
  await expect(page.getByText("4/120")).toBeVisible();
  await campo.press("Backspace");
  await expect(page.getByText("3/120")).toBeVisible();
});

test("no deja agregar una tarea vacía", async ({ page }) => {
  await page.getByRole("button", { name: "Agregar" }).click();
  await expect(page.getByRole("alert")).toHaveText("Escribe un título para la tarea.");
  await expect(page.getByLabel("Nueva tarea")).toHaveAttribute("aria-invalid", "true");
});

test("marcar como hecha actualiza contadores y filtros", async ({ page }) => {
  const titulo = tituloUnico("Marcar como hecha");
  await page.getByLabel("Nueva tarea").fill(titulo);
  await page.keyboard.press("Enter");

  const hechas = page.getByTestId("hechas");
  const antes = Number(await hechas.textContent());

  await page.getByRole("checkbox", { name: titulo }).check();
  await expect(hechas).toHaveText(String(antes + 1));

  await page.getByRole("button", { name: /Pendientes/ }).click();
  await expect(page.getByRole("checkbox", { name: titulo })).toHaveCount(0);

  await page.getByRole("button", { name: /Hechas/ }).click();
  await expect(page.getByRole("checkbox", { name: titulo })).toBeChecked();
});

test("eliminar una tarea la quita de la lista", async ({ page }) => {
  const titulo = tituloUnico("Para borrar");
  await page.getByLabel("Nueva tarea").fill(titulo);
  await page.getByRole("button", { name: "Agregar" }).click();
  await expect(page.getByRole("checkbox", { name: titulo })).toBeVisible();

  await page.getByRole("button", { name: `Eliminar "${titulo}"` }).click();

  await expect(page.getByRole("checkbox", { name: titulo })).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText(`Tarea "${titulo}" eliminada`);
});

test("cambiar de usuario muestra SUS tareas (uno a muchos)", async ({ page }) => {
  await elegirUsuario(page, "Luis");
  await expect(page.getByRole("heading", { name: "Tareas de Luis" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Pagar el internet" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Estudiar JavaScript" })).toHaveCount(0);
});

test("se puede usar solo con el teclado", async ({ page }) => {
  const titulo = tituloUnico("Solo teclado");
  await page.keyboard.press("Tab"); // enlace "Saltar a la lista"
  await expect(page.getByRole("link", { name: "Saltar a la lista de tareas" })).toBeFocused();

  await page.getByLabel("Nueva tarea").focus();
  await page.keyboard.type(titulo);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("checkbox", { name: titulo })).toBeVisible();

  await page.getByRole("checkbox", { name: titulo }).focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("checkbox", { name: titulo })).toBeChecked();
});

test("no tiene problemas de accesibilidad detectables (axe)", async ({ page }) => {
  // Sin animaciones, para que axe mida los colores finales y no un estado a medio aparecer.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(resultado.violations).toEqual([]);
});

test.describe("nuevo usuario", () => {
  test("el formulario está arriba de todo, antes del de tareas", async ({ page }) => {
    const usuario = await formularioUsuario(page).boundingBox();
    const tareas = await page.getByRole("form", { name: "Formulario para agregar tareas" }).boundingBox();
    expect(usuario && tareas && usuario.y < tareas.y).toBe(true);
  });

  test("crear un usuario lo agrega al selector, lo elige y lo guarda en la base de datos", async ({ page }) => {
    const nombre = tituloUnico("Marta");
    const email = emailUnico("marta");
    const formulario = formularioUsuario(page);

    await formulario.getByLabel("Nombre").fill(nombre);
    await formulario.getByLabel("Apellido").fill("Gómez");
    await formulario.getByLabel("Email").fill(email);
    await formulario.getByRole("button", { name: "Crear usuario" }).click();

    // Queda elegido en el selector, con su lista vacía
    await expect(botonUsuario(page)).toHaveAccessibleName(`Usuario ${nombre} Gómez`);
    await expect(page.getByRole("heading", { name: `Tareas de ${nombre} Gómez` })).toBeVisible();
    await expect(page.getByText("No hay tareas. ¡Agrega la primera! 🎉")).toBeVisible();

    // El lector de pantalla recibe el aviso
    await expect(page.getByRole("status")).toHaveText(`Usuario "${nombre} Gómez" agregado`);

    // Y la fila aparece en la tabla "usuarios" del panel de base de datos
    await expect(page.getByRole("table", { name: "usuarios" })).toContainText(email);

    // El formulario quedó vacío
    await expect(formulario.getByLabel("Nombre")).toHaveValue("");
    await expect(formulario.getByLabel("Apellido")).toHaveValue("");
    await expect(formulario.getByLabel("Email")).toHaveValue("");

    // Y se puede buscar en el selector, marcado como el usuario actual
    await botonUsuario(page).click();
    await buscadorUsuario(page).fill(nombre);
    await expect(listaUsuarios(page).getByRole("option", { name: `${nombre} Gómez (usuario actual)` })).toHaveCount(1);
  });

  test("el usuario nuevo sigue en el selector al volver a Ana", async ({ page }) => {
    const nombre = tituloUnico("Sin apellido");
    const formulario = formularioUsuario(page);
    await formulario.getByLabel("Nombre").fill(nombre);
    await formulario.getByLabel("Email").fill(emailUnico("sinapellido"));
    await formulario.getByLabel("Email").press("Enter");
    await expect(page.getByRole("heading", { name: `Tareas de ${nombre}` })).toBeVisible();

    await elegirUsuario(page, "Ana");
    await expect(page.getByRole("heading", { name: "Tareas de Ana" })).toBeVisible();

    await botonUsuario(page).click();
    await buscadorUsuario(page).fill(nombre);
    await expect(listaUsuarios(page).getByRole("option", { name: nombre })).toHaveCount(1);
  });

  test("no deja crear un usuario sin nombre", async ({ page }) => {
    const formulario = formularioUsuario(page);
    await formulario.getByLabel("Email").fill(emailUnico("sinnombre"));
    await formulario.getByRole("button", { name: "Crear usuario" }).click();

    await expect(formulario.getByRole("alert")).toHaveText("Escribe el nombre del usuario.");
    await expect(formulario.getByLabel("Nombre")).toHaveAttribute("aria-invalid", "true");
    await expect(formulario.getByLabel("Nombre")).toBeFocused();
  });

  test("no deja crear un usuario con un email inválido", async ({ page }) => {
    const formulario = formularioUsuario(page);
    await formulario.getByLabel("Nombre").fill("Marta");
    await formulario.getByLabel("Email").fill("marta-sin-arroba");
    await formulario.getByRole("button", { name: "Crear usuario" }).click();

    await expect(formulario.getByRole("alert")).toHaveText("Escribe un email válido, por ejemplo marta@ejemplo.com.");
    await expect(formulario.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  });

  test("muestra el error del servidor si el email ya existe", async ({ page }) => {
    const formulario = formularioUsuario(page);
    await formulario.getByLabel("Nombre").fill("Otra Ana");
    await formulario.getByLabel("Email").fill(EMAIL_DE_ANA);
    await formulario.getByRole("button", { name: "Crear usuario" }).click();

    await expect(formulario.getByRole("alert")).toHaveText("Ya existe un usuario con ese email");
    await expect(formulario.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
    // Lo escrito se queda para poder corregirlo, y sigue elegida Ana
    await expect(formulario.getByLabel("Nombre")).toHaveValue("Otra Ana");
    await expect(page.getByRole("heading", { name: "Tareas de Ana" })).toBeVisible();
  });
});

test.describe("selector de usuario", () => {
  test("se abre con el buscador enfocado, todos los usuarios y el actual marcado", async ({ page }) => {
    await botonUsuario(page).click();

    await expect(buscadorUsuario(page)).toBeFocused();
    await expect(listaUsuarios(page).getByRole("option", { name: "Ana (usuario actual)" })).toHaveAttribute("aria-selected", "true");
    await expect(listaUsuarios(page).getByRole("option", { name: "Luis" })).toBeVisible();
  });

  test("busca sin importar acentos ni mayúsculas, por apellido y por email", async ({ page }) => {
    await crearUsuarioPorApi(page, { nombre: "Renata", apellido: "Núñez" });
    await botonUsuario(page).click();

    await buscadorUsuario(page).fill("NUNEZ");
    await expect(listaUsuarios(page).getByRole("option", { name: "Renata Núñez" }).first()).toBeVisible();
    await expect(listaUsuarios(page).getByRole("option", { name: /Ana/ })).toHaveCount(0);

    await buscadorUsuario(page).fill("luis@");
    const luis = listaUsuarios(page).getByRole("option", { name: "Luis" });
    await expect(luis).toBeVisible();
    await expect(luis).toContainText("por email");
    await expect(listaUsuarios(page).getByRole("option")).toHaveCount(1);
  });

  test("encuentra con varias palabras en cualquier orden, por iniciales y con errores de tipeo", async ({ page }) => {
    await crearUsuarioPorApi(page, { nombre: "Jenny", apellido: "Liang" });
    await botonUsuario(page).click();
    const jenny = listaUsuarios(page).getByRole("option", { name: "Jenny Liang" }).first();

    await buscadorUsuario(page).fill("liang jenny");
    await expect(jenny).toBeVisible();

    await buscadorUsuario(page).fill("jl");
    await expect(jenny).toContainText("por iniciales");

    await buscadorUsuario(page).fill("jeny");
    await expect(jenny).toContainText("parecido");
    await expect(listaUsuarios(page).getByRole("option", { name: /Ana/ })).toHaveCount(0);
  });

  test("sin coincidencias muestra un mensaje, y Esc cierra sin cambiar de usuario", async ({ page }) => {
    await botonUsuario(page).click();
    await buscadorUsuario(page).fill("xyz");
    await expect(listaUsuarios(page)).toHaveText("No hay usuarios que coincidan con “xyz”");

    await page.keyboard.press("Escape");
    await expect(buscadorUsuario(page)).toHaveCount(0);
    await expect(botonUsuario(page)).toBeFocused();
    await expect(page.getByRole("heading", { name: "Tareas de Ana" })).toBeVisible();
  });

  test("se elige un usuario solo con el teclado", async ({ page }) => {
    await botonUsuario(page).focus();
    await page.keyboard.press("ArrowDown"); // abre el buscador
    await expect(buscadorUsuario(page)).toBeFocused();
    await page.keyboard.type("lu");
    await page.keyboard.press("Enter");

    await expect(page.getByRole("heading", { name: "Tareas de Luis" })).toBeVisible();
    await expect(botonUsuario(page)).toBeFocused();
  });

  test("un clic afuera cierra el buscador sin cambiar de usuario", async ({ page }) => {
    await botonUsuario(page).click();
    await buscadorUsuario(page).fill("luis");
    await page.getByRole("heading", { name: "Tareas de Ana" }).click();

    await expect(buscadorUsuario(page)).toHaveCount(0);
    await expect(botonUsuario(page)).toHaveAccessibleName("Usuario Ana");
  });

  test("con el buscador abierto no hay problemas de accesibilidad detectables (axe)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await botonUsuario(page).click();
    await buscadorUsuario(page).fill("lu");
    const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(resultado.violations).toEqual([]);
  });
});

// Casos negativos: lo que la búsqueda inferida NO debe encontrar, para que no traiga resultados de más.
test.describe("selector de usuario: casos negativos", () => {
  /** Mensaje cuando la búsqueda no encuentra a nadie. */
  const sinResultados = (busqueda: string) => `No hay usuarios que coincidan con “${busqueda}”`;

  test("con menos de 4 letras no se toleran errores de tipeo", async ({ page }) => {
    await crearUsuarioPorApi(page, { nombre: "Jenny", apellido: "Liang" });
    await botonUsuario(page).click();
    const jenny = listaUsuarios(page).getByRole("option", { name: "Jenny Liang" });

    await buscadorUsuario(page).fill("jen"); // control: escrito bien, sí la encuentra
    await expect(jenny.first()).toBeVisible();

    await buscadorUsuario(page).fill("jem");
    await expect(jenny).toHaveCount(0);
  });

  test("con 2 errores de tipeo en una palabra corta no la encuentra", async ({ page }) => {
    await crearUsuarioPorApi(page, { nombre: "Jenny", apellido: "Liang" });
    await botonUsuario(page).click();
    const jenny = listaUsuarios(page).getByRole("option", { name: "Jenny Liang" });

    await buscadorUsuario(page).fill("jxnny"); // control: 1 error, sí la encuentra como parecido
    await expect(jenny.first()).toContainText("parecido");

    await buscadorUsuario(page).fill("jxnxy");
    await expect(jenny).toHaveCount(0);
  });

  test("no tolera errores de tipeo contra el email", async ({ page }) => {
    await botonUsuario(page).click();

    await buscadorUsuario(page).fill("ejemplo"); // control: Ana y Luis tienen @ejemplo.com
    await expect(listaUsuarios(page).getByRole("option", { name: "Ana" })).toContainText("por email");
    await expect(listaUsuarios(page).getByRole("option", { name: "Luis" })).toContainText("por email");

    await buscadorUsuario(page).fill("ejmplo");
    await expect(listaUsuarios(page)).toHaveText(sinResultados("ejmplo"));
  });

  test("si una de las palabras no coincide, no encuentra al usuario", async ({ page }) => {
    await crearUsuarioPorApi(page, { nombre: "Jenny", apellido: "Liang" });
    await botonUsuario(page).click();

    await buscadorUsuario(page).fill("jenny qqqzzz");
    await expect(listaUsuarios(page)).toHaveText(sinResultados("jenny qqqzzz"));
  });

  test("las iniciales van en orden: \"lj\" no encuentra a Jenny Liang", async ({ page }) => {
    await crearUsuarioPorApi(page, { nombre: "Jenny", apellido: "Liang" });
    await botonUsuario(page).click();
    const jenny = listaUsuarios(page).getByRole("option", { name: "Jenny Liang" });

    await buscadorUsuario(page).fill("jl"); // control: en orden, sí
    await expect(jenny.first()).toContainText("por iniciales");

    await buscadorUsuario(page).fill("lj");
    await expect(jenny).toHaveCount(0);
  });

  test("Enter sin resultados no elige a nadie ni cierra el buscador", async ({ page }) => {
    await botonUsuario(page).click();
    await buscadorUsuario(page).fill("qqqzzz");
    await page.keyboard.press("Enter");

    await expect(buscadorUsuario(page)).toBeVisible();
    await expect(buscadorUsuario(page)).toBeFocused();
    await expect(botonUsuario(page)).toHaveAccessibleName("Usuario Ana");
    await expect(page.getByRole("heading", { name: "Tareas de Ana" })).toBeVisible();
  });

  test("solo espacios cuenta como búsqueda vacía: muestra a todos", async ({ page }) => {
    await botonUsuario(page).click();
    await buscadorUsuario(page).fill("   ");

    await expect(listaUsuarios(page).getByRole("option", { name: "Ana (usuario actual)" })).toBeVisible();
    await expect(listaUsuarios(page).getByRole("option", { name: "Luis" })).toBeVisible();
    await expect(page.getByText("No hay usuarios que coincidan")).toHaveCount(0);
  });

  test("los caracteres especiales se buscan como texto y no rompen nada", async ({ page }) => {
    const erroresDePagina: string[] = [];
    page.on("pageerror", (error) => erroresDePagina.push(error.message));
    await botonUsuario(page).click();

    // Si se usaran como expresión regular (".*") o como comodín de SQL ("%", "_"), encontrarían a todos.
    for (const busqueda of [".*", "(", "%", "_", "[a-z]", "<b>"]) {
      await buscadorUsuario(page).fill(busqueda);
      await expect(listaUsuarios(page)).toHaveText(sinResultados(busqueda));
    }
    expect(erroresDePagina).toEqual([]);
  });

  test("muestra como máximo 8 resultados, aunque coincidan más", async ({ page }) => {
    const apellidos = ["Uno", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho", "Nueve"];
    await crearUsuariosPorApi(page, apellidos.map((apellido) => ({ nombre: "Zacarías", apellido })));
    await botonUsuario(page).click();
    await buscadorUsuario(page).fill("zacarias");

    await expect(listaUsuarios(page).getByRole("option")).toHaveCount(8);
    // El lector de pantalla sí escucha cuántos hay en total
    await expect(page.getByRole("status").filter({ hasText: "encontrados" })).toHaveText("9 usuarios encontrados");
  });
});

test.describe("autocomplete de nueva tarea", () => {
  /**
   * El campo "Nueva tarea", que es un combobox con sugerencias.
   * @param page - La página.
   */
  function campoTitulo(page: Page) {
    return page.getByRole("combobox", { name: "Nueva tarea" });
  }

  /**
   * La lista de sugerencias (no la de prioridades, que también tiene opciones).
   * @param page - La página.
   */
  function listaSugerencias(page: Page) {
    return page.getByRole("listbox", { name: "Sugerencias de tareas" });
  }

  /**
   * Borra por la API las tareas pendientes de Ana con ese título, para dejar la base como estaba.
   * @param page - La página.
   * @param titulo - Título exacto.
   */
  async function borrarPendientesDeAna(page: Page, titulo: string) {
    const respuesta = await page.request.get("/api/tareas", { params: { usuarioId: USUARIOS_DE_EJEMPLO.ana } });
    const tareas: Tarea[] = await respuesta.json();
    for (const tarea of tareas.filter((candidata) => candidata.titulo === titulo && !candidata.hecha)) {
      await page.request.delete(`/api/tareas/${tarea.id}`);
    }
  }

  test("con menos de 3 letras no sugiere nada", async ({ page }) => {
    await campoTitulo(page).fill("co");
    await expect(listaSugerencias(page)).toHaveCount(0);
    await expect(campoTitulo(page)).toHaveAttribute("aria-expanded", "false");

    // Control: con 3 letras sí aparece
    await campoTitulo(page).fill("com");
    await expect(listaSugerencias(page)).toBeVisible();
    await expect(campoTitulo(page)).toHaveAttribute("aria-expanded", "true");
  });

  test("sugiere comunes y ya usadas; ↓ y Enter llenan el título y la etiqueta sin agregar la tarea", async ({ page }) => {
    await campoTitulo(page).fill("com");
    const comprarPan = listaSugerencias(page).getByRole("option", { name: HECHA_DE_ANA, exact: true });
    await expect(comprarPan).toContainText("Ya la usaste");
    await expect(listaSugerencias(page).getByRole("option", { name: "Comprar leche" })).toContainText("Común");
    await expect(page.getByRole("status").filter({ hasText: "sugerencia" })).toHaveText(/^\d+ sugerencias?$/);

    // Nada está resaltado hasta presionar ↓
    await expect(listaSugerencias(page).getByRole("option", { selected: true })).toHaveCount(0);
    await campoTitulo(page).press("ArrowDown");
    await expect(comprarPan).toHaveAttribute("aria-selected", "true");
    await campoTitulo(page).press("Enter");

    await expect(campoTitulo(page)).toHaveValue(HECHA_DE_ANA);
    await expect(campoTitulo(page)).toBeFocused();
    await expect(listaSugerencias(page)).toHaveCount(0);
    await expect(page.getByRole("checkbox", { name: "casa" })).toBeChecked();
    await expect(page.getByRole("status").filter({ hasText: "Se llenó" })).toHaveText(
      `Se llenó "${HECHA_DE_ANA}" con la etiqueta casa`,
    );
    // Elegir no agrega: sigue habiendo una sola "Comprar pan"
    await expect(page.getByRole("checkbox", { name: HECHA_DE_ANA, exact: true })).toHaveCount(1);
  });

  test("encuentra sin acentos ni mayúsculas, en cualquier orden y con errores de tipeo", async ({ page }) => {
    const casos = [
      { busqueda: "REUNION", encuentra: "Preparar la reunión" },
      { busqueda: "pan comprar", encuentra: HECHA_DE_ANA },
      { busqueda: "leceh", encuentra: "Comprar leche" },
      { busqueda: "matematicas", encuentra: "Hacer la tarea de matemáticas" },
    ];
    for (const caso of casos) {
      await campoTitulo(page).fill(caso.busqueda);
      await expect(listaSugerencias(page).getByRole("option", { name: caso.encuentra, exact: true })).toBeVisible();
    }
  });

  test("no sugiere las tareas que ya están pendientes", async ({ page }) => {
    // Control: la común que empieza igual sí aparece
    await campoTitulo(page).fill("estudiar");
    await expect(listaSugerencias(page).getByRole("option", { name: "Estudiar para el examen" })).toBeVisible();
    await expect(listaSugerencias(page).getByRole("option", { name: PENDIENTES_DE_EJEMPLO.ana })).toHaveCount(0);

    await campoTitulo(page).fill("estudiar java");
    await expect(listaSugerencias(page)).toHaveCount(0);
    await expect(page.getByRole("status").filter({ hasText: "sugerencias" })).toHaveText("Sin sugerencias");
  });

  test("un clic en una sugerencia sin etiqueta solo llena el título", async ({ page }) => {
    await campoTitulo(page).fill("gimnasio");
    await listaSugerencias(page).getByRole("option", { name: "Ir al gimnasio" }).click();
    await expect(campoTitulo(page)).toHaveValue("Ir al gimnasio");
    await expect(campoTitulo(page)).toBeFocused();
    await expect(page.getByRole("group", { name: "Etiquetas" }).getByRole("checkbox", { checked: true })).toHaveCount(0);
  });

  test("Esc cierra la lista y Enter sin elegir agrega lo escrito; después no deja repetirla", async ({ page }) => {
    try {
      await campoTitulo(page).fill(HECHA_DE_ANA);
      await expect(listaSugerencias(page)).toBeVisible();
      await campoTitulo(page).press("Escape");
      await expect(listaSugerencias(page)).toHaveCount(0);
      await expect(campoTitulo(page)).toHaveValue(HECHA_DE_ANA);

      // Con la lista abierta y nada resaltado, Enter agrega lo escrito
      await campoTitulo(page).fill("");
      await campoTitulo(page).fill(HECHA_DE_ANA);
      await expect(listaSugerencias(page)).toBeVisible();
      await campoTitulo(page).press("Enter");
      await expect(page.getByRole("checkbox", { name: HECHA_DE_ANA, exact: true })).toHaveCount(2);

      // Ya la tiene pendiente: con otras mayúsculas y espacios tampoco se puede
      await campoTitulo(page).fill("  comprar   PAN ");
      await campoTitulo(page).press("Enter");
      await expect(page.getByRole("alert")).toHaveText("Ya tienes una tarea pendiente con ese título.");
      await expect(campoTitulo(page)).toHaveAttribute("aria-invalid", "true");
      await expect(campoTitulo(page)).toBeFocused();
      await expect(page.getByRole("checkbox", { name: HECHA_DE_ANA, exact: true })).toHaveCount(2);

      // Y ya no aparece como sugerencia
      await campoTitulo(page).fill("comprar");
      await expect(listaSugerencias(page).getByRole("option", { name: "Comprar leche" })).toBeVisible();
      await expect(listaSugerencias(page).getByRole("option", { name: HECHA_DE_ANA, exact: true })).toHaveCount(0);
    } finally {
      await borrarPendientesDeAna(page, HECHA_DE_ANA);
    }
  });

  test("con las sugerencias abiertas no hay problemas de accesibilidad detectables (axe)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await campoTitulo(page).fill("pagar");
    await campoTitulo(page).press("ArrowDown");
    await expect(listaSugerencias(page).getByRole("option", { selected: true })).toHaveCount(1);
    const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(resultado.violations).toEqual([]);
  });
});
