// Las reglas vienen del backend: frontend y API validan igual.
export { APELLIDO_MAXIMO, EMAIL_MAXIMO, NOMBRE_MAXIMO } from "mis-tareas-backend/constants/usuarios.ts";
export { EMAIL_PATTERN } from "mis-tareas-backend/constants/regex.ts";

/** Cuántos usuarios se muestran como máximo al buscar (con el buscador vacío se muestran todos). */
export const MAXIMO_RESULTADOS_BUSQUEDA = 8;

/** Puntos de cada tipo de coincidencia: más puntos, más arriba en la lista. */
export const PUNTAJE_BUSQUEDA = {
  /** Extra si el nombre completo empieza con todo lo escrito ("jen" → "Jenny Liang"). */
  NOMBRE_COMPLETO_EMPIEZA: 2,
  PALABRA_DEL_NOMBRE_EMPIEZA: 4,
  EMAIL_EMPIEZA: 3,
  CONTIENE: 2,
  INICIALES: 1.5,
  PARECIDO: 1,
} as const;

/** Los errores de tipeo solo se toleran en palabras buscadas de al menos estas letras. */
export const LETRAS_MINIMAS_PARECIDO = 4;

/** Desde estas letras se toleran 2 errores de tipeo en vez de 1. */
export const LETRAS_PARA_DOS_ERRORES = 8;

/** Colores de fondo de los avatares; cada usuario usa siempre el mismo según su id. */
export const COLORES_AVATAR = ["#fdd98c", "#7fd6a6", "#9ccdf5", "#f9b4b6", "#c7c3f5", "#ffcf9e", "#a8e0e6"] as const;
