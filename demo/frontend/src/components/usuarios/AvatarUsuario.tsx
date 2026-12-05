import { COLORES_AVATAR } from "../../constants/usuarios.ts";
import { inicialesUsuario } from "../../lib/usuarios.ts";
import type { AvatarUsuarioProps } from "../../types/components.types.ts";

/** Círculo con las iniciales del usuario. Es decorativo: el nombre ya está escrito al lado. */
export function AvatarUsuario({ usuario }: AvatarUsuarioProps) {
  const color = COLORES_AVATAR[(usuario.id - 1) % COLORES_AVATAR.length];
  return (
    <span className="avatar-usuario" style={{ background: color }} aria-hidden="true">
      {inicialesUsuario(usuario)}
    </span>
  );
}
