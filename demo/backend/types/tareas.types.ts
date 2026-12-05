// Tipos internos del backend para las tareas.
import type { Tarea } from "./api.types.ts";

/** Lo que devuelve el modelo al crear una tarea: la tarea, o por qué no se pudo. */
export type ResultadoCrearTarea =
  | { tipo: "creada"; tarea: Tarea }
  | { tipo: "etiqueta-no-existe" }
  | { tipo: "titulo-repetido" };

/** Lo que devuelve el modelo al actualizar una tarea: la tarea, o por qué no se pudo. */
export type ResultadoActualizarTarea =
  | { tipo: "actualizada"; tarea: Tarea }
  | { tipo: "no-existe" }
  | { tipo: "etiqueta-no-existe" };

/** Parámetros de las rutas `/api/tareas/:id`. */
export type ParametrosId = {
  id: string;
};

/** Parámetros de una ruta sin parámetros. */
export type SinParametros = Record<string, never>;

/** Query string de `GET /api/tareas`. */
export type ConsultaTareas = {
  usuarioId?: string;
};
