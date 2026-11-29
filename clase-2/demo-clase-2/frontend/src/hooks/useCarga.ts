import { useEffect, useState } from "react";
import { toErrorMessage } from "../api/client.ts";
import { TEXTOS } from "../constants/textos.ts";
import type { EstadoCarga } from "../types/tareas.types.ts";

/**
 * Carga algo una sola vez al montar el componente (usuarios, etiquetas).
 * @param cargar - Función que trae los datos de la API.
 * @returns `cargando`, `error` con el mensaje, o `listo` con los datos.
 */
export function useCarga<Datos>(cargar: () => Promise<Datos>): EstadoCarga<Datos> {
  const [estado, setEstado] = useState<EstadoCarga<Datos>>({ estado: "cargando" });

  useEffect(() => {
    let vigente = true; // si el componente se desmonta, ignoramos la respuesta
    cargar()
      .then((datos) => vigente && setEstado({ estado: "listo", datos }))
      .catch((fallo: unknown) => vigente && setEstado({ estado: "error", mensaje: toErrorMessage(fallo, TEXTOS.SIN_CONEXION) }));
    return () => {
      vigente = false;
    };
  }, [cargar]);

  return estado;
}
