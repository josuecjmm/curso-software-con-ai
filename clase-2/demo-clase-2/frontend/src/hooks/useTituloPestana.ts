import { useEffect } from "react";
import { tituloPestana } from "../constants/textos.ts";

/**
 * Pone las tareas pendientes en el título de la pestaña: "(2) Mis Tareas".
 * @param pendientes - Cuántas tareas faltan.
 */
export function useTituloPestana(pendientes: number): void {
  useEffect(() => {
    document.title = tituloPestana(pendientes);
  }, [pendientes]);
}
