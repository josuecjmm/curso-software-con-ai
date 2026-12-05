import { TEXTOS } from "../../constants/textos.ts";
import type { SugerenciasTareaProps } from "../../types/components.types.ts";
import { OpcionSugerencia } from "./OpcionSugerencia.tsx";

/** La lista desplegable (listbox) con las sugerencias del campo "Nueva tarea". */
export function SugerenciasTarea({
  id,
  sugerencias,
  terminos,
  indiceActivo,
  idOpcion,
  onElegir,
  onResaltar,
}: SugerenciasTareaProps) {
  return (
    <ul id={id} role="listbox" aria-label={TEXTOS.SUGERENCIAS_TAREA} className="lista-sugerencias">
      {sugerencias.map((sugerencia, indice) => (
        <OpcionSugerencia
          key={sugerencia.titulo}
          id={idOpcion(indice)}
          sugerencia={sugerencia}
          terminos={terminos}
          activa={indice === indiceActivo}
          onElegir={() => onElegir(sugerencia)}
          onResaltar={() => onResaltar(indice)}
        />
      ))}
    </ul>
  );
}
