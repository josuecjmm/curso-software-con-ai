import type { AnuncioLectorProps } from "../../types/components.types.ts";

/** Región "en vivo" invisible: los lectores de pantalla leen lo que aparece aquí. */
export function AnuncioLector({ mensaje }: AnuncioLectorProps) {
  return (
    <p className="solo-lector" role="status" aria-live="polite">
      {mensaje}
    </p>
  );
}
