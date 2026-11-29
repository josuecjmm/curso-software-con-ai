// Muestra cómo se ve la base de datos por dentro: tablas, filas y consultas con JOIN.
// Uso (desde backend/): npm run db:explorar
import { abrirDb } from "./db.ts";

const db = abrirDb();

/** Imprime un título en negrita y color. */
function titulo(texto: string): void {
  console.log(`\n\x1b[1m\x1b[35m${texto}\x1b[0m`);
}

/** Imprime una nota en gris. */
function nota(texto: string): void {
  console.log(`\x1b[2m${texto}\x1b[0m`);
}

titulo("📋 TABLAS");
for (const tabla of ["usuarios", "tareas", "etiquetas", "tarea_etiquetas", "comentarios"]) {
  titulo(`  ${tabla}`);
  console.table(db.prepare(`SELECT * FROM ${tabla}`).all());
}

titulo("🔗 JOIN: cada tarea con el nombre de su dueño (uno a muchos)");
nota("   SELECT usuarios.nombre, tareas.titulo FROM tareas JOIN usuarios ON usuarios.id = tareas.usuario_id");
console.table(
  db.prepare(`
    SELECT usuarios.nombre AS dueño, tareas.titulo, tareas.hecha, tareas.prioridad
    FROM tareas
    JOIN usuarios ON usuarios.id = tareas.usuario_id
    ORDER BY usuarios.nombre, tareas.id
  `).all(),
);

titulo("🔗 JOIN: tareas con sus etiquetas (muchos a muchos)");
nota("   tareas ⟶ tarea_etiquetas ⟶ etiquetas");
console.table(
  db.prepare(`
    SELECT tareas.titulo, group_concat(etiquetas.nombre, ', ') AS etiquetas
    FROM tareas
    LEFT JOIN tarea_etiquetas ON tarea_etiquetas.tarea_id = tareas.id
    LEFT JOIN etiquetas       ON etiquetas.id = tarea_etiquetas.etiqueta_id
    GROUP BY tareas.id
  `).all(),
);

titulo("📊 GROUP BY: cuántas tareas tiene cada usuario");
console.table(
  db.prepare(`
    SELECT usuarios.nombre,
           count(tareas.id)           AS total,
           sum(tareas.hecha = 0)      AS pendientes,
           sum(tareas.hecha = 1)      AS hechas
    FROM usuarios
    LEFT JOIN tareas ON tareas.usuario_id = usuarios.id
    GROUP BY usuarios.id
  `).all(),
);

titulo("🛡️  La base de datos se protege sola");
const intentos: [descripcion: string, sql: string][] = [
  ["Tarea de un usuario que no existe (llave foránea)", "INSERT INTO tareas (usuario_id, titulo) VALUES (999, 'Fantasma')"],
  ["Email repetido (UNIQUE)", "INSERT INTO usuarios (nombre, email) VALUES ('Otra Ana', 'ana@ejemplo.com')"],
  ["Prioridad inválida (CHECK)", "INSERT INTO tareas (usuario_id, titulo, prioridad) VALUES (1, 'Algo', 'urgentísima')"],
  ["Título vacío (CHECK)", "INSERT INTO tareas (usuario_id, titulo) VALUES (1, '   ')"],
];
for (const [descripcion, sql] of intentos) {
  try {
    db.exec(sql);
    console.log(`  ⚠️  ${descripcion}: se insertó (¡no debería!)`);
  } catch (error) {
    console.log(`  ❌ ${descripcion}\n     \x1b[31m${error instanceof Error ? error.message : String(error)}\x1b[0m`);
  }
}
console.log();
db.close();
