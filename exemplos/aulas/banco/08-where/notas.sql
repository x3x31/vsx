-- Aula 08 · WHERE: filtrar registros
.open banco/notas.db
DROP TABLE IF EXISTS aluno;

CREATE TABLE aluno (
  nome     TEXT,
  turma    TEXT,
  nota     REAL,
  faltas   INTEGER,
  bolsista INTEGER  -- 0 ou 1
);

INSERT INTO aluno VALUES
  ('Ana', '1A', 8.5, 2, 1),
  ('Rui', '1B', 5.5, 12, 0),
  ('Lia', '1A', 9.5, 0, 0),
  ('Edu', '1B', 7, 4, 1),
  ('Bia', '1A', 4, 15, 0),
  ('Caio', '1B', 6, 1, 0);

-- Relacionais: = <> < > <= >=
SELECT nome, nota FROM aluno
WHERE nota >= 7;

SELECT nome, turma FROM aluno
WHERE turma <> '1A';

-- AND: as duas condições
SELECT nome FROM aluno
WHERE nota >= 6 AND faltas <= 10;

-- OR: pelo menos uma
SELECT nome FROM aluno
WHERE nota < 5 OR faltas > 10;

-- NOT inverte; parênteses decidem
SELECT nome, turma FROM aluno
WHERE NOT bolsista = 1
  AND (turma = '1A' OR nota < 6);
