import { ETIQUETA_MOTIVO, TEXTOS } from "../../constants/textos.ts";
import { nombreCompleto } from "../../lib/usuarios.ts";
import type { OpcionUsuarioProps } from "../../types/components.types.ts";
import { TextoResaltado } from "../ui/TextoResaltado.tsx";
import { AvatarUsuario } from "./AvatarUsuario.tsx";

/**
 * Un usuario en la lista del buscador: avatar, nombre y email (con lo que coincide resaltado),
 * por qué coincidió y un ✓ si es el usuario actual.
 */
export function OpcionUsuario({ id, resultado, terminos, activa, esActual, onElegir, onResaltar }: OpcionUsuarioProps) {
  const { usuario, motivo } = resultado;
  const etiquetaMotivo = ETIQUETA_MOTIVO[motivo];
  return (
    <li
      id={id}
      role="option"
      aria-selected={activa}
      aria-labelledby={`${id}-nombre`}
      aria-describedby={`${id}-detalle`}
      className={activa ? "opcion-usuario activa" : "opcion-usuario"}
      // Sin esto, el clic le quita el foco al buscador antes de elegir.
      onMouseDown={(evento) => evento.preventDefault()}
      onClick={onElegir}
      onMouseMove={onResaltar}
    >
      <AvatarUsuario usuario={usuario} />
      <span className="opcion-usuario-textos">
        <span id={`${id}-nombre`} className="opcion-usuario-nombre">
          <TextoResaltado texto={nombreCompleto(usuario)} terminos={terminos} />
          {esActual && <span className="solo-lector"> {TEXTOS.USUARIO_ACTUAL}</span>}
        </span>
        <span id={`${id}-detalle`} className="opcion-usuario-email">
          <TextoResaltado texto={usuario.email} terminos={terminos} />
          {etiquetaMotivo && <span className="solo-lector">, {etiquetaMotivo}</span>}
        </span>
      </span>
      <span className="opcion-usuario-lado" aria-hidden="true">
        {etiquetaMotivo && <span className={`motivo-coincidencia ${motivo}`}>{etiquetaMotivo}</span>}
        {esActual && <span className="marca-actual">✓</span>}
      </span>
    </li>
  );
}
