import { type FormEvent, useRef, useState } from "react";
import { toErrorMessage } from "../../api/client.ts";
import {
  AVISO_CARACTERES_RESTANTES,
  NOMBRES_PRIORIDAD,
  PRIORIDAD_POR_DEFECTO,
  PRIORIDADES,
  TITULO_MAXIMO,
} from "../../constants/tareas.ts";
import { TEXTOS } from "../../constants/textos.ts";
import type { Prioridad } from "../../types/api.types.ts";
import { variableColor } from "../../lib/estilos.ts";
import type { NuevaTareaProps } from "../../types/components.types.ts";

/** Formulario para agregar una tarea: título, prioridad y etiquetas. */
export function NuevaTarea({ etiquetas, onAgregar, deshabilitado }: NuevaTareaProps) {
  const [titulo, setTitulo] = useState("");
  const [prioridad, setPrioridad] = useState<Prioridad>(PRIORIDAD_POR_DEFECTO);
  const [elegidas, setElegidas] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const campoTitulo = useRef<HTMLInputElement>(null);

  const restantes = TITULO_MAXIMO - titulo.length;

  /** Pone o quita una etiqueta de las elegidas. */
  function alternarEtiqueta(etiquetaId: number) {
    setElegidas((actuales) =>
      actuales.includes(etiquetaId) ? actuales.filter((elegida) => elegida !== etiquetaId) : [...actuales, etiquetaId],
    );
  }

  /** Valida, manda la tarea y deja el formulario listo para la siguiente. */
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // evita que el navegador recargue la página
    if (!titulo.trim()) {
      setError(TEXTOS.TITULO_VACIO);
      campoTitulo.current?.focus();
      return;
    }
    setEnviando(true);
    try {
      await onAgregar({ titulo, prioridad, etiquetas: elegidas });
      setTitulo("");
      setPrioridad(PRIORIDAD_POR_DEFECTO);
      setElegidas([]);
      setError("");
    } catch (fallo) {
      setError(toErrorMessage(fallo));
    } finally {
      setEnviando(false);
      campoTitulo.current?.focus();
    }
  }

  return (
    <form className="nueva" onSubmit={enviar} noValidate aria-label="Formulario para agregar tareas">
      <div className="campo">
        <label htmlFor="titulo">Nueva tarea</label>
        <div className="fila">
          <input
            id="titulo"
            ref={campoTitulo}
            value={titulo}
            onChange={(evento) => {
              setTitulo(evento.target.value);
              if (error) setError("");
            }}
            maxLength={TITULO_MAXIMO}
            placeholder="Ej.: Estudiar React"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "titulo-error titulo-contador" : "titulo-contador"}
            disabled={deshabilitado}
          />
          <button type="submit" className="primario" disabled={enviando || deshabilitado}>
            {enviando ? "Guardando…" : "Agregar"}
          </button>
        </div>
        <div className="ayuda">
          {error ? (
            <span id="titulo-error" className="error-campo" role="alert">
              {error}
            </span>
          ) : (
            <span />
          )}
          {/* Reactividad: este número cambia con cada tecla */}
          <span id="titulo-contador" className={restantes < AVISO_CARACTERES_RESTANTES ? "contador alerta" : "contador"}>
            {titulo.length}/{TITULO_MAXIMO}
          </span>
        </div>
      </div>

      <div className="opciones">
        <label className="campo-chico">
          <span>Prioridad</span>
          <select value={prioridad} onChange={(evento) => setPrioridad(evento.target.value as Prioridad)}>
            {PRIORIDADES.map((opcion) => (
              <option key={opcion} value={opcion}>
                {NOMBRES_PRIORIDAD[opcion]}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="etiquetas">
          <legend>Etiquetas</legend>
          {etiquetas.map((etiqueta) => (
            <label key={etiqueta.id} className="chip-check" style={variableColor(etiqueta.color)}>
              <input
                type="checkbox"
                checked={elegidas.includes(etiqueta.id)}
                onChange={() => alternarEtiqueta(etiqueta.id)}
              />
              {etiqueta.nombre}
            </label>
          ))}
        </fieldset>
      </div>
    </form>
  );
}
