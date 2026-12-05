import type { Prioridad } from "../types/api.types.ts";
import type { OpcionFiltro, TareaComun } from "../types/tareas.types.ts";

// Las reglas vienen del backend: frontend y API validan igual.
export { PRIORIDAD_POR_DEFECTO, PRIORIDADES, TITULO_MAXIMO } from "mis-tareas-backend/constants/tareas.ts";

/** Los botones de filtro, en orden. */
export const FILTROS: OpcionFiltro[] = [
  { valor: "todas", texto: "Todas" },
  { valor: "pendientes", texto: "Pendientes" },
  { valor: "hechas", texto: "Hechas" },
];

/** Filtro al abrir la app o cambiar de usuario. */
export const FILTRO_INICIAL = "todas";

/** Ícono de cada prioridad (decorativo: el texto dice la prioridad). */
export const ICONOS_PRIORIDAD: Record<Prioridad, string> = { alta: "🔴", media: "🟡", baja: "🟢" };

/** Nombre de cada prioridad en el selector. */
export const NOMBRES_PRIORIDAD: Record<Prioridad, string> = { baja: "Baja", media: "Media", alta: "Alta" };

/** Cuando quedan menos caracteres que esto, el contador se pone rojo. */
export const AVISO_CARACTERES_RESTANTES = 20;

/** Desde cuántas letras escritas en "Nueva tarea" se muestran sugerencias. */
export const LETRAS_MINIMAS_SUGERENCIA = 3;

/** Cuántas sugerencias se muestran como máximo. */
export const MAXIMO_SUGERENCIAS = 6;

/** Puntos de cada tipo de coincidencia al sugerir tareas: más puntos, más arriba. */
export const PUNTAJE_SUGERENCIA = {
  /** Extra si el título empieza con todo lo escrito ("comprar p" → "Comprar pan"). */
  TITULO_EMPIEZA: 2,
  PALABRA_EMPIEZA: 4,
  CONTIENE: 2,
  PARECIDO: 1,
  /** Extra para las tareas que el usuario ya usó, así quedan antes que las comunes si empatan. */
  YA_USADA: 0.5,
} as const;

/** Tareas comunes que se sugieren al escribir, con su etiqueta sugerida (por nombre, o `null`). */
export const TAREAS_COMUNES: TareaComun[] = [
  { titulo: "Comprar pan", etiqueta: "casa" },
  { titulo: "Comprar leche", etiqueta: "casa" },
  { titulo: "Hacer el súper", etiqueta: "casa" },
  { titulo: "Sacar la basura", etiqueta: "casa" },
  { titulo: "Lavar la ropa", etiqueta: "casa" },
  { titulo: "Limpiar la cocina", etiqueta: "casa" },
  { titulo: "Pagar la luz", etiqueta: "casa" },
  { titulo: "Pagar el agua", etiqueta: "casa" },
  { titulo: "Pagar el internet", etiqueta: "casa" },
  { titulo: "Regar las plantas", etiqueta: "casa" },
  { titulo: "Cocinar la cena", etiqueta: "casa" },
  { titulo: "Llamar a mamá", etiqueta: "casa" },
  { titulo: "Responder los correos", etiqueta: "trabajo" },
  { titulo: "Preparar la reunión", etiqueta: "trabajo" },
  { titulo: "Enviar el informe", etiqueta: "trabajo" },
  { titulo: "Actualizar el calendario", etiqueta: "trabajo" },
  { titulo: "Estudiar para el examen", etiqueta: "estudio" },
  { titulo: "Hacer la tarea de matemáticas", etiqueta: "estudio" },
  { titulo: "Leer un capítulo del libro", etiqueta: "estudio" },
  { titulo: "Repasar los apuntes", etiqueta: "estudio" },
  { titulo: "Practicar inglés", etiqueta: "estudio" },
  { titulo: "Pagar la tarjeta de crédito", etiqueta: "urgente" },
  { titulo: "Renovar el pasaporte", etiqueta: "urgente" },
  { titulo: "Ir al gimnasio", etiqueta: null },
  { titulo: "Pasear al perro", etiqueta: null },
  { titulo: "Pedir cita con el médico", etiqueta: null },
  { titulo: "Cortarme el pelo", etiqueta: null },
];
