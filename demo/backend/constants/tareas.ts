// Reglas de las tareas. El frontend también las importa, así ambos validan igual.

/** Prioridades válidas, en orden. */
export const PRIORIDADES = ["baja", "media", "alta"] as const;

/** Prioridad de una tarea nueva si no se elige otra. */
export const PRIORIDAD_POR_DEFECTO = "media";

/** Largo máximo del título (igual que el CHECK de la tabla `tareas`). */
export const TITULO_MAXIMO = 120;
