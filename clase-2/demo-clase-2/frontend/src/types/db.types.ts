import type { ValorCelda } from "./api.types.ts";

/** Una fila del panel de base de datos y si cambió desde la última vez. */
export type FilaVisible = {
  datos: Record<string, ValorCelda>;
  cambio: boolean;
};

/** Una tabla del panel, con sus filas marcadas. */
export type TablaVisible = {
  nombre: string;
  columnas: string[];
  filas: FilaVisible[];
};
