// Pruebas del frontend: Playwright abre un navegador de verdad y usa la app como una persona:
// escribe, hace clic, y revisa lo que aparece en pantalla.
// Buscamos los elementos por su ROL y su NOMBRE accesible (getByRole, getByLabel):
// si una prueba encuentra el botón, un lector de pantalla también.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { EMAIL_DE_ANA, emailUnico } from "./constantes.ts";

/**
 * Un título que no se repite entre pruebas, para que no choquen.
 * @param texto - Inicio del título.
 */
function tituloUnico(texto: string): string {
  return `${texto} ${Date.now().toString().slice(-5)}`;
}

/**
 * El formulario "Nuevo usuario", para buscar dentro de él sin chocar con el de tareas.
 * @param page - La página.
 */
function formularioUsuario(page: Page) {
  return page.getByRole("form", { name: "Formulario para agregar usuarios" });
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
  await page.getByRole("combobox", { name: "Usuario" }).selectOption({ label: "Luis" });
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

    // Aparece en el selector y queda elegido, con su lista vacía
    const selector = page.getByRole("combobox", { name: "Usuario" });
    await expect(selector.getByRole("option", { name: `${nombre} Gómez` })).toHaveCount(1);
    await expect(selector.locator("option:checked")).toHaveText(`${nombre} Gómez`);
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
  });

  test("el usuario nuevo sigue en el selector al volver a Ana", async ({ page }) => {
    const nombre = tituloUnico("Sin apellido");
    const formulario = formularioUsuario(page);
    await formulario.getByLabel("Nombre").fill(nombre);
    await formulario.getByLabel("Email").fill(emailUnico("sinapellido"));
    await formulario.getByLabel("Email").press("Enter");
    await expect(page.getByRole("heading", { name: `Tareas de ${nombre}` })).toBeVisible();

    const selector = page.getByRole("combobox", { name: "Usuario" });
    await selector.selectOption({ label: "Ana" });
    await expect(page.getByRole("heading", { name: "Tareas de Ana" })).toBeVisible();
    await expect(selector.getByRole("option", { name: nombre })).toHaveCount(1);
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
