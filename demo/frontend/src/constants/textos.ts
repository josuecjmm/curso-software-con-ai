// Textos de la app. Los que llevan un valor son funciones pequeñas.
import type { Filtro } from "../types/tareas.types.ts";

export const TEXTOS = {
  SIN_CONEXION: "No se pudo conectar con la API. ¿Está corriendo el backend? En otra terminal: cd backend && npm run dev",
  TITULO_VACIO: "Escribe un título para la tarea.",
  CARGANDO: "Cargando…",
  SIN_TAREAS: "No hay tareas. ¡Agrega la primera! 🎉",
  NO_SE_PUDO_CARGAR: "No se pudieron cargar las tareas",
  NO_SE_PUDO_GUARDAR: "No se pudo guardar la tarea",
  NO_SE_PUDO_BORRAR: "No se pudo borrar la tarea",
  ALGO_SALIO_MAL: "Algo salió mal",
  NOMBRE_VACIO: "Escribe el nombre del usuario.",
  EMAIL_INVALIDO: "Escribe un email válido, por ejemplo marta@ejemplo.com.",
  NO_SE_PUDO_CREAR_USUARIO: "No se pudo crear el usuario",
  USUARIO: "Usuario",
  BUSCAR_USUARIO: "Buscar usuario",
  BUSCAR_USUARIO_EJEMPLO: "Buscar por nombre o email…",
  LISTA_USUARIOS: "Usuarios",
  USUARIO_ACTUAL: "(usuario actual)",
} as const;

/** "Tarea "Leer" agregada", para el lector de pantalla. */
export const tareaAgregadaMensaje = (titulo: string) => `Tarea "${titulo}" agregada`;

/** "Usuario "Marta Gómez" agregado", para el lector de pantalla. */
export const usuarioAgregadoMensaje = (nombre: string) => `Usuario "${nombre}" agregado`;

/** "Tarea "Leer" eliminada", para el lector de pantalla. */
export const tareaEliminadaMensaje = (titulo: string) => `Tarea "${titulo}" eliminada`;

/** ""Leer" marcada como hecha" o "… como pendiente", para el lector de pantalla. */
export const tareaMarcadaMensaje = (titulo: string, hecha: boolean) =>
  `"${titulo}" marcada como ${hecha ? "hecha" : "pendiente"}`;

/** "1 pendiente" / "3 pendientes". */
export const pendientesTexto = (cantidad: number) => `pendiente${cantidad === 1 ? "" : "s"}`;

/** "1 hecha" / "3 hechas". */
export const hechasTexto = (cantidad: number) => `hecha${cantidad === 1 ? "" : "s"}`;

/** "No hay tareas pendientes." cuando el filtro deja la lista vacía. */
export const sinTareasConFiltro = (filtro: Filtro) => `No hay tareas ${filtro}.`;

/** "(2) Mis Tareas" en la pestaña del navegador, o solo "Mis Tareas". */
export const tituloPestana = (pendientes: number) => (pendientes ? `(${pendientes}) Mis Tareas` : "Mis Tareas");

/** Nombre accesible del botón de borrar: "Eliminar "Leer"". */
export const eliminarTareaEtiqueta = (titulo: string) => `Eliminar "${titulo}"`;

/** "No hay usuarios que coincidan con “xyz”" cuando la búsqueda no encuentra a nadie. */
export const sinUsuariosQueCoincidan = (busqueda: string) => `No hay usuarios que coincidan con “${busqueda}”`;

/** "1 usuario encontrado" / "3 usuarios encontrados", para el lector de pantalla. */
export const usuariosEncontradosMensaje = (cantidad: number) =>
  `${cantidad} ${cantidad === 1 ? "usuario encontrado" : "usuarios encontrados"}`;

/** Etiqueta junto al usuario encontrado; por nombre no lleva etiqueta. */
export const ETIQUETA_MOTIVO = {
  nombre: "",
  email: "por email",
  iniciales: "por iniciales",
  parecido: "parecido",
} as const;
