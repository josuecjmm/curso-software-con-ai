// Cada controlador: lee la petición, valida, llama al modelo y responde. Nada de SQL aquí.
import type { RequestHandler } from "express";
import { ERROR_MESSAGES, HTTP_STATUS } from "../constants/http.ts";
import { parseId } from "../lib/validation/params.validation.ts";
import { parseNuevaTareaInput, parseTareaActualizadaInput } from "../lib/validation/tareas.validation.ts";
import {
  actualizarTarea,
  borrarTarea,
  buscarTarea,
  crearTarea,
  listarTareasDeUsuario,
  listarTodasLasTareas,
} from "../models/tareas.model.ts";
import { existeUsuario } from "../models/usuarios.model.ts";
import type { ErrorRespuesta, Tarea } from "../types/api.types.ts";
import type { ConsultaTareas, ParametrosId, SinParametros } from "../types/tareas.types.ts";

/**
 * `GET /api/tareas`: responde las tareas de todos los usuarios, con sus etiquetas.
 * `GET /api/tareas?usuarioId=1`: solo las de ese usuario. 400 si `usuarioId` viene pero no es un id válido.
 */
export const getTareas: RequestHandler<SinParametros, Tarea[] | ErrorRespuesta, unknown, ConsultaTareas> = (
  peticion,
  respuesta,
) => {
  const db = peticion.app.locals.db;
  if (peticion.query.usuarioId === undefined) {
    respuesta.status(HTTP_STATUS.OK).json(listarTodasLasTareas(db));
    return;
  }
  const usuarioId = parseId(peticion.query.usuarioId);
  if (!usuarioId) {
    respuesta.status(HTTP_STATUS.BAD_REQUEST).json({ error: ERROR_MESSAGES.USUARIO_ID_INVALIDO });
    return;
  }
  respuesta.status(HTTP_STATUS.OK).json(listarTareasDeUsuario(db, usuarioId));
};

/** `GET /api/tareas/:id`: responde una tarea. 404 si no existe. */
export const getTarea: RequestHandler<ParametrosId, Tarea | ErrorRespuesta> = (peticion, respuesta) => {
  const id = parseId(peticion.params.id);
  const tarea = id ? buscarTarea(peticion.app.locals.db, id) : undefined;
  if (!tarea) {
    respuesta.status(HTTP_STATUS.NOT_FOUND).json({ error: ERROR_MESSAGES.TAREA_NO_EXISTE });
    return;
  }
  respuesta.status(HTTP_STATUS.OK).json(tarea);
};

/**
 * `POST /api/tareas`: crea una tarea con sus etiquetas y responde 201 con ella. 400 si los datos no son válidos,
 * 409 si el usuario ya tiene una tarea pendiente con el mismo título (sin importar acentos, mayúsculas ni espacios).
 */
export const postTarea: RequestHandler<SinParametros, Tarea | ErrorRespuesta> = (peticion, respuesta) => {
  const db = peticion.app.locals.db;
  const validacion = parseNuevaTareaInput(peticion.body);
  if (!validacion.valido) {
    respuesta.status(HTTP_STATUS.BAD_REQUEST).json({ error: validacion.error });
    return;
  }
  if (!existeUsuario(db, validacion.datos.usuarioId)) {
    respuesta.status(HTTP_STATUS.BAD_REQUEST).json({ error: ERROR_MESSAGES.USUARIO_NO_EXISTE });
    return;
  }

  const resultado = crearTarea(db, validacion.datos);
  if (resultado.tipo === "etiqueta-no-existe") {
    respuesta.status(HTTP_STATUS.BAD_REQUEST).json({ error: ERROR_MESSAGES.ETIQUETA_NO_EXISTE });
    return;
  }
  if (resultado.tipo === "titulo-repetido") {
    respuesta.status(HTTP_STATUS.CONFLICT).json({ error: ERROR_MESSAGES.TAREA_REPETIDA });
    return;
  }
  respuesta.status(HTTP_STATUS.CREATED).json(resultado.tarea);
};

/**
 * `PUT /api/tareas/:id`: reemplaza la tarea completa (título, hecha, prioridad y etiquetas) y responde con ella.
 * 400 si falta algún campo o no es válido, 404 si no existe.
 */
export const putTarea: RequestHandler<ParametrosId, Tarea | ErrorRespuesta> = (peticion, respuesta) => {
  const id = parseId(peticion.params.id);
  if (!id) {
    respuesta.status(HTTP_STATUS.NOT_FOUND).json({ error: ERROR_MESSAGES.TAREA_NO_EXISTE });
    return;
  }
  const validacion = parseTareaActualizadaInput(peticion.body);
  if (!validacion.valido) {
    respuesta.status(HTTP_STATUS.BAD_REQUEST).json({ error: validacion.error });
    return;
  }

  const resultado = actualizarTarea(peticion.app.locals.db, id, validacion.datos);
  if (resultado.tipo === "no-existe") {
    respuesta.status(HTTP_STATUS.NOT_FOUND).json({ error: ERROR_MESSAGES.TAREA_NO_EXISTE });
    return;
  }
  if (resultado.tipo === "etiqueta-no-existe") {
    respuesta.status(HTTP_STATUS.BAD_REQUEST).json({ error: ERROR_MESSAGES.ETIQUETA_NO_EXISTE });
    return;
  }
  respuesta.status(HTTP_STATUS.OK).json(resultado.tarea);
};

/** `DELETE /api/tareas/:id`: borra la tarea y responde 204 (sin cuerpo). 404 si no existe. */
export const deleteTarea: RequestHandler<ParametrosId, ErrorRespuesta> = (peticion, respuesta) => {
  const id = parseId(peticion.params.id);
  if (!id || !borrarTarea(peticion.app.locals.db, id)) {
    respuesta.status(HTTP_STATUS.NOT_FOUND).json({ error: ERROR_MESSAGES.TAREA_NO_EXISTE });
    return;
  }
  respuesta.status(HTTP_STATUS.NO_CONTENT).end();
};
