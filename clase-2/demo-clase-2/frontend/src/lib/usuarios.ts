import type { Usuario } from "../types/api.types.ts";

/**
 * Nombre para mostrar: "Marta Gómez", o solo "Ana" si no tiene apellido.
 * @param usuario - El usuario.
 */
export function nombreCompleto(usuario: Pick<Usuario, "nombre" | "apellido">): string {
  return usuario.apellido ? `${usuario.nombre} ${usuario.apellido}` : usuario.nombre;
}
