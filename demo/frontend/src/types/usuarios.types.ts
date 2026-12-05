import type { Usuario } from "./api.types.ts";

/**
 * Por qué un usuario coincidió con la búsqueda, de la mejor a la peor:
 * por su nombre, por su email, por sus iniciales o por parecido (error de tipeo).
 */
export type MotivoCoincidencia = "nombre" | "email" | "iniciales" | "parecido";

/** Un usuario encontrado por `buscarUsuarios`. */
export type ResultadoBusquedaUsuario = {
  usuario: Usuario;
  /** El peor motivo entre las palabras buscadas: si una coincidió solo por parecido, es "parecido". */
  motivo: MotivoCoincidencia;
  /** Más alto, más arriba en la lista. */
  puntaje: number;
};

/** Un pedazo de texto, resaltado o no, para pintar las letras que coinciden. */
export type FragmentoTexto = {
  texto: string;
  resaltado: boolean;
};
