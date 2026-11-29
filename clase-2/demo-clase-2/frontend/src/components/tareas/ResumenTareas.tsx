import { hechasTexto, pendientesTexto } from "../../constants/textos.ts";
import type { ResumenTareasProps } from "../../types/components.types.ts";

/** Contadores y barra de progreso. Se recalculan solos cada vez que cambian las tareas. */
export function ResumenTareas({ conteo, progreso }: ResumenTareasProps) {
  return (
    <section className="resumen" aria-label="Resumen">
      <p>
        <strong data-testid="pendientes">{conteo.pendientes}</strong> {pendientesTexto(conteo.pendientes)} ·{" "}
        <strong data-testid="hechas">{conteo.hechas}</strong> {hechasTexto(conteo.hechas)}
      </p>
      <progress value={progreso} max="100" aria-label="Progreso">
        {progreso}%
      </progress>
      <span className="porcentaje" aria-hidden="true">
        {progreso}%
      </span>
    </section>
  );
}
