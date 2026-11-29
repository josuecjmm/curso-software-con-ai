import type { TablaBaseDeDatos } from "../types/api.types.ts";
import { pedir } from "./client.ts";

/** Trae las tablas de la base de datos tal cual (`GET /api/db/tablas`, solo para la clase). */
export function fetchTablas(): Promise<TablaBaseDeDatos[]> {
  return pedir<TablaBaseDeDatos[]>("/db/tablas");
}
