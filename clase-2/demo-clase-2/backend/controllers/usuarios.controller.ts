import type { RequestHandler } from "express";
import { ERROR_MESSAGES, HTTP_STATUS } from "../constants/http.ts";
import { parseNuevoUsuarioInput } from "../lib/validation/usuarios.validation.ts";
import { crearUsuario, listarUsuarios } from "../models/usuarios.model.ts";
import type { ErrorRespuesta, Usuario } from "../types/api.types.ts";
import type { SinParametros } from "../types/tareas.types.ts";

/** `GET /api/usuarios`: responde todos los usuarios. */
export const getUsuarios: RequestHandler<SinParametros, Usuario[]> = (peticion, respuesta) => {
  respuesta.status(HTTP_STATUS.OK).json(listarUsuarios(peticion.app.locals.db));
};

/**
 * `POST /api/usuarios`: crea un usuario y responde 201 con él.
 * 400 si los datos no son válidos, 409 si ya existe un usuario con ese email.
 */
export const postUsuario: RequestHandler<SinParametros, Usuario | ErrorRespuesta> = (peticion, respuesta) => {
  const validacion = parseNuevoUsuarioInput(peticion.body);
  if (!validacion.valido) {
    respuesta.status(HTTP_STATUS.BAD_REQUEST).json({ error: validacion.error });
    return;
  }
  const resultado = crearUsuario(peticion.app.locals.db, validacion.datos);
  if (resultado.tipo === "email-repetido") {
    respuesta.status(HTTP_STATUS.CONFLICT).json({ error: ERROR_MESSAGES.EMAIL_REPETIDO });
    return;
  }
  respuesta.status(HTTP_STATUS.CREATED).json(resultado.usuario);
};
