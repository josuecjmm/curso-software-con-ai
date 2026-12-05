import {
  LETRAS_MINIMAS_PARECIDO,
  LETRAS_PARA_DOS_ERRORES,
  PUNTAJE_BUSQUEDA,
} from "../constants/usuarios.ts";
import type { Usuario } from "../types/api.types.ts";
import type { FragmentoTexto, MotivoCoincidencia, ResultadoBusquedaUsuario } from "../types/usuarios.types.ts";

/**
 * Nombre para mostrar: "Marta Gómez", o solo "Ana" si no tiene apellido.
 * @param usuario - El usuario.
 */
export function nombreCompleto(usuario: Pick<Usuario, "nombre" | "apellido">): string {
  return usuario.apellido ? `${usuario.nombre} ${usuario.apellido}` : usuario.nombre;
}

/**
 * Hasta 2 iniciales para el avatar: "JL" para Jenny Liang, "A" para Ana.
 * @param usuario - El usuario.
 */
export function inicialesUsuario(usuario: Pick<Usuario, "nombre" | "apellido">): string {
  return nombreCompleto(usuario)
    .split(/\s+/)
    .map((palabra) => palabra.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/**
 * Texto en minúsculas y sin acentos: "Núñez" → "nunez".
 * Cambia letra por letra, así el resultado tiene el mismo largo y sirve para saber qué letras resaltar.
 * @param texto - El texto original.
 */
export function normalizarTexto(texto: string): string {
  return Array.from(texto, (caracter) => {
    const sinAcento = caracter.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    return sinAcento.charAt(0) || caracter;
  }).join("");
}

/**
 * Las palabras que escribió la persona, ya normalizadas: "  Liang JENNY " → ["liang", "jenny"].
 * @param busqueda - Lo que escribió.
 */
export function terminosDeBusqueda(busqueda: string): string[] {
  return normalizarTexto(busqueda).split(/\s+/).filter(Boolean);
}

/**
 * Cuántos cambios de una letra hacen falta para pasar de un texto al otro (agregar, quitar,
 * cambiar o intercambiar dos letras seguidas): "jeny" → "jenn" es 1, "marat" → "marta" es 1.
 * @param origen - Un texto.
 * @param destino - El otro texto.
 */
export function distanciaEdicion(origen: string, destino: string): number {
  const tabla = Array.from({ length: origen.length + 1 }, (valorSinUso, fila) =>
    Array.from({ length: destino.length + 1 }, (otroSinUso, columna) => (fila === 0 ? columna : columna === 0 ? fila : 0)),
  );
  for (let fila = 1; fila <= origen.length; fila++) {
    for (let columna = 1; columna <= destino.length; columna++) {
      const costo = origen[fila - 1] === destino[columna - 1] ? 0 : 1;
      tabla[fila][columna] = Math.min(
        tabla[fila - 1][columna] + 1, // quitar una letra
        tabla[fila][columna - 1] + 1, // agregar una letra
        tabla[fila - 1][columna - 1] + costo, // cambiar una letra
      );
      const intercambio = fila > 1 && columna > 1
        && origen[fila - 1] === destino[columna - 2] && origen[fila - 2] === destino[columna - 1];
      if (intercambio) tabla[fila][columna] = Math.min(tabla[fila][columna], tabla[fila - 2][columna - 2] + 1);
    }
  }
  return tabla[origen.length][destino.length];
}

/** Lo que se compara de cada usuario, ya normalizado. */
type DatosComparables = {
  nombre: string;
  palabrasNombre: string[];
  email: string;
  iniciales: string;
};

/** Qué tan bien coincidió una palabra buscada. */
type Coincidencia = { puntaje: number; motivo: MotivoCoincidencia };

/** Orden de los motivos, del mejor al peor, para quedarse con el peor de cada usuario. */
const ORDEN_MOTIVO: Record<MotivoCoincidencia, number> = { nombre: 0, email: 1, iniciales: 2, parecido: 3 };

/**
 * Busca una palabra en los datos de un usuario y devuelve la mejor coincidencia, o `undefined`.
 * @param termino - Una palabra buscada, normalizada.
 * @param datos - Los datos del usuario, normalizados.
 */
function coincidenciaDeTermino(termino: string, datos: DatosComparables): Coincidencia | undefined {
  if (datos.palabrasNombre.some((palabra) => palabra.startsWith(termino))) {
    return { puntaje: PUNTAJE_BUSQUEDA.PALABRA_DEL_NOMBRE_EMPIEZA, motivo: "nombre" };
  }
  if (datos.email.startsWith(termino)) return { puntaje: PUNTAJE_BUSQUEDA.EMAIL_EMPIEZA, motivo: "email" };
  if (datos.nombre.includes(termino)) return { puntaje: PUNTAJE_BUSQUEDA.CONTIENE, motivo: "nombre" };
  if (datos.email.includes(termino)) return { puntaje: PUNTAJE_BUSQUEDA.CONTIENE, motivo: "email" };
  if (termino.length >= 2 && datos.iniciales.startsWith(termino)) {
    return { puntaje: PUNTAJE_BUSQUEDA.INICIALES, motivo: "iniciales" };
  }
  // Errores de tipeo: solo contra nombre y apellido (con el email aparecían parecidos sin sentido, como "gom" ≈ "com").
  if (termino.length >= LETRAS_MINIMAS_PARECIDO) {
    const erroresPermitidos = termino.length >= LETRAS_PARA_DOS_ERRORES ? 2 : 1;
    const hayParecida = datos.palabrasNombre.some(
      (palabra) => distanciaEdicion(palabra.slice(0, termino.length), termino) <= erroresPermitidos,
    );
    if (hayParecida) return { puntaje: PUNTAJE_BUSQUEDA.PARECIDO, motivo: "parecido" };
  }
  return undefined;
}

/**
 * Búsqueda inferida: encuentra usuarios aunque no se escriba exacto.
 * - Sin importar acentos ni mayúsculas, en el nombre, el apellido y el email.
 * - Varias palabras en cualquier orden: cada una tiene que coincidir con algo.
 * - Por iniciales ("jl" → Jenny Liang) y con errores de tipeo ("jeny" → Jenny).
 *
 * Con la búsqueda vacía devuelve todos, en el orden en que vienen.
 * @param usuarios - Todos los usuarios.
 * @param busqueda - Lo que escribió la persona.
 * @returns Los que coinciden, del más parecido al menos parecido (y en orden alfabético si empatan).
 */
export function buscarUsuarios(usuarios: Usuario[], busqueda: string): ResultadoBusquedaUsuario[] {
  const terminos = terminosDeBusqueda(busqueda);
  if (terminos.length === 0) return usuarios.map((usuario) => ({ usuario, motivo: "nombre", puntaje: 0 }));

  const busquedaCompleta = terminos.join(" ");
  const resultados: ResultadoBusquedaUsuario[] = [];
  for (const usuario of usuarios) {
    const nombre = normalizarTexto(nombreCompleto(usuario));
    const palabrasNombre = nombre.split(/\s+/);
    const datos: DatosComparables = {
      nombre,
      palabrasNombre,
      email: normalizarTexto(usuario.email),
      iniciales: palabrasNombre.map((palabra) => palabra.charAt(0)).join(""),
    };

    const coincidencias = terminos.map((termino) => coincidenciaDeTermino(termino, datos));
    if (coincidencias.some((coincidencia) => coincidencia === undefined)) continue;

    const encontradas = coincidencias as Coincidencia[];
    const puntaje = encontradas.reduce((suma, coincidencia) => suma + coincidencia.puntaje, 0)
      + (nombre.startsWith(busquedaCompleta) ? PUNTAJE_BUSQUEDA.NOMBRE_COMPLETO_EMPIEZA : 0);
    const motivo = encontradas
      .map((coincidencia) => coincidencia.motivo)
      .reduce((peor, actual) => (ORDEN_MOTIVO[actual] > ORDEN_MOTIVO[peor] ? actual : peor));
    resultados.push({ usuario, motivo, puntaje });
  }

  return resultados.sort(
    (primero, segundo) => segundo.puntaje - primero.puntaje
      || nombreCompleto(primero.usuario).localeCompare(nombreCompleto(segundo.usuario), "es"),
  );
}

/**
 * Parte el texto en pedazos para resaltar las letras que coinciden con lo buscado,
 * sin importar acentos ni mayúsculas: ("Gómez", ["gom"]) → [{ "Góm", resaltado }, { "ez" }].
 * @param texto - El texto original, tal como se muestra.
 * @param terminos - Las palabras buscadas, normalizadas (de `terminosDeBusqueda`).
 */
export function fragmentosResaltados(texto: string, terminos: string[]): FragmentoTexto[] {
  const caracteres = Array.from(texto);
  const normalizado = Array.from(normalizarTexto(texto));
  const marcados = caracteres.map(() => false);
  const textoNormalizado = normalizado.join("");
  for (const termino of terminos) {
    let desde = 0;
    let posicion = textoNormalizado.indexOf(termino, desde);
    while (posicion !== -1) {
      for (let indice = posicion; indice < posicion + termino.length; indice++) marcados[indice] = true;
      desde = posicion + 1;
      posicion = textoNormalizado.indexOf(termino, desde);
    }
  }

  const fragmentos: FragmentoTexto[] = [];
  caracteres.forEach((caracter, indice) => {
    const ultimo = fragmentos.at(-1);
    if (ultimo && ultimo.resaltado === marcados[indice]) ultimo.texto += caracter;
    else fragmentos.push({ texto: caracter, resaltado: marcados[indice] });
  });
  return fragmentos;
}
