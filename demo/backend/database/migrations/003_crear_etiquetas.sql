-- Relación MUCHOS A MUCHOS: una tarea puede tener varias etiquetas
-- y una etiqueta puede estar en varias tareas.
-- Se resuelve con una tabla intermedia: tarea_etiquetas.

-- up
CREATE TABLE etiquetas (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  color  TEXT NOT NULL DEFAULT '#64b5f6'
);

CREATE TABLE tarea_etiquetas (
  tarea_id    INTEGER NOT NULL REFERENCES tareas(id)    ON DELETE CASCADE,
  etiqueta_id INTEGER NOT NULL REFERENCES etiquetas(id) ON DELETE CASCADE,
  PRIMARY KEY (tarea_id, etiqueta_id)   -- la misma etiqueta no se repite en la misma tarea
);

-- down
DROP TABLE tarea_etiquetas;
DROP TABLE etiquetas;
