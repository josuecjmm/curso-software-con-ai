import { Router } from "express";
import { getEtiquetas } from "../controllers/etiquetas.controller.ts";

/** Rutas de etiquetas, montadas en `/api/etiquetas`. */
const etiquetasRoutes = Router().get("/", getEtiquetas);

export default etiquetasRoutes;
