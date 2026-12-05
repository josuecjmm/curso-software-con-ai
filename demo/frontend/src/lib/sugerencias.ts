// Lógica pura del autocomplete de "Nueva tarea": sin React, sin fetch.
import { LETRAS_MINIMAS_SUGERENCIA, MAXIMO_SUGERENCIAS, PUNTAJE_SUGERENCIA } from "../constants/tareas.ts";
import { LETRAS_MINIMAS_PARECIDO, LETRAS_PARA_DOS_ERRORES } from "../constants/usuarios.ts";
import type { Etiqueta, Tarea } from "../types/api.types.ts";
import type { ResultadoSugerencia, SugerenciaTarea, TareaComun } from "../types/tareas.types.ts";
import { distanciaEdicion, normalizarTexto, terminosDeBusqueda } from "./usuarios.ts";

/**
 * Título listo para comparar: sin acentos, en minúsculas y con los espacios juntos y recortados.
 * Es la misma regla que usa la API (`backend/lib/texto.ts`) para responder 409.
 * @param titulo - El título tal como se escribió.
 */
export function tituloComparable(titulo: string): string {
  return normalizarTexto(titulo).replace(/\s+/g, " ").trim();
}

/**
 * ¿El usuario ya tiene una tarea pendiente con ese título? ("  estudiar   JAVASCRIPT " = "Estudiar JavaScript").
 * @param tareas - Las tareas del usuario.
 * @param titulo - El título de la tarea nueva.
 */
export function esTituloRepetido(tareas: Tarea[], titulo: string): boolean {
  const buscado = tituloComparable(titulo);
  return tareas.some((tarea) => !tarea.hecha && tituloComparable(tarea.titulo) === buscado);
}

/**
 * Todo lo que se puede sugerir: primero las tareas del usuario (las más nuevas primero) y después las comunes,
 * sin repetir títulos. Las pendientes no se sugieren (no se pueden volver a agregar) y tapan a la común igual.
 * @param tareas - Las tareas del usuario, la más nueva primero.
 * @param comunes - La lista fija de tareas comunes.
 */
export function armarCandidatos(tareas: Tarea[], comunes: TareaComun[]): SugerenciaTarea[] {
  const porTitulo = new Map<string, SugerenciaTarea | null>();
  for (const tarea of tareas) {
    const clave = tituloComparable(tarea.titulo);
    if (!tarea.hecha) porTitulo.set(clave, null); // pendiente: no se sugiere, aunque haya una hecha igual
    else if (!porTitulo.has(clave)) {
      porTitulo.set(clave, {
        titulo: tarea.titulo,
        etiquetas: tarea.etiquetas.map((etiqueta) => etiqueta.nombre),
        origen: "ya-usada",
      });
    }
  }
  for (const comun of comunes) {
    const clave = tituloComparable(comun.titulo);
    if (porTitulo.has(clave)) continue;
    porTitulo.set(clave, { titulo: comun.titulo, etiquetas: comun.etiqueta ? [comun.etiqueta] : [], origen: "comun" });
  }
  return [...porTitulo.values()].filter((candidato): candidato is SugerenciaTarea => candidato !== null);
}

/**
 * Puntaje de una palabra buscada contra un título, o `undefined` si no coincide.
 * @param termino - Una palabra buscada, normalizada.
 * @param palabras - Las palabras del título, normalizadas.
 * @param titulo - El título completo, normalizado.
 */
function puntajeTermino(termino: string, palabras: string[], titulo: string): number | undefined {
  if (palabras.some((palabra) => palabra.startsWith(termino))) return PUNTAJE_SUGERENCIA.PALABRA_EMPIEZA;
  if (titulo.includes(termino)) return PUNTAJE_SUGERENCIA.CONTIENE;
  if (termino.length >= LETRAS_MINIMAS_PARECIDO) {
    const erroresPermitidos = termino.length >= LETRAS_PARA_DOS_ERRORES ? 2 : 1;
    const hayParecida = palabras.some(
      (palabra) => distanciaEdicion(palabra.slice(0, termino.length), termino) <= erroresPermitidos,
    );
    if (hayParecida) return PUNTAJE_SUGERENCIA.PARECIDO;
  }
  return undefined;
}

/**
 * Busca sugerencias para lo escrito, igual que el buscador de usuarios: sin acentos ni mayúsculas, palabras en
 * cualquier orden y con errores de tipeo ("leceh" → "Comprar leche"). Con menos de 3 letras no sugiere nada.
 * @param candidatos - Lo que se puede sugerir (de `armarCandidatos`).
 * @param busqueda - Lo que escribió la persona.
 * @returns Hasta `MAXIMO_SUGERENCIAS`, de la más parecida a la menos (si empatan, primero las ya usadas y luego
 *   en orden alfabético).
 */
export function buscarSugerencias(candidatos: SugerenciaTarea[], busqueda: string): ResultadoSugerencia[] {
  if (busqueda.trim().length < LETRAS_MINIMAS_SUGERENCIA) return [];
  const terminos = terminosDeBusqueda(busqueda);
  const busquedaCompleta = terminos.join(" ");
  const resultados: ResultadoSugerencia[] = [];
  for (const candidato of candidatos) {
    const titulo = tituloComparable(candidato.titulo);
    const palabras = titulo.split(" ");
    const puntajes = terminos.map((termino) => puntajeTermino(termino, palabras, titulo));
    if (puntajes.some((puntaje) => puntaje === undefined)) continue;
    const puntaje = (puntajes as number[]).reduce((suma, valor) => suma + valor, 0)
      + (titulo.startsWith(busquedaCompleta) ? PUNTAJE_SUGERENCIA.TITULO_EMPIEZA : 0)
      + (candidato.origen === "ya-usada" ? PUNTAJE_SUGERENCIA.YA_USADA : 0);
    resultados.push({ ...candidato, puntaje });
  }
  return resultados
    .sort((primera, segunda) => segunda.puntaje - primera.puntaje || primera.titulo.localeCompare(segunda.titulo, "es"))
    .slice(0, MAXIMO_SUGERENCIAS);
}

/**
 * Ids de las etiquetas de una sugerencia. Las que no existen en la API se ignoran.
 * @param sugerencia - La sugerencia elegida.
 * @param etiquetas - Las etiquetas que vienen de `GET /api/etiquetas`.
 */
export function idsDeEtiquetas(sugerencia: SugerenciaTarea, etiquetas: Etiqueta[]): number[] {
  return etiquetas.filter((etiqueta) => sugerencia.etiquetas.includes(etiqueta.nombre)).map((etiqueta) => etiqueta.id);
}
