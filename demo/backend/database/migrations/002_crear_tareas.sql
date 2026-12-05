-- Relación UNO A MUCHOS: un usuario tiene muchas tareas.
-- Cada tarea guarda el id de su dueño en "usuario_id" (llave foránea).

-- up
CREATE TABLE tareas (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,  -- si se borra el usuario, se borran sus tareas
  titulo     TEXT    NOT NULL CHECK (length(trim(titulo)) BETWEEN 1 AND 120),
  hecha      INTEGER NOT NULL DEFAULT 0 CHECK (hecha IN (0, 1)),            -- SQLite no tiene booleanos: 0 = no, 1 = sí
  creada_en  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Un índice hace rápido buscar "las tareas del usuario X" (como el índice de un libro).
CREATE INDEX idx_tareas_usuario ON tareas(usuario_id);

-- down
DROP INDEX idx_tareas_usuario;
DROP TABLE tareas;
