import { ICONOS_PRIORIDAD } from "../../constants/tareas.ts";
import { eliminarTareaEtiqueta } from "../../constants/textos.ts";
import { variableColor } from "../../lib/estilos.ts";
import type { TareaItemProps } from "../../types/components.types.ts";

/** Una tarea: casilla para marcarla, prioridad, etiquetas y botón para borrarla. */
export function TareaItem({ tarea, onAlternar, onBorrar }: TareaItemProps) {
  const idCasilla = `tarea-${tarea.id}`;
  return (
    <li className={tarea.hecha ? "tarea hecha" : "tarea"}>
      <input id={idCasilla} type="checkbox" checked={tarea.hecha} onChange={() => onAlternar(tarea)} />
      <label htmlFor={idCasilla} className="titulo-tarea">
        {tarea.titulo}
      </label>

      <span className={`prioridad ${tarea.prioridad}`}>
        <span aria-hidden="true">{ICONOS_PRIORIDAD[tarea.prioridad]} </span>
        Prioridad {tarea.prioridad}
      </span>

      {tarea.etiquetas.length > 0 && (
        <ul className="chips" aria-label="Etiquetas">
          {tarea.etiquetas.map((etiqueta) => (
            <li key={etiqueta.id} className="chip" style={variableColor(etiqueta.color)}>
              {etiqueta.nombre}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="borrar"
        onClick={() => onBorrar(tarea)}
        aria-label={eliminarTareaEtiqueta(tarea.titulo)}
        title="Eliminar"
      >
        🗑️
      </button>
    </li>
  );
}
