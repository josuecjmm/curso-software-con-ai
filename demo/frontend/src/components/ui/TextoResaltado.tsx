import { fragmentosResaltados } from "../../lib/usuarios.ts";
import type { TextoResaltadoProps } from "../../types/components.types.ts";

/** Muestra el texto con las letras que coinciden con la búsqueda resaltadas en amarillo. */
export function TextoResaltado({ texto, terminos }: TextoResaltadoProps) {
  return (
    <>
      {fragmentosResaltados(texto, terminos).map((fragmento, indice) =>
        fragmento.resaltado ? <mark key={indice}>{fragmento.texto}</mark> : <span key={indice}>{fragmento.texto}</span>,
      )}
    </>
  );
}
