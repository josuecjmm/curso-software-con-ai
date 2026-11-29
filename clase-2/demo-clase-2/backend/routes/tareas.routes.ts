import { Router } from "express";
import { deleteTarea, getTarea, getTareas, postTarea, putTarea } from "../controllers/tareas.controller.ts";

/** Rutas de tareas, montadas en `/api/tareas`. */
const tareasRoutes = Router()
  .get("/", getTareas)
  .post("/", postTarea)
  .get("/:id", getTarea)
  .put("/:id", putTarea)
  .delete("/:id", deleteTarea);

export default tareasRoutes;
