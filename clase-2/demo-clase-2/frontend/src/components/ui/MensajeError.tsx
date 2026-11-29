import type { MensajeErrorProps } from "../../types/components.types.ts";

/** Aviso de error arriba de la página, con botón para cerrarlo. Los lectores de pantalla lo leen al aparecer. */
export function MensajeError({ mensaje, onCerrar }: MensajeErrorProps) {
  return (
    <div className="error-global" role="alert">
      {mensaje}
      <button type="button" onClick={onCerrar} aria-label="Cerrar mensaje de error">✕</button>
    </div>
  );
}
