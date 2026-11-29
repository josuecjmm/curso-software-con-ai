import type { DatabaseSync } from "node:sqlite";

/**
 * Corre varias escrituras como una sola: si algo falla, se deshace todo y no queda nada a medias.
 * @param db - Conexión a SQLite.
 * @param trabajo - Las escrituras.
 * @returns Lo que devuelva `trabajo`.
 * @throws El mismo error de `trabajo`, después de deshacer los cambios.
 */
export function enTransaccion<Resultado>(db: DatabaseSync, trabajo: () => Resultado): Resultado {
  db.exec("BEGIN");
  try {
    const resultado = trabajo();
    db.exec("COMMIT");
    return resultado;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
