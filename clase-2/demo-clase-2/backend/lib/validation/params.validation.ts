import { ID_PATTERN } from "../../constants/regex.ts";

/**
 * Lee un id de la URL o del query string (`/api/tareas/42`, `?usuarioId=1`).
 * @param valor - Lo que llegó, sin validar.
 * @returns El id como número, o `undefined` si no es un entero positivo.
 */
export function parseId(valor: unknown): number | undefined {
  return typeof valor === "string" && ID_PATTERN.test(valor) ? Number(valor) : undefined;
}
