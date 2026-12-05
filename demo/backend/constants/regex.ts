/** Un id válido en la URL: entero positivo sin ceros a la izquierda. Ejemplo: "42". */
export const ID_PATTERN = /^[1-9]\d*$/;

/** Consulta SQL que solo lee datos. Ejemplo: "SELECT * FROM tareas". */
export const CONSULTA_DE_LECTURA_PATTERN = /^\s*(select|with|pragma)/i;

/** Línea que separa las partes de una migración. Ejemplo: "-- up" o "-- down". */
export const SEPARADOR_MIGRACION_PATTERN = /^--\s*(?:up|down)\s*$/m;

/** Un email con forma válida: algo@dominio.ext, sin espacios. Ejemplo: "ana@ejemplo.com". */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
