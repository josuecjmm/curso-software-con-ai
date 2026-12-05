// Lógica pura de las tareas: sin React, sin fetch. Fácil de leer y de probar.
import type { Tarea, TareaActualizadaInput } from "../types/api.types.ts";
import type { ConteoTareas, Filtro } from "../types/tareas.types.ts";

/**
 * Cuenta las tareas de cada filtro.
 * @param tareas - Todas las tareas del usuario.
 */
export function contarTareas(tareas: Tarea[]): ConteoTareas {
  const pendientes = tareas.filter((tarea) => !tarea.hecha).length;
  return { todas: tareas.length, pendientes, hechas: tareas.length - pendientes };
}

/**
 * Deja solo las tareas que muestra el filtro.
 * @param tareas - Todas las tareas del usuario.
 * @param filtro - Filtro elegido.
 */
export function filtrarTareas(tareas: Tarea[], filtro: Filtro): Tarea[] {
  if (filtro === "pendientes") return tareas.filter((tarea) => !tarea.hecha);
  if (filtro === "hechas") return tareas.filter((tarea) => tarea.hecha);
  return tareas;
}

/**
 * Porcentaje de tareas hechas, redondeado. 0 si no hay tareas.
 * @param conteo - Resultado de `contarTareas`.
 */
export function calcularProgreso(conteo: ConteoTareas): number {
  return conteo.todas ? Math.round((conteo.hechas / conteo.todas) * 100) : 0;
}

/**
 * Arma el cuerpo de `PUT`: la tarea completa (con los ids de sus etiquetas), con `hecha` invertido.
 * @param tarea - La tarea como está ahora.
 */
export function tareaAlternada(tarea: Tarea): TareaActualizadaInput {
  return {
    titulo: tarea.titulo,
    hecha: !tarea.hecha,
    prioridad: tarea.prioridad,
    etiquetas: tarea.etiquetas.map((etiqueta) => etiqueta.id),
  };
}

/**
 * Cambia una tarea dentro de la lista, sin tocar las demás.
 * @param tareas - Lista actual.
 * @param nueva - Tarea con los cambios (mismo id).
 */
export function reemplazarTarea(tareas: Tarea[], nueva: Tarea): Tarea[] {
  return tareas.map((actual) => (actual.id === nueva.id ? nueva : actual));
}
