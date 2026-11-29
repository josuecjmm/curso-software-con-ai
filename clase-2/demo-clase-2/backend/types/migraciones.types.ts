/** Un archivo de migración, ya leído y separado en sus dos partes. */
export type Migracion = {
  /** Nombre del archivo, por ejemplo "002_crear_tareas.sql". */
  nombre: string;
  /** SQL que aplica el cambio (sección `-- up`). */
  up: string;
  /** SQL que lo deshace (sección `-- down`). */
  down: string;
};

/** Opciones de los scripts de base de datos. */
export type OpcionesScript = {
  /** No imprimir nada en la terminal (lo usan el servidor y las pruebas). */
  silencioso?: boolean;
};
