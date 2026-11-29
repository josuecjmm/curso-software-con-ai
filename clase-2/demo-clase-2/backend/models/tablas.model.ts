import type { DatabaseSync } from "node:sqlite";
import { TABLAS_VISIBLES } from "../constants/db.ts";
import type { TablaBaseDeDatos, ValorCelda } from "../types/api.types.ts";
import type { ColumnaFila } from "../types/db.types.ts";

/**
 * Lee las tablas del panel "La base de datos en vivo" tal como están guardadas. Solo para la clase.
 * @param db - Conexión a SQLite.
 */
export function listarTablas(db: DatabaseSync): TablaBaseDeDatos[] {
  return TABLAS_VISIBLES.map((nombre) => ({
    nombre,
    columnas: (db.prepare(`PRAGMA table_info(${nombre})`).all() as ColumnaFila[]).map((columna) => columna.name),
    filas: db.prepare(`SELECT * FROM ${nombre}`).all() as Record<string, ValorCelda>[],
  }));
}
