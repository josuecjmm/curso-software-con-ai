// Arranca el servidor HTTP. Node ejecuta TypeScript directamente: no hay paso de compilación.
// Uso: npm run dev   (se reinicia solo cuando cambias el código, gracias a node --watch)
import { crearApp } from "./app.ts";
import { PUERTO_POR_DEFECTO } from "./constants/http.ts";
import { abrirDb, DB_FILE } from "./database/db.ts";
import { migrar } from "./database/migrate.ts";
import { reiniciar } from "./database/reset.ts";

// Las pruebas piden una base de datos limpia en cada corrida.
if (process.env.DB_RESET === "1") reiniciar({ silencioso: true });

const db = abrirDb();
migrar(db, { silencioso: true }); // por si hay migraciones nuevas

const puerto = Number(process.env.API_PORT ?? PUERTO_POR_DEFECTO);
crearApp(db).listen(puerto, () => {
  console.log(`\n🚀 API lista en http://localhost:${puerto}/api/salud`);
  console.log(`🗄️  Base de datos: ${DB_FILE}\n`);
});
