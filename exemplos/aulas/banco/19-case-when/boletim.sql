-- Aula 19 · CASE WHEN
.open banco/boletim.db
DROP TABLE IF EXISTS aluno;

CREATE TABLE aluno (
  nome  TEXT,
  nota  REAL,
  faltas INTEGER
);
INSERT INTO aluno VALUES
  ('Ana', 9.5, 2), ('Rui', 4.0, 12),
  ('Lia', 7.0, 3), ('Edu', 5.5, 1),
  ('Bia', NULL, 0);

-- A situação de cada aluno
SELECT nome, nota,
  CASE
    WHEN nota IS NULL THEN 'sem nota'
    WHEN nota >= 7 THEN 'aprovado'
    WHEN nota >= 5 THEN 'recuperação'
    ELSE 'reprovado'
  END AS situacao
FROM aluno;

-- CASE simples: compara um valor
SELECT nome,
  CASE faltas
    WHEN 0 THEN 'nenhuma'
    WHEN 1 THEN 'uma'
    ELSE 'várias'
  END AS faltas
FROM aluno;

-- Contar por situação com SUM(CASE)
SELECT
  SUM(CASE WHEN nota >= 7
      THEN 1 ELSE 0 END) AS aprovados,
  SUM(CASE WHEN nota < 7
      THEN 1 ELSE 0 END) AS outros
FROM aluno;
