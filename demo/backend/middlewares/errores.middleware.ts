import type { ErrorRequestHandler, RequestHandler } from "express";
import { ERROR_MESSAGES, HTTP_STATUS } from "../constants/http.ts";
import type { ErrorRespuesta } from "../types/api.types.ts";
import type { SinParametros } from "../types/tareas.types.ts";

/** Dice si el error es de `express.json()` porque el cuerpo no era JSON válido. */
function esJsonInvalido(error: unknown): boolean {
  return typeof error === "object" && error !== null && "type" in error && error.type === "entity.parse.failed";
}

/** Responde 404 en JSON a cualquier ruta de `/api` que no existe. */
export const rutaNoEncontrada: RequestHandler<SinParametros, ErrorRespuesta> = (peticion, respuesta) => {
  respuesta.status(HTTP_STATUS.NOT_FOUND).json({ error: ERROR_MESSAGES.RUTA_NO_EXISTE });
};

/**
 * Cualquier error que se escape de un controlador termina aquí: 400 si el JSON venía mal,
 * y 500 para todo lo demás (los detalles van a la terminal, no al cliente).
 * Express lo reconoce como manejador de errores porque recibe 4 parámetros.
 */
export const manejarErrores: ErrorRequestHandler = (error, peticion, respuesta, siguiente) => {
  if (respuesta.headersSent) {
    siguiente(error);
    return;
  }
  if (esJsonInvalido(error)) {
    respuesta.status(HTTP_STATUS.BAD_REQUEST).json({ error: ERROR_MESSAGES.JSON_INVALIDO });
    return;
  }
  console.error(error);
  respuesta.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: ERROR_MESSAGES.INTERNO });
};
