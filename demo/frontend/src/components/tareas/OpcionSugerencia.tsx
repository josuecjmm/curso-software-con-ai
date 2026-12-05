import { ORIGEN_SUGERENCIA } from "../../constants/textos.ts";
import type { OpcionSugerenciaProps } from "../../types/components.types.ts";
import { TextoResaltado } from "../ui/TextoResaltado.tsx";

/** Una sugerencia en la lista de "Nueva tarea": el título (con lo que coincide resaltado), su etiqueta y de dónde viene. */
export function OpcionSugerencia({ id, sugerencia, terminos, activa, onElegir, onResaltar }: OpcionSugerenciaProps) {
  const origen = ORIGEN_SUGERENCIA[sugerencia.origen];
  return (
    <li
      id={id}
      role="option"
      aria-selected={activa}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={`${id}-detalle`}
      className={activa ? "opcion-sugerencia activa" : "opcion-sugerencia"}
      // Sin esto, el clic le quita el foco al campo antes de elegir.
      onMouseDown={(evento) => evento.preventDefault()}
      onClick={onElegir}
      onMouseMove={onResaltar}
    >
      <span id={`${id}-titulo`} className="opcion-sugerencia-titulo">
        <TextoResaltado texto={sugerencia.titulo} terminos={terminos} />
      </span>
      <span id={`${id}-detalle`} className="opcion-sugerencia-detalle">
        {sugerencia.etiquetas.map((etiqueta) => (
          <span key={etiqueta} className="etiqueta-sugerida">{etiqueta}</span>
        ))}
        <span className="origen-sugerencia">{origen}</span>
      </span>
    </li>
  );
}
