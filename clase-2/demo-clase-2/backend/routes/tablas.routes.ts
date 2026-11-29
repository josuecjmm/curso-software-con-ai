import { Router } from "express";
import { getTablas } from "../controllers/tablas.controller.ts";

/** Rutas del panel de base de datos, montadas en `/api/db`. Solo para la clase. */
const tablasRoutes = Router().get("/tablas", getTablas);

export default tablasRoutes;
