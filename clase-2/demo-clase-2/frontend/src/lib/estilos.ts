import type { CSSProperties } from "react";

/**
 * Pasa un color al CSS como variable `--color` (lo usan las etiquetas).
 * @param color - Color en hexadecimal, por ejemplo "#64b5f6".
 */
export function variableColor(color: string): CSSProperties {
  return { "--color": color } as CSSProperties;
}
