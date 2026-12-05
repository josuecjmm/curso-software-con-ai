/** Tablas que muestra el panel "La base de datos en vivo". */
export const TABLAS_VISIBLES = ["usuarios", "tareas", "etiquetas", "tarea_etiquetas", "migraciones"] as const;

/** Parte del mensaje de SQLite cuando falla una llave foránea. */
export const ERROR_LLAVE_FORANEA = "FOREIGN KEY";

/** Nombre del archivo de la base de datos de desarrollo, dentro de `database/`. */
export const ARCHIVO_DB_POR_DEFECTO = "mis-tareas.db";

/** Parte del mensaje de SQLite cuando se repite un valor que debe ser único (como el email). */
export const ERROR_UNICO = "UNIQUE";
