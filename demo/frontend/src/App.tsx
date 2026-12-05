import { useRef, useState } from "react";
import { fetchEtiquetas } from "./api/etiquetas.api.ts";
import { PanelBaseDeDatos } from "./components/base-de-datos/PanelBaseDeDatos.tsx";
import { Encabezado } from "./components/layout/Encabezado.tsx";
import { NuevaTarea } from "./components/tareas/NuevaTarea.tsx";
import { ResumenTareas } from "./components/tareas/ResumenTareas.tsx";
import { SeccionTareas } from "./components/tareas/SeccionTareas.tsx";
import { AnuncioLector } from "./components/ui/AnuncioLector.tsx";
import { NuevoUsuario } from "./components/usuarios/NuevoUsuario.tsx";
import { MensajeError } from "./components/ui/MensajeError.tsx";
import { FILTRO_INICIAL } from "./constants/tareas.ts";
import { usuarioAgregadoMensaje } from "./constants/textos.ts";
import { useCarga } from "./hooks/useCarga.ts";
import { useTareas } from "./hooks/useTareas.ts";
import { useTituloPestana } from "./hooks/useTituloPestana.ts";
import { useUsuarios } from "./hooks/useUsuarios.ts";
import { calcularProgreso, contarTareas, filtrarTareas } from "./lib/tareas.ts";
import { nombreCompleto } from "./lib/usuarios.ts";
import type { NuevoUsuarioInput, Tarea } from "./types/api.types.ts";
import type { Filtro } from "./types/tareas.types.ts";

/** La app completa: arma la pantalla y guarda el estado que comparten las piezas. */
export function App() {
  // ---------- Estado: lo que la app "recuerda" ----------
  // Cada vez que cambia un estado, React vuelve a dibujar lo que depende de él.
  const { usuarios, agregar: agregarUsuario } = useUsuarios();
  const etiquetas = useCarga(fetchEtiquetas);
  const [usuarioElegido, setUsuarioElegido] = useState<number>();
  const [filtro, setFiltro] = useState<Filtro>(FILTRO_INICIAL);
  const [anuncio, setAnuncio] = useState(""); // lo que escucha un lector de pantalla
  const [versionDb, setVersionDb] = useState(0); // sube cada vez que cambia algo en la base de datos
  const tituloLista = useRef<HTMLHeadingElement>(null);

  const listaUsuarios = usuarios.estado === "listo" ? usuarios.datos : [];
  const usuarioId = usuarioElegido ?? listaUsuarios[0]?.id;

  /** Avisa al lector de pantalla y hace que el panel de base de datos se vuelva a cargar. */
  function avisar(mensaje: string) {
    setAnuncio(mensaje);
    setVersionDb((version) => version + 1);
  }

  const { tareas, cargando, error, limpiarError, agregar, alternar, borrar } = useTareas(usuarioId, avisar);

  // ---------- Valores derivados: se recalculan solos en cada render ----------
  const conteo = contarTareas(tareas);
  const progreso = calcularProgreso(conteo);
  const visibles = filtrarTareas(tareas, filtro);
  const usuarioActual = listaUsuarios.find((usuario) => usuario.id === usuarioId);
  const nombreUsuario = usuarioActual && nombreCompleto(usuarioActual);
  useTituloPestana(conteo.pendientes);

  /** Crea el usuario, lo elige en el selector (para ver su lista, vacía) y avisa. */
  async function crearYElegirUsuario(datos: NuevoUsuarioInput) {
    const usuario = await agregarUsuario(datos);
    setUsuarioElegido(usuario.id);
    setFiltro(FILTRO_INICIAL);
    avisar(usuarioAgregadoMensaje(nombreCompleto(usuario)));
  }

  /** Borra la tarea y mueve el foco al título, para que no se pierda al desaparecer el botón. */
  async function borrarYEnfocar(tarea: Tarea) {
    await borrar(tarea);
    tituloLista.current?.focus();
  }

  const errorDeCarga = usuarios.estado === "error" ? usuarios.mensaje : "";
  const mensajeError = error || errorDeCarga;

  return (
    <>
      <a className="saltar" href="#lista">
        Saltar a la lista de tareas
      </a>

      <Encabezado
        usuarios={listaUsuarios}
        usuarioId={usuarioId}
        onCambiarUsuario={(nuevoUsuarioId) => {
          setUsuarioElegido(nuevoUsuarioId);
          setFiltro(FILTRO_INICIAL);
        }}
      />

      <AnuncioLector mensaje={anuncio} />
      {mensajeError && <MensajeError mensaje={mensajeError} onCerrar={limpiarError} />}

      <div className="contenido">
        <NuevoUsuario onAgregar={crearYElegirUsuario} />

        <main className="tarjeta">
          <NuevaTarea
            etiquetas={etiquetas.estado === "listo" ? etiquetas.datos : []}
            tareas={tareas}
            onAgregar={agregar}
            onAnunciar={setAnuncio}
            deshabilitado={!usuarioId}
          />
          <ResumenTareas conteo={conteo} progreso={progreso} />
          <SeccionTareas
            nombreUsuario={nombreUsuario}
            conteo={conteo}
            filtro={filtro}
            onCambiarFiltro={setFiltro}
            refTitulo={tituloLista}
            tareas={visibles}
            cargando={cargando}
            onAlternar={alternar}
            onBorrar={borrarYEnfocar}
          />
        </main>

        <PanelBaseDeDatos version={versionDb} />
      </div>
    </>
  );
}
