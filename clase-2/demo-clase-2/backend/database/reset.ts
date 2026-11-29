// Borra la base de datos y la vuelve a crear desde cero: migraciones + datos de ejemplo.
// Uso (desde backend/): npm run db:reset
import fs from "node:fs";
import path from "node:path";
import type { OpcionesScript } from "../types/migraciones.types.ts";
import { abrirDb, DB_FILE, seEjecutaDirecto } from "./db.ts";
import { migrar } from "./migrate.ts";
import { sembrar } from "./seed.ts";

/** Archivos que SQLite crea junto a la base de datos. */
const SUFIJOS_DE_ARCHIVO = ["", "-wal", "-shm", "-journal"];

/** Borra el archivo de la base de datos, aplica todas las migraciones y carga los datos de ejemplo. */
export function reiniciar({ silencioso = false }: OpcionesScript = {}): void {
  for (const sufijo of SUFIJOS_DE_ARCHIVO) fs.rmSync(DB_FILE + sufijo, { force: true });
  const db = abrirDb();
  migrar(db, { silencioso });
  sembrar(db);
  db.close();
}

if (seEjecutaDirecto(import.meta.url)) {
  console.log(`\n🧹 Reiniciando ${path.relative(process.cwd(), DB_FILE)}\n`);
  reiniciar();
  console.log("\n🌱 Lista: tablas creadas y datos de ejemplo cargados.\n");
}
