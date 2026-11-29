import { sinTareasConFiltro, TEXTOS } from "../../constants/textos.ts";
import type { ListaTareasProps } from "../../types/components.types.ts";
import { TareaItem } from "./TareaItem.tsx";

/** La lista de tareas, con sus estados: cargando, vacía o con tareas. */
export function ListaTareas({ tareas, filtro, cargando, onAlternar, onBorrar }: ListaTareasProps) {
  if (cargando) return <p className="vacio">{TEXTOS.CARGANDO}</p>;

  if (tareas.length === 0) {
    return <p className="vacio">{filtro === "todas" ? TEXTOS.SIN_TAREAS : sinTareasConFiltro(filtro)}</p>;
  }

  return (
    <ul id="lista" className="lista" aria-label={`Tareas (${filtro})`}>
      {tareas.map((tarea) => (
        <TareaItem key={tarea.id} tarea={tarea} onAlternar={onAlternar} onBorrar={onBorrar} />
      ))}
    </ul>
  );
}
