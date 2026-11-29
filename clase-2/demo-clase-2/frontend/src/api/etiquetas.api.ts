import type { Etiqueta } from "../types/api.types.ts";
import { pedir } from "./client.ts";

/** Trae todas las etiquetas (`GET /api/etiquetas`). */
export function fetchEtiquetas(): Promise<Etiqueta[]> {
  return pedir<Etiqueta[]>("/etiquetas");
}
