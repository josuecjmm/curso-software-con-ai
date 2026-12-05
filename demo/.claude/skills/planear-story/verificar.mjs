// Revisa una página de planeación en un navegador sin ventana: errores de JavaScript, axe y una captura.
// Uso (desde cualquier carpeta): node demo/.claude/skills/planear-story/verificar.mjs <pagina.html> [captura.png]
// Usa el Playwright y el axe que ya instala demo/ (npm install).
import path from "node:path";
import { pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "@playwright/test";

const [rutaPagina, rutaCaptura] = process.argv.slice(2);
if (!rutaPagina) {
  console.error("Uso: node verificar.mjs <pagina.html> [captura.png]");
  process.exit(1);
}

const navegador = await chromium.launch();
const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
const pagina = await contexto.newPage();
await pagina.emulateMedia({ reducedMotion: "reduce" }); // axe mide los colores finales, no una animación a medias

const errores = [];
pagina.on("pageerror", (error) => errores.push(error.message));
pagina.on("console", (mensaje) => {
  if (mensaje.type() === "error") errores.push(mensaje.text());
});

await pagina.goto(pathToFileURL(path.resolve(rutaPagina)).href);
const resultado = await new AxeBuilder({ page: pagina }).withTags(["wcag2a", "wcag2aa"]).analyze();
if (rutaCaptura) await pagina.screenshot({ path: rutaCaptura, fullPage: true });
await navegador.close();

console.log(errores.length ? `❌ Errores de JavaScript:\n${errores.join("\n")}` : "✅ Sin errores de JavaScript");
if (resultado.violations.length === 0) {
  console.log("✅ axe: sin problemas de accesibilidad");
} else {
  console.log("❌ axe:");
  for (const violacion of resultado.violations) {
    const lugares = violacion.nodes.slice(0, 3).map((nodo) => nodo.target.join(" ")).join(" | ");
    console.log(`  ${violacion.id} (${violacion.nodes.length}): ${violacion.help} → ${lugares}`);
  }
}
if (rutaCaptura) console.log(`📸 Captura: ${rutaCaptura}`);
process.exitCode = errores.length || resultado.violations.length ? 1 : 0;
