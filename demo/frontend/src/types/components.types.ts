// Props de todos los componentes.
import type { RefObject } from "react";
import type { Etiqueta, NuevoUsuarioInput, Tarea, Usuario } from "./api.types.ts";
import type { ConteoTareas, Filtro, NuevaTareaFormulario, ResultadoSugerencia } from "./tareas.types.ts";
import type { ResultadoBusquedaUsuario } from "./usuarios.types.ts";

export type EncabezadoProps = {
  usuarios: Usuario[];
  usuarioId: number | undefined;
  onCambiarUsuario: (usuarioId: number) => void;
};

/** El selector de usuario recibe lo mismo que el encabezado. */
export type SelectorUsuarioProps = EncabezadoProps;

export type AvatarUsuarioProps = {
  usuario: Pick<Usuario, "id" | "nombre" | "apellido">;
};

export type TextoResaltadoProps = {
  texto: string;
  /** Palabras buscadas, normalizadas: sus letras se resaltan en el texto. */
  terminos: string[];
};

export type OpcionUsuarioProps = {
  id: string;
  resultado: ResultadoBusquedaUsuario;
  terminos: string[];
  activa: boolean;
  esActual: boolean;
  onElegir: () => void;
  onResaltar: () => void;
};

export type NuevoUsuarioProps = {
  onAgregar: (datos: NuevoUsuarioInput) => Promise<void>;
};

export type MensajeErrorProps = {
  mensaje: string;
  onCerrar: () => void;
};

export type AnuncioLectorProps = {
  /** Texto que lee el lector de pantalla cuando cambia. */
  mensaje: string;
};

export type NuevaTareaProps = {
  etiquetas: Etiqueta[];
  /** Todas las tareas del usuario: dan las sugerencias ya usadas y sirven para no repetir una pendiente. */
  tareas: Tarea[];
  onAgregar: (datos: NuevaTareaFormulario) => Promise<void>;
  /** Manda un aviso al lector de pantalla (la región "en vivo" única de la app). */
  onAnunciar: (mensaje: string) => void;
  deshabilitado: boolean;
};

export type SugerenciasTareaProps = {
  id: string;
  sugerencias: ResultadoSugerencia[];
  /** Palabras escritas, normalizadas, para resaltarlas. */
  terminos: string[];
  /** Posición de la sugerencia resaltada con el teclado, o -1 si ninguna. */
  indiceActivo: number;
  /** Id de la opción en esa posición (lo usa `aria-activedescendant`). */
  idOpcion: (indice: number) => string;
  onElegir: (sugerencia: ResultadoSugerencia) => void;
  onResaltar: (indice: number) => void;
};

export type OpcionSugerenciaProps = {
  id: string;
  sugerencia: ResultadoSugerencia;
  terminos: string[];
  activa: boolean;
  onElegir: () => void;
  onResaltar: () => void;
};

export type ResumenTareasProps = {
  conteo: ConteoTareas;
  /** Porcentaje de tareas hechas, de 0 a 100. */
  progreso: number;
};

export type FiltrosProps = {
  filtro: Filtro;
  onCambiar: (filtro: Filtro) => void;
  conteo: ConteoTareas;
};

export type ListaTareasProps = {
  tareas: Tarea[];
  filtro: Filtro;
  cargando: boolean;
  onAlternar: (tarea: Tarea) => void;
  onBorrar: (tarea: Tarea) => void;
};

export type SeccionTareasProps = ListaTareasProps & {
  nombreUsuario: string | undefined;
  conteo: ConteoTareas;
  onCambiarFiltro: (filtro: Filtro) => void;
  /** Título de la sección: recibe el foco al borrar una tarea, para que no se pierda. */
  refTitulo: RefObject<HTMLHeadingElement | null>;
};

export type TareaItemProps = {
  tarea: Tarea;
  onAlternar: (tarea: Tarea) => void;
  onBorrar: (tarea: Tarea) => void;
};

export type PanelBaseDeDatosProps = {
  /** Sube cada vez que algo cambia en la base de datos, para volver a cargar las tablas. */
  version: number;
};
