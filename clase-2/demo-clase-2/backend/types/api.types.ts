// El "contrato" de la API: lo que el backend responde y lo que espera recibir.
// El frontend y las pruebas importan estos tipos, así nunca se desincronizan.
import type { PRIORIDADES } from "../constants/tareas.ts";

/** Prioridad de una tarea: "baja", "media" o "alta". */
export type Prioridad = (typeof PRIORIDADES)[number];

/** Una persona que usa la app. */
export type Usuario = {
  id: number;
  nombre: string;
  /** `null` si el usuario no tiene apellido. */
  apellido: string | null;
  email: string;
};

/** Cuerpo de `POST /api/usuarios`. El apellido es opcional. */
export type NuevoUsuarioInput = {
  nombre: string;
  apellido: string | null;
  email: string;
};

/** Una etiqueta que se le puede poner a una tarea (casa, trabajo…). */
export type Etiqueta = {
  id: number;
  nombre: string;
  /** Color en hexadecimal, por ejemplo "#64b5f6". */
  color: string;
};

/** Una tarea, como la responde la API (no como se guarda en la tabla). */
export type Tarea = {
  id: number;
  usuarioId: number;
  titulo: string;
  hecha: boolean;
  prioridad: Prioridad;
  /** Fecha y hora de creación, en el formato de SQLite: "2026-11-27 16:24:03". */
  creadaEn: string;
  etiquetas: Etiqueta[];
};

/** Cuerpo de `POST /api/tareas`. */
export type NuevaTareaInput = {
  usuarioId: number;
  titulo: string;
  prioridad: Prioridad;
  /** Ids de las etiquetas. */
  etiquetas: number[];
};

/** Cuerpo de `PUT /api/tareas/:id`: la tarea completa, tal como debe quedar (PUT reemplaza todo). */
export type TareaActualizadaInput = Pick<Tarea, "titulo" | "hecha" | "prioridad"> & {
  /** Ids de las etiquetas. Las que no vengan se le quitan a la tarea. */
  etiquetas: number[];
};

/** Respuesta de `GET /api/salud`. */
export type Salud = {
  ok: true;
  hora: string;
};

/** Cuerpo de toda respuesta de error. */
export type ErrorRespuesta = {
  error: string;
};

/** Valor de una celda de la base de datos, tal como se guarda. */
export type ValorCelda = string | number | null;

/** Una tabla completa, para el panel "La base de datos en vivo" (`GET /api/db/tablas`). */
export type TablaBaseDeDatos = {
  nombre: string;
  columnas: string[];
  filas: Record<string, ValorCelda>[];
};
