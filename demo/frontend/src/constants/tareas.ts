import type { Prioridad } from "../types/api.types.ts";
import type { OpcionFiltro } from "../types/tareas.types.ts";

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
