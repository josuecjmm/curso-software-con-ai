-- Las apps cambian: semanas después decidimos que las tareas tengan prioridad.
-- NO editamos la migración 002 (ya corrió en otras computadoras).
-- Creamos una migración nueva que modifica la tabla existente.

-- up
ALTER TABLE tareas
  ADD COLUMN prioridad TEXT NOT NULL DEFAULT 'media'
  CHECK (prioridad IN ('baja', 'media', 'alta'));

-- down
ALTER TABLE tareas DROP COLUMN prioridad;
