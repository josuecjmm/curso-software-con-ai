import type { SeccionTareasProps } from "../../types/components.types.ts";
import { Filtros } from "./Filtros.tsx";
import { ListaTareas } from "./ListaTareas.tsx";

/** Título "Tareas de Ana", los filtros y la lista. */
export function SeccionTareas({
  nombreUsuario,
  conteo,
  onCambiarFiltro,
  refTitulo,
  ...propsLista
}: SeccionTareasProps) {
  return (
    <section aria-labelledby="titulo-lista">
      <div className="lista-encabezado">
        <h2 id="titulo-lista" ref={refTitulo} tabIndex={-1}>
          Tareas de {nombreUsuario ?? "…"}
        </h2>
        <Filtros filtro={propsLista.filtro} onCambiar={onCambiarFiltro} conteo={conteo} />
      </div>
      <ListaTareas {...propsLista} />
    </section>
  );
}
