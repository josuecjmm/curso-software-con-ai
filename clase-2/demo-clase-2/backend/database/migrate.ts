// Corredor de migraciones.
//
// Una migración es un archivo .sql con un cambio a la estructura de la base de datos.
// Cada archivo tiene dos partes:
//   -- up    → cómo aplicar el cambio
//   -- down  → cómo deshacerlo
//
// La tabla "migraciones" recuerda cuáles ya se aplicaron, así cada cambio corre UNA sola vez,
// en orden, y en todas las computadoras (la tuya, la de tu compañero, producción) queda igual.
//
// Uso (desde backend/):
//   npm run db:migrate    aplica las migraciones pendientes
//   npm run db:rollback   deshace la última migración
//   npm run db:status     muestra cuáles están aplicadas
import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { SEPARADOR_MIGRACION_PATTERN } from "../constants/regex.ts";
import { enTransaccion } from "../lib/transaccion.ts";
import type { MigracionFila } from "../types/db.types.ts";
import type { Migracion, OpcionesScript } from "../types/migraciones.types.ts";
import { abrirDb, DB_FILE, seEjecutaDirecto } from "./db.ts";

const CARPETA_MIGRACIONES = path.join(import.meta.dirname, "migrations");

/** Lee los archivos .sql en orden y separa la parte `-- up` de la parte `-- down`. */
function leerMigraciones(): Migracion[] {
  return fs
    .readdirSync(CARPETA_MIGRACIONES)
    .filter((archivo) => archivo.endsWith(".sql"))
    .sort()
    .map((archivo) => {
      const texto = fs.readFileSync(path.join(CARPETA_MIGRACIONES, archivo), "utf8");
      const [, up = "", down = ""] = texto.split(SEPARADOR_MIGRACION_PATTERN);
      return { nombre: archivo, up: up.trim(), down: down.trim() };
    });
}

/** Crea la tabla `migraciones` si todavía no existe. */
function prepararTabla(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS migraciones (
      nombre      TEXT PRIMARY KEY,
      aplicada_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

/** Nombres de las migraciones que ya corrieron. */
function aplicadas(db: DatabaseSync): Set<string> {
  const filas = db.prepare("SELECT nombre FROM migraciones").all() as MigracionFila[];
  return new Set(filas.map((fila) => fila.nombre));
}

/**
 * Aplica, en orden, las migraciones que faltan. Cada una en su transacción.
 * @param db - Conexión a SQLite.
 * @returns Cuántas aplicó.
 */
export function migrar(db: DatabaseSync, { silencioso = false }: OpcionesScript = {}): number {
  prepararTabla(db);
  const hechas = aplicadas(db);
  const pendientes = leerMigraciones().filter((migracion) => !hechas.has(migracion.nombre));

  for (const migracion of pendientes) {
    enTransaccion(db, () => {
      db.exec(migracion.up);
      db.prepare("INSERT INTO migraciones (nombre) VALUES (?)").run(migracion.nombre);
    });
    if (!silencioso) console.log(`  ✅ aplicada   ${migracion.nombre}`);
  }
  if (!silencioso && pendientes.length === 0) console.log("  👍 No hay migraciones pendientes.");
  return pendientes.length;
}

/**
 * Deshace la última migración aplicada, usando su parte `-- down`.
 * @param db - Conexión a SQLite.
 * @throws Si la migración no tiene `-- down`.
 */
export function revertir(db: DatabaseSync): void {
  prepararTabla(db);
  const ultima = db.prepare("SELECT nombre FROM migraciones ORDER BY nombre DESC LIMIT 1").get() as
    | MigracionFila
    | undefined;
  if (!ultima) {
    console.log("  🤷 No hay migraciones para deshacer.");
    return;
  }

  const migracion = leerMigraciones().find((candidata) => candidata.nombre === ultima.nombre);
  if (!migracion?.down) throw new Error(`La migración ${ultima.nombre} no tiene sección "-- down".`);

  enTransaccion(db, () => {
    db.exec(migracion.down);
    db.prepare("DELETE FROM migraciones WHERE nombre = ?").run(migracion.nombre);
  });
  console.log(`  ↩️  revertida  ${migracion.nombre}`);
}

/** Imprime cada migración con ✅ (aplicada) o ⏳ (pendiente). */
export function estado(db: DatabaseSync): void {
  prepararTabla(db);
  const hechas = aplicadas(db);
  for (const migracion of leerMigraciones()) {
    console.log(`  ${hechas.has(migracion.nombre) ? "✅" : "⏳"} ${migracion.nombre}`);
  }
}

if (seEjecutaDirecto(import.meta.url)) {
  const accion = process.argv[2] ?? "up";
  const db = abrirDb();
  console.log(`\n🗄️  ${path.relative(process.cwd(), DB_FILE)}  →  ${accion}\n`);
  if (accion === "up") migrar(db);
  else if (accion === "down") revertir(db);
  else if (accion === "status") estado(db);
  else console.error(`Acción desconocida: ${accion} (usa up, down o status)`);
  console.log();
  db.close();
}
