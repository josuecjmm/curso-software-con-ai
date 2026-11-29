// La única función que habla con el backend. fetch() hace el request HTTP y el backend responde JSON.
import { API_BASE } from "../constants/api.ts";
import { TEXTOS } from "../constants/textos.ts";

/**
 * Arma un Error con el mensaje `{ error }` del servidor, o con `respaldo` si no trae uno.
 * @param respuesta - Respuesta que no fue OK.
 * @param respaldo - Mensaje si el cuerpo no tiene `error`.
 */
export async function toApiError(respuesta: Response, respaldo: string): Promise<Error> {
  try {
    const cuerpo: unknown = await respuesta.json();
    if (typeof cuerpo === "object" && cuerpo !== null && "error" in cuerpo && typeof cuerpo.error === "string") {
      return new Error(cuerpo.error);
    }
  } catch {
    // No era JSON: usamos el respaldo.
  }
  return new Error(`${respaldo} (HTTP ${respuesta.status})`);
}

/**
 * El mensaje para mostrar de algo que se atrapó con `catch`.
 * @param error - Lo que se atrapó.
 * @param respaldo - Mensaje si no es un Error.
 */
export function toErrorMessage(error: unknown, respaldo: string = TEXTOS.ALGO_SALIO_MAL): string {
  return error instanceof Error ? error.message : respaldo;
}

/**
 * Hace un request a la API y devuelve el JSON de la respuesta.
 * @param ruta - Ruta después de `/api`, por ejemplo "/tareas?usuarioId=1".
 * @param opciones - Método y cuerpo (el cuerpo se convierte a JSON).
 * @param respaldo - Mensaje de error si el servidor no manda uno.
 * @throws Con el mensaje del servidor si la respuesta no es 2xx.
 */
export async function pedir<Respuesta>(
  ruta: string,
  { metodo = "GET", cuerpo }: { metodo?: string; cuerpo?: unknown } = {},
  respaldo: string = TEXTOS.ALGO_SALIO_MAL,
): Promise<Respuesta> {
  const respuesta = await fetch(`${API_BASE}${ruta}`, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  if (!respuesta.ok) throw await toApiError(respuesta, respaldo);
  if (respuesta.status === 204) return undefined as Respuesta;
  return (await respuesta.json()) as Respuesta;
}
