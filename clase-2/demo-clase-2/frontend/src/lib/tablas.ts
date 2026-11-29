// Lógica del panel "La base de datos en vivo": saber qué filas cambiaron.
import type { TablaBaseDeDatos } from "../types/api.types.ts";
import type { TablaVisible } from "../types/db.types.ts";

/**
 * Una "huella" por fila (tabla + valores), para comparar dos lecturas.
 * @param tablas - Tablas tal como las responde la API.
 */
export function huellasDeFilas(tablas: TablaBaseDeDatos[]): Set<string> {
  return new Set(tablas.flatMap((tabla) => tabla.filas.map((fila) => tabla.nombre + JSON.stringify(fila))));
}

/**
 * Marca las filas que no estaban en la lectura anterior.
 * @param tablas - Lectura nueva.
 * @param anteriores - Huellas de la lectura anterior, o `null` la primera vez (nada se marca).
 */
export function marcarCambios(tablas: TablaBaseDeDatos[], anteriores: Set<string> | null): TablaVisible[] {
  return tablas.map((tabla) => ({
    nombre: tabla.nombre,
    columnas: tabla.columnas,
    filas: tabla.filas.map((fila) => ({
      datos: fila,
      cambio: anteriores !== null && !anteriores.has(tabla.nombre + JSON.stringify(fila)),
    })),
  }));
}
