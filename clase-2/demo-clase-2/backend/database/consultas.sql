-- Consultas de ejemplo para probar en clase.
-- Córrelas desde backend/ con:  npm run db:sql -- "<consulta>"
-- o con la extensión "SQLite Viewer" de VS Code abriendo backend/database/mis-tareas.db

-- 1. Todo lo de una tabla
SELECT * FROM tareas;

-- 2. Filtrar (WHERE) y ordenar (ORDER BY)
SELECT titulo, prioridad FROM tareas WHERE hecha = 0 ORDER BY prioridad;

-- 3. Uno a muchos: las tareas de Ana
SELECT usuarios.nombre, tareas.titulo
FROM tareas
JOIN usuarios ON usuarios.id = tareas.usuario_id
WHERE usuarios.email = 'ana@ejemplo.com';

-- 4. Muchos a muchos: tareas con la etiqueta "urgente"
SELECT tareas.titulo
FROM tareas
JOIN tarea_etiquetas ON tarea_etiquetas.tarea_id = tareas.id
JOIN etiquetas       ON etiquetas.id = tarea_etiquetas.etiqueta_id
WHERE etiquetas.nombre = 'urgente';

-- 5. Agrupar: cuántas tareas hay por prioridad
SELECT prioridad, count(*) AS cantidad FROM tareas GROUP BY prioridad;

-- 6. Crear, actualizar y borrar
INSERT INTO tareas (usuario_id, titulo) VALUES (1, 'Tarea desde SQL');
UPDATE tareas SET hecha = 1 WHERE titulo = 'Tarea desde SQL';
DELETE FROM tareas WHERE titulo = 'Tarea desde SQL';

-- 7. ¿Qué migraciones se aplicaron?
SELECT * FROM migraciones;
