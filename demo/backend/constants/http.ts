import { PRIORIDADES, TITULO_MAXIMO } from "./tareas.ts";
import { APELLIDO_MAXIMO, EMAIL_MAXIMO, NOMBRE_MAXIMO } from "./usuarios.ts";

/** Puerto de la API si no se define `API_PORT`. */
export const PUERTO_POR_DEFECTO = 3001;

/** Códigos de estado HTTP que usa la API. */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

/** Mensajes de las respuestas `{ error }`. Los ve la persona en la app, así que van en español. */
export const ERROR_MESSAGES = {
  RUTA_NO_EXISTE: "Esa ruta no existe",
  JSON_INVALIDO: "El JSON no es válido",
  INTERNO: "Error interno del servidor",
  USUARIO_ID_INVALIDO: "El parámetro usuarioId no es válido",
  USUARIO_NO_EXISTE: "No existe el usuario",
  NOMBRE_OBLIGATORIO: "El nombre es obligatorio",
  NOMBRE_MUY_LARGO: `El nombre no puede pasar de ${NOMBRE_MAXIMO} caracteres`,
  APELLIDO_INVALIDO: `El apellido debe ser un texto de hasta ${APELLIDO_MAXIMO} caracteres`,
  EMAIL_INVALIDO: `El email no es válido (máximo ${EMAIL_MAXIMO} caracteres)`,
  EMAIL_REPETIDO: "Ya existe un usuario con ese email",
  TAREA_NO_EXISTE: "No existe la tarea",
  CUERPO_INVALIDO: "El cuerpo debe ser un objeto JSON",
  TITULO_OBLIGATORIO: "El título es obligatorio",
  TITULO_MUY_LARGO: `El título no puede pasar de ${TITULO_MAXIMO} caracteres`,
  PRIORIDAD_INVALIDA: `La prioridad debe ser una de: ${PRIORIDADES.join(", ")}`,
  HECHA_INVALIDA: "hecha debe ser true o false",
  ETIQUETAS_INVALIDAS: "etiquetas debe ser una lista de ids",
  ETIQUETA_NO_EXISTE: "Alguna etiqueta no existe",
  TAREA_REPETIDA: "Ya tienes una tarea pendiente con ese título",
} as const;
