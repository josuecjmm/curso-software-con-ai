import type { NuevaTareaInput, NuevoUsuarioInput, Tarea, Usuario } from "./api.types.ts";

/** Qué tareas se muestran en la lista. */
export type Filtro = "todas" | "pendientes" | "hechas";

/** Un botón de filtro. */
export type OpcionFiltro = {
  valor: Filtro;
  texto: string;
};

/** Cuántas tareas hay en cada filtro. */
export type ConteoTareas = Record<Filtro, number>;

/** Lo que llena el formulario: una tarea nueva sin su dueño (lo pone la app). */
export type NuevaTareaFormulario = Omit<NuevaTareaInput, "usuarioId">;

/** Lo que devuelve `useTareas`. */
export type EstadoTareas = {
  tareas: Tarea[];
  cargando: boolean;
  /** Mensaje del último error, o "" si no hay. */
  error: string;
  limpiarError: () => void;
  agregar: (datos: NuevaTareaFormulario) => Promise<void>;
  alternar: (tarea: Tarea) => Promise<void>;
  borrar: (tarea: Tarea) => Promise<void>;
};

/** Estado de algo que se carga una sola vez (usuarios, etiquetas). */
export type EstadoCarga<Datos> =
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string }
  | { estado: "listo"; datos: Datos };

/** Lo que devuelve `useUsuarios`. */
export type EstadoUsuarios = {
  usuarios: EstadoCarga<Usuario[]>;
  /** Crea el usuario en la API, lo suma a la lista y lo devuelve. */
  agregar: (datos: NuevoUsuarioInput) => Promise<Usuario>;
};

/** Campo del formulario de usuario que tiene el error. */
export type CampoUsuario = "nombre" | "email";

/** Error del formulario de usuario: qué campo y qué mensaje. */
export type ErrorFormularioUsuario = {
  campo: CampoUsuario;
  mensaje: string;
};

/** Una tarea de la lista fija de comunes, con el nombre de su etiqueta sugerida (o `null`). */
export type TareaComun = {
  titulo: string;
  etiqueta: string | null;
};

/** De dónde sale una sugerencia: de las tareas del usuario o de la lista de comunes. */
export type OrigenSugerencia = "ya-usada" | "comun";

/** Una tarea que se puede sugerir al escribir el título. */
export type SugerenciaTarea = {
  titulo: string;
  /** Nombres de las etiquetas que se marcan al elegirla. */
  etiquetas: string[];
  origen: OrigenSugerencia;
};

/** Una sugerencia encontrada por `buscarSugerencias`. */
export type ResultadoSugerencia = SugerenciaTarea & {
  /** Más alto, más arriba en la lista. */
  puntaje: number;
};
