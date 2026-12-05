// Puertos y datos de ejemplo que usan las pruebas.

/** Las pruebas levantan su propio backend en este puerto (el de desarrollo es 3001). */
export const PUERTO_API_PRUEBAS = 3101;

/** Las pruebas levantan su propio frontend en este puerto (el de desarrollo es 5173). */
export const PUERTO_WEB_PRUEBAS = 5174;

/** Usuarios que carga `database/seed.ts`. */
export const USUARIOS_DE_EJEMPLO = { ana: 1, luis: 2 } as const;

/** Etiquetas que carga `database/seed.ts`. */
export const ETIQUETAS_DE_EJEMPLO = { casa: 1, trabajo: 2, estudio: 3, urgente: 4 } as const;

/** Un id que nunca existe. */
export const ID_INEXISTENTE = 123456;

/** Email de un usuario de ejemplo, para probar que no se puede repetir. */
export const EMAIL_DE_ANA = "ana@ejemplo.com";

/**
 * Un email que no se repite entre pruebas ni entre corridas (no hay DELETE de usuarios).
 * @param prefijo - Inicio del email, para reconocerlo en la base de datos.
 */
export function emailUnico(prefijo: string): string {
  return `${prefijo}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}@prueba.com`;
}

/**
 * Un título que no se repite entre pruebas, para que no choquen (la API no deja repetir una tarea pendiente).
 * @param texto - Inicio del título.
 */
export function tituloUnico(texto: string): string {
  return `${texto} ${Date.now().toString().slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
}

/** Tareas pendientes de cada usuario en `database/seed.ts`, para probar las repetidas. */
export const PENDIENTES_DE_EJEMPLO = {
  ana: "Estudiar JavaScript",
  anaConAcento: "Preparar la presentación",
  luis: "Pagar el internet",
} as const;

/** Una tarea hecha de Ana en `database/seed.ts`: se puede volver a agregar. */
export const HECHA_DE_ANA = "Comprar pan";
