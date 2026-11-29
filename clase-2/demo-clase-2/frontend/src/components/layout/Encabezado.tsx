import { nombreCompleto } from "../../lib/usuarios.ts";
import type { EncabezadoProps } from "../../types/components.types.ts";

/** Barra de arriba: el nombre de la app y el selector de usuario. */
export function Encabezado({ usuarios, usuarioId, onCambiarUsuario }: EncabezadoProps) {
  return (
    <header className="encabezado">
      <h1>✅ Mis Tareas</h1>
      <div className="selector-usuario">
        <label htmlFor="usuario">Usuario</label>
        <select id="usuario" value={usuarioId ?? ""} onChange={(evento) => onCambiarUsuario(Number(evento.target.value))}>
          {usuarios.map((usuario) => (
            <option key={usuario.id} value={usuario.id}>
              {nombreCompleto(usuario)}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}
