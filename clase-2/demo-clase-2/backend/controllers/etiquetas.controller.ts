import type { RequestHandler } from "express";
import { HTTP_STATUS } from "../constants/http.ts";
import { listarEtiquetas } from "../models/etiquetas.model.ts";
import type { Etiqueta } from "../types/api.types.ts";
import type { SinParametros } from "../types/tareas.types.ts";

/** `GET /api/etiquetas`: responde todas las etiquetas, en orden alfabético. */
export const getEtiquetas: RequestHandler<SinParametros, Etiqueta[]> = (peticion, respuesta) => {
  respuesta.status(HTTP_STATUS.OK).json(listarEtiquetas(peticion.app.locals.db));
};
