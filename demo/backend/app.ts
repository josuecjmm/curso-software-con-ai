// La API de "Mis Tareas".
// El frontend nunca habla con la base de datos: le pide cosas a esta API por HTTP y recibe JSON.
//
//   Método  Ruta                     Qué hace
//   GET     /api/salud               ¿El servidor está vivo?
//   GET     /api/usuarios            Lista de usuarios
//   POST    /api/usuarios            Crear un usuario (nombre, apellido opcional, email único)
//   GET     /api/etiquetas           Lista de etiquetas
//   GET     /api/tareas              Tareas de todos los usuarios (con sus etiquetas)
//   GET     /api/tareas?usuarioId=1  Tareas de un usuario (con sus etiquetas)
//   GET     /api/tareas/:id          Una tarea
//   POST    /api/tareas              Crear una tarea (409 si ya hay una pendiente con ese título)
//   PUT     /api/tareas/:id          Reemplazar una tarea completa (título, hecha, prioridad, etiquetas)
//   DELETE  /api/tareas/:id          Borrar una tarea
//   GET     /api/db/tablas           (solo para clase) todas las tablas tal cual
//
// Camino de una petición: app.ts → routes/ → controllers/ → models/ → SQLite
import express, { type Express } from "express";
import type { DatabaseSync } from "node:sqlite";
import { getSalud } from "./controllers/salud.controller.ts";
import { manejarErrores, rutaNoEncontrada } from "./middlewares/errores.middleware.ts";
import { registrarPeticiones } from "./middlewares/registro.middleware.ts";
import etiquetasRoutes from "./routes/etiquetas.routes.ts";
import tablasRoutes from "./routes/tablas.routes.ts";
import tareasRoutes from "./routes/tareas.routes.ts";
import usuariosRoutes from "./routes/usuarios.routes.ts";

/**
 * Arma la app de Express con todas las rutas. Recibe la base de datos para que las pruebas puedan usar otra.
 * @param db - Conexión a SQLite. Los controladores la leen de `peticion.app.locals.db`.
 */
export function crearApp(db: DatabaseSync): Express {
  const app = express();
  app.locals.db = db;

  app.use(registrarPeticiones);
  app.use(express.json()); // convierte el cuerpo JSON en `peticion.body`

  app.get("/api/salud", getSalud);
  app.use("/api/usuarios", usuariosRoutes);
  app.use("/api/etiquetas", etiquetasRoutes);
  app.use("/api/tareas", tareasRoutes);
  app.use("/api/db", tablasRoutes);

  app.use("/api", rutaNoEncontrada);
  app.use(manejarErrores);
  return app;
}
