import type { RequestHandler } from "express";

/** Muestra cada petición en la terminal con su código y su duración: así se ve el "ida y vuelta" en vivo. */
export const registrarPeticiones: RequestHandler = (peticion, respuesta, siguiente) => {
  const inicio = Date.now();
  respuesta.on("finish", () => {
    if (process.env.LOG === "0") return;
    const duracion = Date.now() - inicio;
    console.log(`${peticion.method.padEnd(6)} ${peticion.originalUrl.padEnd(30)} → ${respuesta.statusCode} (${duracion} ms)`);
  });
  siguiente();
};
