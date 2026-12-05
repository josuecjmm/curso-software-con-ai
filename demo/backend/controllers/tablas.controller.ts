import type { RequestHandler } from "express";
import { HTTP_STATUS } from "../constants/http.ts";
import { listarTablas } from "../models/tablas.model.ts";
import type { TablaBaseDeDatos } from "../types/api.types.ts";
import type { SinParametros } from "../types/tareas.types.ts";

/** `GET /api/db/tablas`: responde las tablas tal como están guardadas (solo para la clase). */
export const getTablas: RequestHandler<SinParametros, TablaBaseDeDatos[]> = (peticion, respuesta) => {
  respuesta.status(HTTP_STATUS.OK).json(listarTablas(peticion.app.locals.db));
};
