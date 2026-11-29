import type { RequestHandler } from "express";
import { HTTP_STATUS } from "../constants/http.ts";
import type { Salud } from "../types/api.types.ts";
import type { SinParametros } from "../types/tareas.types.ts";

/** `GET /api/salud`: responde que el servidor está vivo. */
export const getSalud: RequestHandler<SinParametros, Salud> = (peticion, respuesta) => {
  respuesta.status(HTTP_STATUS.OK).json({ ok: true, hora: new Date().toISOString() });
};
