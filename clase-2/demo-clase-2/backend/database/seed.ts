// Datos de ejemplo ("semilla") para tener algo que ver desde el primer momento.
// Uso (desde backend/): npm run db:seed
import type { DatabaseSync } from "node:sqlite";
import { abrirDb, seEjecutaDirecto } from "./db.ts";

/**
 * Borra los datos y carga 2 usuarios, 4 etiquetas, 5 tareas y 4 comentarios. Los ids siempre quedan iguales.
 * @param db - Conexión a SQLite, con las migraciones ya aplicadas.
 */
export function sembrar(db: DatabaseSync): void {
  db.exec(`
    DELETE FROM comentarios;
    DELETE FROM tarea_etiquetas;
    DELETE FROM tareas;
    DELETE FROM etiquetas;
    DELETE FROM usuarios;
    DELETE FROM sqlite_sequence;  -- reinicia los contadores de id
  `);

  const usuario = db.prepare("INSERT INTO usuarios (nombre, email) VALUES (?, ?)");
  usuario.run("Ana", "ana@ejemplo.com");   // id 1
  usuario.run("Luis", "luis@ejemplo.com"); // id 2

  const etiqueta = db.prepare("INSERT INTO etiquetas (nombre, color) VALUES (?, ?)");
  etiqueta.run("casa", "#7fd6a6");    // id 1
  etiqueta.run("trabajo", "#64b5f6"); // id 2
  etiqueta.run("estudio", "#fdd98c"); // id 3
  etiqueta.run("urgente", "#f2666a"); // id 4

  const tarea = db.prepare("INSERT INTO tareas (usuario_id, titulo, hecha, prioridad) VALUES (?, ?, ?, ?)");
  tarea.run(1, "Comprar pan", 1, "baja");               // id 1
  tarea.run(1, "Estudiar JavaScript", 0, "alta");       // id 2
  tarea.run(1, "Preparar la presentación", 0, "media"); // id 3
  tarea.run(2, "Pagar el internet", 0, "alta");         // id 4
  tarea.run(2, "Llamar a mamá", 0, "media");            // id 5

  const enlace = db.prepare("INSERT INTO tarea_etiquetas (tarea_id, etiqueta_id) VALUES (?, ?)");
  enlace.run(1, 1); // Comprar pan → casa
  enlace.run(2, 3); // Estudiar JavaScript → estudio
  enlace.run(3, 2); // Preparar la presentación → trabajo
  enlace.run(3, 4); //                          → urgente
  enlace.run(4, 1); // Pagar el internet → casa
  enlace.run(4, 4); //                   → urgente

  const comentario = db.prepare("INSERT INTO comentarios (tarea_id, texto) VALUES (?, ?)");
  comentario.run(2, "Empezar por el capítulo de funciones.");       // id 1
  comentario.run(2, "Practicar con los ejercicios del curso.");     // id 2
  comentario.run(3, "Pedirle a Luis los datos del último trimestre."); // id 3
  comentario.run(4, "Vence el día 5 de cada mes.");                 // id 4
}

if (seEjecutaDirecto(import.meta.url)) {
  const db = abrirDb();
  sembrar(db);
  db.close();
  console.log("\n🌱 Datos de ejemplo cargados: 2 usuarios, 4 etiquetas, 5 tareas, 4 comentarios.\n");
}
