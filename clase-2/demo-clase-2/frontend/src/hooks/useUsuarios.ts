import { useState } from "react";
import { crearUsuario, fetchUsuarios } from "../api/usuarios.api.ts";
import type { NuevoUsuarioInput, Usuario } from "../types/api.types.ts";
import type { EstadoCarga, EstadoUsuarios } from "../types/tareas.types.ts";
import { useCarga } from "./useCarga.ts";

/**
 * La lista de usuarios: los que vienen de la API al abrir la app más los que se crean después.
 * @returns El estado de carga con la lista completa, y `agregar` para crear uno nuevo.
 */
export function useUsuarios(): EstadoUsuarios {
  const cargados = useCarga(fetchUsuarios);
  const [nuevos, setNuevos] = useState<Usuario[]>([]);

  const usuarios: EstadoCarga<Usuario[]> =
    cargados.estado === "listo" ? { estado: "listo", datos: [...cargados.datos, ...nuevos] } : cargados;

  /** Crea el usuario en la API y lo pone al final de la lista (igual que el orden por id del backend). */
  async function agregar(datos: NuevoUsuarioInput): Promise<Usuario> {
    const usuario = await crearUsuario(datos);
    setNuevos((actuales) => [...actuales, usuario]);
    return usuario;
  }

  return { usuarios, agregar };
}
