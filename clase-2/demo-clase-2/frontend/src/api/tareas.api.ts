import { TEXTOS } from "../constants/textos.ts";
import type { NuevaTareaInput, Tarea, TareaActualizadaInput } from "../types/api.types.ts";
import { pedir } from "./client.ts";

/**
 * Trae las tareas de un usuario (`GET /api/tareas?usuarioId=1`).
 * @param usuarioId - Dueño de las tareas.
 */
export function fetchTareas(usuarioId: number): Promise<Tarea[]> {
  return pedir<Tarea[]>(`/tareas?usuarioId=${usuarioId}`, {}, TEXTOS.NO_SE_PUDO_CARGAR);
}

/**
 * Crea una tarea (`POST /api/tareas`).
 * @param datos - La tarea nueva con su dueño.
 * @throws Con el mensaje del servidor (título vacío, etiqueta que no existe…).
 */
export function crearTarea(datos: NuevaTareaInput): Promise<Tarea> {
  return pedir<Tarea>("/tareas", { metodo: "POST", cuerpo: datos }, TEXTOS.NO_SE_PUDO_GUARDAR);
}

/**
 * Reemplaza una tarea completa (`PUT /api/tareas/:id`).
 * @param id - Id de la tarea.
 * @param datos - La tarea completa como debe quedar: título, hecha, prioridad y etiquetas.
 */
export function actualizarTarea(id: number, datos: TareaActualizadaInput): Promise<Tarea> {
  return pedir<Tarea>(`/tareas/${id}`, { metodo: "PUT", cuerpo: datos }, TEXTOS.NO_SE_PUDO_GUARDAR);
}

/**
 * Borra una tarea (`DELETE /api/tareas/:id`).
 * @param id - Id de la tarea.
 */
export function borrarTarea(id: number): Promise<void> {
  return pedir<void>(`/tareas/${id}`, { metodo: "DELETE" }, TEXTOS.NO_SE_PUDO_BORRAR);
}
