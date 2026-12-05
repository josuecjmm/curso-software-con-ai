// Le dice a TypeScript qué guardamos en `app.locals`, para que `peticion.app.locals.db` tenga tipo.
import type { DatabaseSync } from "node:sqlite";

declare global {
  namespace Express {
    /** Valores compartidos por toda la app. */
    interface Locals {
      /** La conexión a SQLite. */
      db: DatabaseSync;
    }
  }
}

export {};
