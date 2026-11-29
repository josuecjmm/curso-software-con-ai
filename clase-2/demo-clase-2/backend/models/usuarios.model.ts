import type { DatabaseSync } from "node:sqlite";
import { ERROR_UNICO } from "../constants/db.ts";
import type { NuevoUsuarioInput, Usuario } from "../types/api.types.ts";
import type { UsuarioFila } from "../types/db.types.ts";
import type { ResultadoCrearUsuario } from "../types/usuarios.types.ts";

/** Columnas de `usuarios` que responde la API. */
const SELECT_USUARIOS = "SELECT id, nombre, apellido, email FROM usuarios";

/**
 * Lista todos los usuarios, en orden de id.
 * @param db - Conexión a SQLite.
 */
export function listarUsuarios(db: DatabaseSync): Usuario[] {
  return db.prepare(`${SELECT_USUARIOS} ORDER BY id`).all() as UsuarioFila[];
}

/**
 * Dice si existe un usuario con ese id.
 * @param db - Conexión a SQLite.
 * @param usuarioId - Id a buscar.
 */
export function existeUsuario(db: DatabaseSync, usuarioId: number): boolean {
  return db.prepare("SELECT id FROM usuarios WHERE id = ?").get(usuarioId) !== undefined;
}

/** Dice si un error de SQLite es porque se repitió un valor UNIQUE (el email). */
function esErrorDeUnico(error: unknown): boolean {
  return error instanceof Error && error.message.includes(ERROR_UNICO);
}

/**
 * Crea un usuario.
 * @param db - Conexión a SQLite.
 * @param datos - Usuario ya validado.
 * @returns El usuario creado, o `email-repetido` si ya hay otro con ese email.
 * @throws Si la base de datos falla por cualquier otra razón.
 */
export function crearUsuario(db: DatabaseSync, datos: NuevoUsuarioInput): ResultadoCrearUsuario {
  try {
    const { lastInsertRowid } = db
      .prepare("INSERT INTO usuarios (nombre, apellido, email) VALUES (?, ?, ?)")
      .run(datos.nombre, datos.apellido, datos.email);
    const usuario = db.prepare(`${SELECT_USUARIOS} WHERE id = ?`).get(lastInsertRowid) as UsuarioFila | undefined;
    if (!usuario) throw new Error(`El usuario ${lastInsertRowid} no aparece después de crearlo`);
    return { tipo: "creado", usuario };
  } catch (error) {
    if (esErrorDeUnico(error)) return { tipo: "email-repetido" };
    throw error;
  }
}
