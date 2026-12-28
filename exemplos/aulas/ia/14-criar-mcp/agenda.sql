-- as provas que o servidor consulta
CREATE TABLE IF NOT EXISTS provas (
  materia TEXT NOT NULL,
  dia     INTEGER NOT NULL
);
DELETE FROM provas;
INSERT INTO provas VALUES
  ('matemática', 3),
  ('história', 5),
  ('matemática', 12);
