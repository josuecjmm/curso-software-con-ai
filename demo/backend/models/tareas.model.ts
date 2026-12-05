// El único lugar que lee y escribe la tabla `tareas`.
// "?" son parámetros: los valores viajan separados del SQL, así nadie puede inyectar SQL.
import type { DatabaseSync } from "node:sqlite";
import { ERROR_LLAVE_FORANEA } from "../constants/db.ts";
import { tituloComparable } from "../lib/texto.ts";
import { enTransaccion } from "../lib/transaccion.ts";
import type { Etiqueta, NuevaTareaInput, Tarea, TareaActualizadaInput } from "../types/api.types.ts";
import type { TareaFila } from "../types/db.types.ts";
import type { ResultadoActualizarTarea, ResultadoCrearTarea } from "../types/tareas.types.ts";

/** Cada tarea con sus etiquetas (muchos a muchos), juntadas en una lista JSON. */
const SELECT_TAREAS = `
  SELECT tareas.id, tareas.usuario_id, tareas.titulo, tareas.hecha, tareas.prioridad, tareas.creada_en,
         json_group_array(json_object('id', etiquetas.id, 'nombre', etiquetas.nombre, 'color', etiquetas.color))
           FILTER (WHERE etiquetas.id IS NOT NULL) AS etiquetas
  FROM tareas
  LEFT JOIN tarea_etiquetas ON tarea_etiquetas.tarea_id = tareas.id
  LEFT JOIN etiquetas       ON etiquetas.id = tarea_etiquetas.etiqueta_id
`;

/**
 * Convierte una fila "plana" de SQLite en la tarea que responde la API.
 * @param fila - Fila de `SELECT_TAREAS`.
 */
function aTarea(fila: TareaFila): Tarea {
  return {
    id: fila.id,
    usuarioId: fila.usuario_id,
    titulo: fila.titulo,
    hecha: fila.hecha === 1,
    prioridad: fila.prioridad,
    creadaEn: fila.creada_en,
    etiquetas: JSON.parse(fila.etiquetas ?? "[]") as Etiqueta[],
  };
}

/**
 * Lista las tareas de todos los usuarios, la más nueva primero.
 * @param db - Conexión a SQLite.
 */
export function listarTodasLasTareas(db: DatabaseSync): Tarea[] {
  const filas = db.prepare(`${SELECT_TAREAS} GROUP BY tareas.id ORDER BY tareas.id DESC`).all() as TareaFila[];
  return filas.map(aTarea);
}

/**
 * Lista las tareas de un usuario (uno a muchos), la más nueva primero.
 * @param db - Conexión a SQLite.
 * @param usuarioId - Dueño de las tareas.
 */
export function listarTareasDeUsuario(db: DatabaseSync, usuarioId: number): Tarea[] {
  const filas = db
    .prepare(`${SELECT_TAREAS} WHERE tareas.usuario_id = ? GROUP BY tareas.id ORDER BY tareas.id DESC`)
    .all(usuarioId) as TareaFila[];
  return filas.map(aTarea);
}

/**
 * Busca una tarea por id.
 * @param db - Conexión a SQLite.
 * @param id - Id de la tarea.
 * @returns La tarea, o `undefined` si no existe.
 */
export function buscarTarea(db: DatabaseSync, id: number): Tarea | undefined {
  const fila = db.prepare(`${SELECT_TAREAS} WHERE tareas.id = ? GROUP BY tareas.id`).get(id) as TareaFila | undefined;
  return fila ? aTarea(fila) : undefined;
}

/**
 * Le pone etiquetas a una tarea (filas en la tabla intermedia `tarea_etiquetas`).
 * @param db - Conexión a SQLite.
 * @param tareaId - Id de la tarea.
 * @param etiquetas - Ids de las etiquetas.
 * @throws Con "FOREIGN KEY" si alguna etiqueta no existe.
 */
function enlazarEtiquetas(db: DatabaseSync, tareaId: number, etiquetas: number[]): void {
  const enlazar = db.prepare("INSERT INTO tarea_etiquetas (tarea_id, etiqueta_id) VALUES (?, ?)");
  for (const etiquetaId of etiquetas) enlazar.run(tareaId, etiquetaId);
}

/** Dice si un error de SQLite es por una llave foránea (una etiqueta o un usuario que no existe). */
function esErrorDeLlaveForanea(error: unknown): boolean {
  return error instanceof Error && error.message.includes(ERROR_LLAVE_FORANEA);
}

/**
 * Dice si el usuario ya tiene una tarea pendiente con el mismo título, sin importar acentos, mayúsculas
 * ni espacios de más. Se compara en JS porque `lower()` de SQLite no quita acentos.
 * @param db - Conexión a SQLite.
 * @param usuarioId - Dueño de las tareas.
 * @param titulo - Título de la tarea nueva.
 */
function tienePendienteConTitulo(db: DatabaseSync, usuarioId: number, titulo: string): boolean {
  const filas = db
    .prepare("SELECT tareas.titulo FROM tareas WHERE tareas.usuario_id = ? AND tareas.hecha = 0")
    .all(usuarioId) as Pick<TareaFila, "titulo">[];
  const buscado = tituloComparable(titulo);
  return filas.some((fila) => tituloComparable(fila.titulo) === buscado);
}

/**
 * Crea una tarea con sus etiquetas, en una transacción: se guarda todo o nada.
 * @param db - Conexión a SQLite.
 * @param datos - Tarea ya validada (el usuario ya existe).
 * @returns La tarea creada, `titulo-repetido` si el usuario ya tiene una pendiente con ese título,
 *   o `etiqueta-no-existe` si algún id de etiqueta no existe.
 * @throws Si la base de datos falla por cualquier otra razón.
 */
export function crearTarea(db: DatabaseSync, datos: NuevaTareaInput): ResultadoCrearTarea {
  try {
    const id = enTransaccion(db, () => {
      if (tienePendienteConTitulo(db, datos.usuarioId, datos.titulo)) return undefined;
      const { lastInsertRowid } = db
        .prepare("INSERT INTO tareas (usuario_id, titulo, prioridad) VALUES (?, ?, ?)")
        .run(datos.usuarioId, datos.titulo, datos.prioridad);
      enlazarEtiquetas(db, Number(lastInsertRowid), datos.etiquetas);
      return Number(lastInsertRowid);
    });
    if (id === undefined) return { tipo: "titulo-repetido" };
    const tarea = buscarTarea(db, id);
    if (!tarea) throw new Error(`La tarea ${id} no aparece después de crearla`);
    return { tipo: "creada", tarea };
  } catch (error) {
    if (esErrorDeLlaveForanea(error)) return { tipo: "etiqueta-no-existe" };
    throw error;
  }
}

/**
 * Reemplaza una tarea completa: título, estado, prioridad y etiquetas. Todo en una transacción.
 * @param db - Conexión a SQLite.
 * @param id - Id de la tarea.
 * @param datos - La tarea como debe quedar, ya validada.
 * @returns La tarea actualizada, `no-existe`, o `etiqueta-no-existe` (y no se cambia nada).
 * @throws Si la base de datos falla por cualquier otra razón.
 */
export function actualizarTarea(db: DatabaseSync, id: number, datos: TareaActualizadaInput): ResultadoActualizarTarea {
  try {
    const existia = enTransaccion(db, () => {
      const { changes } = db
        .prepare("UPDATE tareas SET titulo = ?, hecha = ?, prioridad = ? WHERE id = ?")
        .run(datos.titulo, datos.hecha ? 1 : 0, datos.prioridad, id);
      if (changes === 0) return false;
      db.prepare("DELETE FROM tarea_etiquetas WHERE tarea_id = ?").run(id);
      enlazarEtiquetas(db, id, datos.etiquetas);
      return true;
    });
    const tarea = existia ? buscarTarea(db, id) : undefined;
    return tarea ? { tipo: "actualizada", tarea } : { tipo: "no-existe" };
  } catch (error) {
    if (esErrorDeLlaveForanea(error)) return { tipo: "etiqueta-no-existe" };
    throw error;
  }
}

/**
 * Borra una tarea (sus etiquetas se borran solas por el `ON DELETE CASCADE`).
 * @param db - Conexión a SQLite.
 * @param id - Id de la tarea.
 * @returns `true` si la borró, `false` si no existía.
 */
export function borrarTarea(db: DatabaseSync, id: number): boolean {
  return db.prepare("DELETE FROM tareas WHERE id = ?").run(id).changes > 0;
}
