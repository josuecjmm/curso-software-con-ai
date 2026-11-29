// Corre cualquier consulta SQL y muestra el resultado como tabla.
// Uso (desde backend/): npm run db:sql -- "SELECT * FROM tareas WHERE hecha = 0"
import { CONSULTA_DE_LECTURA_PATTERN } from "../constants/regex.ts";
import { abrirDb } from "./db.ts";

const sql = process.argv.slice(2).join(" ").trim();
if (!sql) {
  console.log('Uso: npm run db:sql -- "SELECT * FROM tareas"');
  process.exit(1);
}

const db = abrirDb();
try {
  if (CONSULTA_DE_LECTURA_PATTERN.test(sql)) {
    console.table(db.prepare(sql).all());
  } else {
    const resultado = db.prepare(sql).run();
    console.log(`✅ Filas afectadas: ${resultado.changes}`);
  }
} catch (error) {
  console.error(`❌ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  db.close();
}
