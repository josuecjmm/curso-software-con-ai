import { useEffect, useState } from "react";
import { toErrorMessage } from "../api/client.ts";
import { actualizarTarea, borrarTarea, crearTarea, fetchTareas } from "../api/tareas.api.ts";
import { tareaAgregadaMensaje, tareaEliminadaMensaje, tareaMarcadaMensaje } from "../constants/textos.ts";
import { reemplazarTarea, tareaAlternada } from "../lib/tareas.ts";
import type { Tarea } from "../types/api.types.ts";
import type { EstadoTareas, NuevaTareaFormulario } from "../types/tareas.types.ts";

/**
 * Las tareas de un usuario y las acciones para cambiarlas. Cada acción llama a la API y actualiza el estado:
 * React vuelve a dibujar todo lo que depende de `tareas`.
 * @param usuarioId - Dueño de las tareas (`undefined` mientras cargan los usuarios).
 * @param avisar - Se llama después de cada cambio con un mensaje para el lector de pantalla.
 */
export function useTareas(usuarioId: number | undefined, avisar: (mensaje: string) => void): EstadoTareas {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Cuando cambia el usuario, se cargan SUS tareas (relación uno a muchos).
  useEffect(() => {
    if (!usuarioId) return;
    let vigente = true;
    setCargando(true);
    fetchTareas(usuarioId)
      .then((lista) => vigente && setTareas(lista))
      .catch((fallo: unknown) => vigente && setError(toErrorMessage(fallo)))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [usuarioId]);

  /** Crea la tarea y la pone primero en la lista. Si falla, el formulario muestra el error. */
  async function agregar(datos: NuevaTareaFormulario): Promise<void> {
    if (!usuarioId) return;
    const nueva = await crearTarea({ ...datos, usuarioId });
    setTareas((actuales) => [nueva, ...actuales]);
    avisar(tareaAgregadaMensaje(nueva.titulo));
  }

  /**
   * Marca o desmarca la tarea. Es "optimista": la pantalla cambia al instante y luego confirma con el backend.
   * Si el backend falla, regresa al estado anterior.
   */
  async function alternar(tarea: Tarea): Promise<void> {
    setTareas((actuales) => reemplazarTarea(actuales, { ...tarea, hecha: !tarea.hecha }));
    try {
      const cambiada = await actualizarTarea(tarea.id, tareaAlternada(tarea)); // PUT: la tarea completa
      setTareas((actuales) => reemplazarTarea(actuales, cambiada));
      avisar(tareaMarcadaMensaje(cambiada.titulo, cambiada.hecha));
    } catch (fallo) {
      setTareas((actuales) => reemplazarTarea(actuales, tarea));
      setError(toErrorMessage(fallo));
    }
  }

  /** Borra la tarea y la quita de la lista. */
  async function borrar(tarea: Tarea): Promise<void> {
    try {
      await borrarTarea(tarea.id);
      setTareas((actuales) => actuales.filter((actual) => actual.id !== tarea.id));
      avisar(tareaEliminadaMensaje(tarea.titulo));
    } catch (fallo) {
      setError(toErrorMessage(fallo));
    }
  }

  return { tareas, cargando, error, limpiarError: () => setError(""), agregar, alternar, borrar };
}
