import { Router } from "express";
import { getUsuarios, postUsuario } from "../controllers/usuarios.controller.ts";

/** Rutas de usuarios, montadas en `/api/usuarios`. */
const usuariosRoutes = Router().get("/", getUsuarios).post("/", postUsuario);

export default usuariosRoutes;
