import { TEXTOS } from "../constants/textos.ts";
import type { NuevoUsuarioInput, Usuario } from "../types/api.types.ts";
import { pedir } from "./client.ts";

/** Trae todos los usuarios (`GET /api/usuarios`). */
export function fetchUsuarios(): Promise<Usuario[]> {
  return pedir<Usuario[]>("/usuarios");
}

/**
 * Crea un usuario (`POST /api/usuarios`).
 * @param datos - Nombre, apellido (o `null`) y email.
 * @throws Con el mensaje del servidor (nombre vacío, email inválido o repetido…).
 */
export function crearUsuario(datos: NuevoUsuarioInput): Promise<Usuario> {
  return pedir<Usuario>("/usuarios", { metodo: "POST", cuerpo: datos }, TEXTOS.NO_SE_PUDO_CREAR_USUARIO);
}
