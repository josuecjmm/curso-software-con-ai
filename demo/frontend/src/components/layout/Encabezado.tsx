import type { EncabezadoProps } from "../../types/components.types.ts";
import { SelectorUsuario } from "../usuarios/SelectorUsuario.tsx";

/** Barra de arriba: el nombre de la app y el selector de usuario con buscador. */
export function Encabezado({ usuarios, usuarioId, onCambiarUsuario }: EncabezadoProps) {
  return (
    <header className="encabezado">
      <h1>✅ Mis Tareas</h1>
      <SelectorUsuario usuarios={usuarios} usuarioId={usuarioId} onCambiarUsuario={onCambiarUsuario} />
    </header>
  );
}
