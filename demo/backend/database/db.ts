// Conexión a la base de datos SQLite.
// SQLite guarda TODA la base de datos en un solo archivo: backend/database/mis-tareas.db
// Usamos "node:sqlite", que viene incluido en Node.js (no hay que instalar nada).
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { ARCHIVO_DB_POR_DEFECTO } from "../constants/db.ts";

// Las pruebas usan otro archivo (DB_FILE=database/test.db) para no tocar tus datos.
export const DB_FILE = process.env.DB_FILE
  ? path.resolve(process.env.DB_FILE)
  : path.join(import.meta.dirname, ARCHIVO_DB_POR_DEFECTO);

/** Abre la base de datos y activa la revisión de llaves foráneas (SQLite no lo hace sola). */
export function abrirDb(): DatabaseSync {
  const db = new DatabaseSync(DB_FILE);
  db.exec("PRAGMA foreign_keys = ON;");
  return db;
}

/** Dice si el archivo se está ejecutando directo (`node database/seed.ts`) y no importado por otro. */
export function seEjecutaDirecto(urlDelModulo: string): boolean {
  return process.argv[1] !== undefined && path.resolve(process.argv[1]) === new URL(urlDelModulo).pathname;
}
