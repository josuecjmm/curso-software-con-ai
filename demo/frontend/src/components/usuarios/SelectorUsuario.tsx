import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { TEXTOS, sinUsuariosQueCoincidan, usuariosEncontradosMensaje } from "../../constants/textos.ts";
import { MAXIMO_RESULTADOS_BUSQUEDA } from "../../constants/usuarios.ts";
import { buscarUsuarios, nombreCompleto, terminosDeBusqueda } from "../../lib/usuarios.ts";
import type { Usuario } from "../../types/api.types.ts";
import type { SelectorUsuarioProps } from "../../types/components.types.ts";
import { AvatarUsuario } from "./AvatarUsuario.tsx";
import { OpcionUsuario } from "./OpcionUsuario.tsx";

/**
 * Botón con el usuario actual que abre un buscador con autocomplete (patrón ARIA combobox).
 * Se usa con mouse o solo con teclado: ↓ abre, ↑ ↓ mueven, Enter elige, Esc cierra.
 */
export function SelectorUsuario({ usuarios, usuarioId, onCambiarUsuario }: SelectorUsuarioProps) {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [indiceActivo, setIndiceActivo] = useState(0);
  const contenedor = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  const idBase = useId();
  const idEtiqueta = `${idBase}-etiqueta`;
  const idBoton = `${idBase}-boton`;
  const idPanel = `${idBase}-panel`;
  const idLista = `${idBase}-lista`;
  const idOpcion = (usuario: Usuario) => `${idBase}-opcion-${usuario.id}`;

  // ---------- Valores derivados ----------
  const usuarioActual = usuarios.find((usuario) => usuario.id === usuarioId);
  const hayBusqueda = busqueda.trim() !== "";
  const encontrados = buscarUsuarios(usuarios, busqueda);
  const visibles = hayBusqueda ? encontrados.slice(0, MAXIMO_RESULTADOS_BUSQUEDA) : encontrados;
  const terminos = terminosDeBusqueda(busqueda);
  const activo = visibles[Math.min(indiceActivo, visibles.length - 1)];

  /** Abre el buscador vacío, con el usuario actual resaltado. */
  function abrir() {
    setBusqueda("");
    setIndiceActivo(Math.max(0, usuarios.findIndex((usuario) => usuario.id === usuarioId)));
    setAbierto(true);
  }

  /** Cierra el buscador; con teclado, el foco vuelve al botón para no perderse. */
  function cerrar(devolverFoco: boolean) {
    setAbierto(false);
    if (devolverFoco) boton.current?.focus();
  }

  function elegir(usuario: Usuario) {
    cerrar(true);
    if (usuario.id !== usuarioId) onCambiarUsuario(usuario.id);
  }

  function moverResaltado(paso: number) {
    if (visibles.length === 0) return;
    const actual = Math.min(indiceActivo, visibles.length - 1);
    setIndiceActivo((actual + paso + visibles.length) % visibles.length);
  }

  function teclaEnBuscador(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
      evento.preventDefault(); // que el cursor no salte al inicio o al final del texto
      moverResaltado(evento.key === "ArrowDown" ? 1 : -1);
    } else if (evento.key === "Enter") {
      evento.preventDefault();
      if (activo) elegir(activo.usuario);
    } else if (evento.key === "Escape") {
      evento.preventDefault();
      cerrar(true);
    }
  }

  // Un clic fuera del selector lo cierra sin cambiar de usuario.
  useEffect(() => {
    if (!abierto) return;
    function clicAfuera(evento: MouseEvent) {
      if (!contenedor.current?.contains(evento.target as Node)) setAbierto(false);
    }
    document.addEventListener("mousedown", clicAfuera);
    return () => document.removeEventListener("mousedown", clicAfuera);
  }, [abierto]);

  // El usuario resaltado siempre queda a la vista dentro de la lista.
  const idActivo = activo && idOpcion(activo.usuario);
  useEffect(() => {
    if (idActivo) document.getElementById(idActivo)?.scrollIntoView({ block: "nearest" });
  }, [idActivo]);

  return (
    <div className="selector-usuario" ref={contenedor}>
      <span id={idEtiqueta}>{TEXTOS.USUARIO}</span>
      <button
        ref={boton}
        id={idBoton}
        type="button"
        className="boton-usuario"
        aria-labelledby={`${idEtiqueta} ${idBoton}`}
        aria-expanded={abierto}
        aria-controls={abierto ? idPanel : undefined}
        onClick={() => (abierto ? cerrar(false) : abrir())}
        onKeyDown={(evento) => {
          if (evento.key === "ArrowDown" && !abierto) {
            evento.preventDefault();
            abrir();
          }
        }}
      >
        {usuarioActual && <AvatarUsuario usuario={usuarioActual} />}
        <span>{usuarioActual ? nombreCompleto(usuarioActual) : TEXTOS.CARGANDO}</span>
        <span className="flecha" aria-hidden="true">▾</span>
      </button>

      {abierto && (
        <div
          id={idPanel}
          className="panel-usuarios"
          // Si el foco sale del selector con Tab, se cierra.
          onBlur={(evento) => {
            if (evento.relatedTarget && !contenedor.current?.contains(evento.relatedTarget)) setAbierto(false);
          }}
        >
          <input
            type="text"
            role="combobox"
            className="buscar-usuario"
            aria-label={TEXTOS.BUSCAR_USUARIO}
            placeholder={TEXTOS.BUSCAR_USUARIO_EJEMPLO}
            autoComplete="off"
            spellCheck={false}
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls={idLista}
            aria-activedescendant={idActivo}
            value={busqueda}
            onChange={(evento) => {
              setBusqueda(evento.target.value);
              setIndiceActivo(0);
            }}
            onKeyDown={teclaEnBuscador}
            autoFocus
          />
          <ul id={idLista} role="listbox" aria-label={TEXTOS.LISTA_USUARIOS} className="lista-usuarios">
            {visibles.length === 0 ? (
              <li role="option" aria-selected="false" aria-disabled="true" className="sin-usuarios">
                {sinUsuariosQueCoincidan(busqueda.trim())}
              </li>
            ) : (
              visibles.map((resultado, indice) => (
                <OpcionUsuario
                  key={resultado.usuario.id}
                  id={idOpcion(resultado.usuario)}
                  resultado={resultado}
                  terminos={terminos}
                  activa={resultado === activo}
                  esActual={resultado.usuario.id === usuarioId}
                  onElegir={() => elegir(resultado.usuario)}
                  onResaltar={() => setIndiceActivo(indice)}
                />
              ))
            )}
          </ul>
          <p className="solo-lector" role="status" aria-live="polite">
            {hayBusqueda ? usuariosEncontradosMensaje(encontrados.length) : ""}
          </p>
        </div>
      )}
    </div>
  );
}
