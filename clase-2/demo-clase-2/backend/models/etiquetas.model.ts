import type { DatabaseSync } from "node:sqlite";
import type { Etiqueta } from "../types/api.types.ts";
import type { EtiquetaFila } from "../types/db.types.ts";

/**
 * Lista todas las etiquetas, en orden alfabético.
 * @param db - Conexión a SQLite.
 */
export function listarEtiquetas(db: DatabaseSync): Etiqueta[] {
  return db.prepare("SELECT id, nombre, color FROM etiquetas ORDER BY nombre").all() as EtiquetaFila[];
}
