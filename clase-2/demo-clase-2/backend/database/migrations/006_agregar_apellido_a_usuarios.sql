-- Ahora los usuarios pueden tener apellido.
-- Es NULLABLE (sin NOT NULL ni DEFAULT): varios usuarios todavía no tienen apellido,
-- y para ellos la columna queda en NULL ("sin dato") en vez de inventar un valor.
-- NO editamos la migración 001: creamos una nueva que modifica la tabla existente.

-- up
ALTER TABLE usuarios ADD COLUMN apellido TEXT;

-- down
ALTER TABLE usuarios DROP COLUMN apellido;
