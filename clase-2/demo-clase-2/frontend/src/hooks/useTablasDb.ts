import { useEffect, useRef, useState } from "react";
import { fetchTablas } from "../api/tablas.api.ts";
import { huellasDeFilas, marcarCambios } from "../lib/tablas.ts";
import type { TablaVisible } from "../types/db.types.ts";

/**
 * Las tablas de SQLite para el panel en vivo. Se vuelven a cargar cada vez que `version` sube,
 * y las filas nuevas o cambiadas vienen marcadas.
 * @param version - Número que sube después de cada cambio en la base de datos.
 */
export function useTablasDb(version: number): TablaVisible[] {
  const [tablas, setTablas] = useState<TablaVisible[]>([]);
  const anteriores = useRef<Set<string> | null>(null);

  useEffect(() => {
    let vigente = true;
    fetchTablas()
      .then((nuevas) => {
        if (!vigente) return;
        setTablas(marcarCambios(nuevas, anteriores.current));
        anteriores.current = huellasDeFilas(nuevas);
      })
      .catch(() => {
        // El panel es solo para la clase: si falla, se queda como estaba.
      });
    return () => {
      vigente = false;
    };
  }, [version]);

  return tablas;
}
