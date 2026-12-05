import { type FormEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { toErrorMessage } from "../../api/client.ts";
import {
  AVISO_CARACTERES_RESTANTES,
  LETRAS_MINIMAS_SUGERENCIA,
  NOMBRES_PRIORIDAD,
  PRIORIDAD_POR_DEFECTO,
  PRIORIDADES,
  TAREAS_COMUNES,
  TITULO_MAXIMO,
} from "../../constants/tareas.ts";
import { TEXTOS, sugerenciaElegidaMensaje, sugerenciasMensaje } from "../../constants/textos.ts";
import type { Prioridad } from "../../types/api.types.ts";
import { variableColor } from "../../lib/estilos.ts";
import { armarCandidatos, buscarSugerencias, esTituloRepetido, idsDeEtiquetas } from "../../lib/sugerencias.ts";
import { terminosDeBusqueda } from "../../lib/usuarios.ts";
import type { NuevaTareaProps } from "../../types/components.types.ts";
import type { ResultadoSugerencia } from "../../types/tareas.types.ts";
import { SugerenciasTarea } from "./SugerenciasTarea.tsx";

/**
 * Formulario para agregar una tarea: título, prioridad y etiquetas.
 * El título es un combobox ARIA: desde 3 letras sugiere tareas comunes y las que el usuario ya usó.
 * ↓ entra a la lista, ↑ ↓ mueven, Enter elige, Esc cierra. Sin presionar ↓, Enter agrega lo escrito.
 */
export function NuevaTarea({ etiquetas, tareas, onAgregar, onAnunciar, deshabilitado }: NuevaTareaProps) {
  const [titulo, setTitulo] = useState("");
  const [prioridad, setPrioridad] = useState<Prioridad>(PRIORIDAD_POR_DEFECTO);
  const [elegidas, setElegidas] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const [indiceActivo, setIndiceActivo] = useState(-1);
  const [avisoSugerencia, setAvisoSugerencia] = useState("");
  const campoTitulo = useRef<HTMLInputElement>(null);

  const idBase = useId();
  const idLista = `${idBase}-sugerencias`;
  const idOpcion = (indice: number) => `${idBase}-sugerencia-${indice}`;

  // ---------- Valores derivados ----------
  const restantes = TITULO_MAXIMO - titulo.length;
  const sugerencias = buscarSugerencias(armarCandidatos(tareas, TAREAS_COMUNES), titulo);
  const hayBusqueda = titulo.trim().length >= LETRAS_MINIMAS_SUGERENCIA;
  const listaVisible = abierto && sugerencias.length > 0;
  const activo = listaVisible && indiceActivo < sugerencias.length ? indiceActivo : -1;
  const terminos = terminosDeBusqueda(titulo);
  const avisoLector = avisoSugerencia || (abierto && hayBusqueda ? sugerenciasMensaje(sugerencias.length) : "");

  // Cuántas sugerencias hay, o cuál se eligió, se anuncia en la región "en vivo" de la app.
  useEffect(() => {
    if (avisoLector) onAnunciar(avisoLector);
  }, [avisoLector, onAnunciar]);

  // La sugerencia resaltada siempre queda a la vista dentro de la lista.
  const idActivo = activo >= 0 ? idOpcion(activo) : undefined;
  useEffect(() => {
    if (idActivo) document.getElementById(idActivo)?.scrollIntoView({ block: "nearest" });
  }, [idActivo]);

  /** Pone o quita una etiqueta de las elegidas. */
  function alternarEtiqueta(etiquetaId: number) {
    setElegidas((actuales) =>
      actuales.includes(etiquetaId) ? actuales.filter((elegida) => elegida !== etiquetaId) : [...actuales, etiquetaId],
    );
  }

  /** Cierra la lista sin elegir nada. */
  function cerrarSugerencias() {
    setAbierto(false);
    setIndiceActivo(-1);
  }

  /** Llena el título y marca las etiquetas de la sugerencia, sin quitar las que ya estaban. No agrega la tarea. */
  function elegirSugerencia(sugerencia: ResultadoSugerencia) {
    setTitulo(sugerencia.titulo);
    const ids = idsDeEtiquetas(sugerencia, etiquetas);
    setElegidas((actuales) => [...actuales, ...ids.filter((etiquetaId) => !actuales.includes(etiquetaId))]);
    setError("");
    setAvisoSugerencia(sugerenciaElegidaMensaje(sugerencia.titulo, sugerencia.etiquetas));
    cerrarSugerencias();
    campoTitulo.current?.focus();
  }

  /** Mueve el resaltado dentro de la lista (abre la lista si estaba cerrada). */
  function moverResaltado(paso: number) {
    setAbierto(true);
    const cantidad = sugerencias.length;
    if (activo === -1) setIndiceActivo(paso > 0 ? 0 : cantidad - 1);
    else setIndiceActivo((activo + paso + cantidad) % cantidad);
  }

  /** Teclas del combobox. Enter solo elige si hay una sugerencia resaltada; si no, agrega la tarea. */
  function teclaEnTitulo(evento: KeyboardEvent<HTMLInputElement>) {
    if ((evento.key === "ArrowDown" || evento.key === "ArrowUp") && sugerencias.length > 0) {
      evento.preventDefault(); // que el cursor no salte al inicio o al final del texto
      moverResaltado(evento.key === "ArrowDown" ? 1 : -1);
    } else if (evento.key === "Enter" && activo >= 0) {
      evento.preventDefault(); // elige la sugerencia en vez de mandar el formulario
      elegirSugerencia(sugerencias[activo]);
    } else if (evento.key === "Escape" && listaVisible) {
      evento.preventDefault();
      cerrarSugerencias();
    }
  }

  /** Valida, manda la tarea y deja el formulario listo para la siguiente. */
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // evita que el navegador recargue la página
    cerrarSugerencias();
    if (!titulo.trim()) {
      setError(TEXTOS.TITULO_VACIO);
      campoTitulo.current?.focus();
      return;
    }
    if (esTituloRepetido(tareas, titulo)) {
      setError(TEXTOS.TAREA_REPETIDA);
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
      setAvisoSugerencia("");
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
          <div className="combo-titulo">
            <input
              id="titulo"
              ref={campoTitulo}
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={listaVisible}
              aria-controls={idLista}
              aria-activedescendant={idActivo}
              value={titulo}
              onChange={(evento) => {
                setTitulo(evento.target.value);
                setAbierto(true);
                setIndiceActivo(-1);
                setAvisoSugerencia("");
                if (error) setError("");
              }}
              onKeyDown={teclaEnTitulo}
              onBlur={cerrarSugerencias}
              maxLength={TITULO_MAXIMO}
              placeholder="Ej.: Estudiar React"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "titulo-error titulo-contador" : "titulo-contador"}
              disabled={deshabilitado}
            />
            {listaVisible && (
              <SugerenciasTarea
                id={idLista}
                sugerencias={sugerencias}
                terminos={terminos}
                indiceActivo={activo}
                idOpcion={idOpcion}
                onElegir={elegirSugerencia}
                onResaltar={setIndiceActivo}
              />
            )}
          </div>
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
