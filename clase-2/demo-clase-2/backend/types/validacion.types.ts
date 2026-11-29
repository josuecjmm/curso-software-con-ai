/** Resultado de validar algo que mandó el cliente: los datos limpios, o el mensaje de error. */
export type ResultadoValidacion<Datos> =
  | { valido: true; datos: Datos }
  | { valido: false; error: string };
