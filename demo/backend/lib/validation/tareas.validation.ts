import { ERROR_MESSAGES } from "../../constants/http.ts";
import { PRIORIDAD_POR_DEFECTO, PRIORIDADES, TITULO_MAXIMO } from "../../constants/tareas.ts";
import type { NuevaTareaInput, Prioridad, TareaActualizadaInput } from "../../types/api.types.ts";
import type { ResultadoValidacion } from "../../types/validacion.types.ts";

/** Dice si algo es un objeto (y no `null` ni una lista). */
function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/** Dice si un valor es una de las prioridades válidas. */
function esPrioridad(valor: unknown): valor is Prioridad {
  return PRIORIDADES.some((prioridad) => prioridad === valor);
}

/**
 * Valida una lista de ids de etiquetas: enteros positivos.
 * @returns Los ids, o el mensaje de error.
 */
function validarEtiquetas(valor: unknown): ResultadoValidacion<number[]> {
  const sonIds = Array.isArray(valor) && valor.every((etiqueta) => Number.isInteger(etiqueta) && etiqueta > 0);
  if (!sonIds) return { valido: false, error: ERROR_MESSAGES.ETIQUETAS_INVALIDAS };
  return { valido: true, datos: valor.map(Number) };
}

/**
 * Valida un título: obligatorio, sin espacios a los lados y de hasta `TITULO_MAXIMO` caracteres.
 * @returns El título limpio, o el mensaje de error.
 */
function validarTitulo(valor: unknown): ResultadoValidacion<string> {
  if (typeof valor !== "string" || valor.trim().length === 0) {
    return { valido: false, error: ERROR_MESSAGES.TITULO_OBLIGATORIO };
  }
  if (valor.trim().length > TITULO_MAXIMO) {
    return { valido: false, error: ERROR_MESSAGES.TITULO_MUY_LARGO };
  }
  return { valido: true, datos: valor.trim() };
}

/**
 * Valida el cuerpo de `POST /api/tareas`. No revisa si el usuario o las etiquetas existen: eso lo hace la base de datos.
 * @param cuerpo - `peticion.body`, sin validar.
 * @returns La tarea nueva lista para guardar, o el mensaje de error (400).
 */
export function parseNuevaTareaInput(cuerpo: unknown): ResultadoValidacion<NuevaTareaInput> {
  if (!esObjeto(cuerpo)) return { valido: false, error: ERROR_MESSAGES.CUERPO_INVALIDO };

  const titulo = validarTitulo(cuerpo.titulo);
  if (!titulo.valido) return titulo;

  const prioridad = cuerpo.prioridad ?? PRIORIDAD_POR_DEFECTO;
  if (!esPrioridad(prioridad)) return { valido: false, error: ERROR_MESSAGES.PRIORIDAD_INVALIDA };

  const etiquetas = validarEtiquetas(cuerpo.etiquetas ?? []);
  if (!etiquetas.valido) return etiquetas;

  if (!Number.isInteger(cuerpo.usuarioId)) return { valido: false, error: ERROR_MESSAGES.USUARIO_NO_EXISTE };

  return {
    valido: true,
    datos: { usuarioId: Number(cuerpo.usuarioId), titulo: titulo.datos, prioridad, etiquetas: etiquetas.datos },
  };
}

/**
 * Valida el cuerpo de `PUT /api/tareas/:id`. PUT reemplaza la tarea, así que todos los campos son obligatorios:
 * `titulo`, `hecha`, `prioridad` y `etiquetas`.
 * @param cuerpo - `peticion.body`, sin validar.
 * @returns La tarea como debe quedar, o el mensaje de error (400).
 */
export function parseTareaActualizadaInput(cuerpo: unknown): ResultadoValidacion<TareaActualizadaInput> {
  if (!esObjeto(cuerpo)) return { valido: false, error: ERROR_MESSAGES.CUERPO_INVALIDO };

  const titulo = validarTitulo(cuerpo.titulo);
  if (!titulo.valido) return titulo;

  if (typeof cuerpo.hecha !== "boolean") return { valido: false, error: ERROR_MESSAGES.HECHA_INVALIDA };

  if (!esPrioridad(cuerpo.prioridad)) return { valido: false, error: ERROR_MESSAGES.PRIORIDAD_INVALIDA };

  const etiquetas = validarEtiquetas(cuerpo.etiquetas);
  if (!etiquetas.valido) return etiquetas;

  return {
    valido: true,
    datos: { titulo: titulo.datos, hecha: cuerpo.hecha, prioridad: cuerpo.prioridad, etiquetas: etiquetas.datos },
  };
}
