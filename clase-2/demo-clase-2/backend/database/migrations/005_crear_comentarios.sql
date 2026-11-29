-- Relación UNO A MUCHOS: una tarea tiene muchos comentarios.
-- Cada comentario guarda el id de su tarea en "tarea_id" (llave foránea).
-- Es una tabla nueva, así que NO tocamos las migraciones anteriores.

-- up
CREATE TABLE comentarios (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  tarea_id  INTEGER NOT NULL REFERENCES tareas(id) ON DELETE CASCADE,  -- si se borra la tarea, se borran sus comentarios
  texto     TEXT    NOT NULL CHECK (length(trim(texto)) BETWEEN 1 AND 500),
  creado_en TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Para buscar rápido "los comentarios de la tarea X".
CREATE INDEX idx_comentarios_tarea ON comentarios(tarea_id);

-- down
DROP INDEX idx_comentarios_tarea;
DROP TABLE comentarios;
