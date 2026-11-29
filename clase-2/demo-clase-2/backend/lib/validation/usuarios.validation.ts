import { ERROR_MESSAGES } from "../../constants/http.ts";
import { EMAIL_PATTERN } from "../../constants/regex.ts";
import { APELLIDO_MAXIMO, EMAIL_MAXIMO, NOMBRE_MAXIMO } from "../../constants/usuarios.ts";
import type { NuevoUsuarioInput } from "../../types/api.types.ts";
import type { ResultadoValidacion } from "../../types/validacion.types.ts";

/** Dice si algo es un objeto (y no `null` ni una lista). */
function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/**
 * Valida el nombre: obligatorio, sin espacios a los lados y de hasta `NOMBRE_MAXIMO` caracteres.
 * @returns El nombre limpio, o el mensaje de error.
 */
function validarNombre(valor: unknown): ResultadoValidacion<string> {
  if (typeof valor !== "string" || valor.trim().length === 0) {
    return { valido: false, error: ERROR_MESSAGES.NOMBRE_OBLIGATORIO };
  }
  if (valor.trim().length > NOMBRE_MAXIMO) return { valido: false, error: ERROR_MESSAGES.NOMBRE_MUY_LARGO };
  return { valido: true, datos: valor.trim() };
}

/**
 * Valida el apellido: opcional. Si no viene, o viene vacío, queda en `null`.
 * @returns El apellido limpio (o `null`), o el mensaje de error.
 */
function validarApellido(valor: unknown): ResultadoValidacion<string | null> {
  if (valor === undefined || valor === null) return { valido: true, datos: null };
  if (typeof valor !== "string" || valor.trim().length > APELLIDO_MAXIMO) {
    return { valido: false, error: ERROR_MESSAGES.APELLIDO_INVALIDO };
  }
  return { valido: true, datos: valor.trim() || null };
}

/**
 * Valida el email: obligatorio, con forma de email. Se guarda en minúsculas para que
 * "Ana@Ejemplo.com" y "ana@ejemplo.com" cuenten como el mismo.
 * @returns El email limpio, o el mensaje de error.
 */
function validarEmail(valor: unknown): ResultadoValidacion<string> {
  if (typeof valor !== "string") return { valido: false, error: ERROR_MESSAGES.EMAIL_INVALIDO };
  const email = valor.trim().toLowerCase();
  if (email.length > EMAIL_MAXIMO || !EMAIL_PATTERN.test(email)) {
    return { valido: false, error: ERROR_MESSAGES.EMAIL_INVALIDO };
  }
  return { valido: true, datos: email };
}

/**
 * Valida el cuerpo de `POST /api/usuarios`. No revisa si el email ya existe: eso lo hace la base de datos (UNIQUE).
 * @param cuerpo - `peticion.body`, sin validar.
 * @returns El usuario nuevo listo para guardar, o el mensaje de error (400).
 */
export function parseNuevoUsuarioInput(cuerpo: unknown): ResultadoValidacion<NuevoUsuarioInput> {
  if (!esObjeto(cuerpo)) return { valido: false, error: ERROR_MESSAGES.CUERPO_INVALIDO };

  const nombre = validarNombre(cuerpo.nombre);
  if (!nombre.valido) return nombre;

  const apellido = validarApellido(cuerpo.apellido);
  if (!apellido.valido) return apellido;

  const email = validarEmail(cuerpo.email);
  if (!email.valido) return email;

  return { valido: true, datos: { nombre: nombre.datos, apellido: apellido.datos, email: email.datos } };
}
