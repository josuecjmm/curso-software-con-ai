// Las filas tal como salen de SQLite (nombres de columna en snake_case).
import type { Prioridad } from "./api.types.ts";

/** Fila de la tabla `usuarios` (sin `creado_en`, que la API no responde). */
export type UsuarioFila = {
  id: number;
  nombre: string;
  apellido: string | null;
  email: string;
};

/** Fila de la tabla `etiquetas`. */
export type EtiquetaFila = {
  id: number;
  nombre: string;
  color: string;
};

/** Fila de la consulta de tareas: la tarea y sus etiquetas juntadas en un texto JSON. */
export type TareaFila = {
  id: number;
  usuario_id: number;
  titulo: string;
  /** SQLite no tiene booleanos: 0 = pendiente, 1 = hecha. */
  hecha: number;
  prioridad: Prioridad;
  creada_en: string;
  /** Lista de etiquetas en JSON, por ejemplo `[{"id":1,"nombre":"casa","color":"#7fd6a6"}]`. */
  etiquetas: string | null;
};

/** Fila de `PRAGMA table_info(...)`: describe una columna. */
export type ColumnaFila = {
  name: string;
};

/** Fila de la tabla `migraciones`. */
export type MigracionFila = {
  nombre: string;
};
