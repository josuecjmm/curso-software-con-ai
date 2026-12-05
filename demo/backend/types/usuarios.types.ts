// Tipos internos del backend para los usuarios.
import type { Usuario } from "./api.types.ts";

/** Lo que devuelve el modelo al crear un usuario: el usuario, o por qué no se pudo. */
export type ResultadoCrearUsuario =
  | { tipo: "creado"; usuario: Usuario }
  | { tipo: "email-repetido" };
