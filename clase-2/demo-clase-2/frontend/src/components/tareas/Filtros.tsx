import { FILTROS } from "../../constants/tareas.ts";
import type { FiltrosProps } from "../../types/components.types.ts";

/** Botones Todas · Pendientes · Hechas, cada uno con su cantidad. `aria-pressed` marca el elegido. */
export function Filtros({ filtro, onCambiar, conteo }: FiltrosProps) {
  return (
    <div className="filtros" role="group" aria-label="Filtrar tareas">
      {FILTROS.map((opcion) => (
        <button key={opcion.valor} type="button" aria-pressed={filtro === opcion.valor} onClick={() => onCambiar(opcion.valor)}>
          {opcion.texto} <span className="cuenta">{conteo[opcion.valor]}</span>
        </button>
      ))}
    </div>
  );
}
