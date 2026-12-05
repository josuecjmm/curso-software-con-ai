/**
 * Texto en minúsculas y sin acentos: "Núñez" → "nunez".
 * @param texto - El texto original.
 */
export function normalizarTexto(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Título listo para comparar si dos tareas son "la misma": sin acentos, en minúsculas y con los espacios
 * juntos y recortados. "  Estudiar   JAVASCRIPT " y "Estudiar JavaScript" dan lo mismo.
 * @param titulo - El título tal como se escribió.
 */
export function tituloComparable(titulo: string): string {
  return normalizarTexto(titulo).replace(/\s+/g, " ").trim();
}
