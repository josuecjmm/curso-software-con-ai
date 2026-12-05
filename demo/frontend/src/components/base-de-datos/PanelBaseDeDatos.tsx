import { useTablasDb } from "../../hooks/useTablasDb.ts";
import type { PanelBaseDeDatosProps } from "../../types/components.types.ts";

/**
 * Muestra las tablas de SQLite tal cual están guardadas. Cada vez que la app cambia algo,
 * `version` sube, el panel se vuelve a cargar y las filas nuevas o modificadas se iluminan.
 */
export function PanelBaseDeDatos({ version }: PanelBaseDeDatosProps) {
  const tablas = useTablasDb(version);

  return (
    <aside className="panel-db" aria-labelledby="titulo-db">
      <h2 id="titulo-db">🗄️ La base de datos en vivo</h2>
      <p className="nota">Así se guardan tus tareas en SQLite. Agrega, marca o borra una y mira qué fila cambia.</p>
      {tablas.map((tabla) => (
        <div className="tabla-envoltura" key={tabla.nombre} role="region" aria-label={`Tabla ${tabla.nombre}`} tabIndex={0}>
          <table>
            <caption>{tabla.nombre}</caption>
            <thead>
              <tr>
                {tabla.columnas.map((columna) => (
                  <th key={columna} scope="col">
                    {columna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabla.filas.map((fila, posicion) => (
                <tr key={posicion} className={fila.cambio ? "cambio" : undefined}>
                  {tabla.columnas.map((columna) => (
                    <td key={columna}>{String(fila.datos[columna])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </aside>
  );
}
