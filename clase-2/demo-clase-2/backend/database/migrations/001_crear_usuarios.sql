-- Tabla de personas que usan la app.
-- Cada fila es un usuario. "id" lo identifica de forma única (llave primaria).

-- up
CREATE TABLE usuarios (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre    TEXT    NOT NULL,
  email     TEXT    NOT NULL UNIQUE,            -- no puede haber dos usuarios con el mismo email
  creado_en TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- down
DROP TABLE usuarios;
