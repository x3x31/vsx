-- Aula 13 · GROUP BY e HAVING
.open banco/boletim.db
DROP TABLE IF EXISTS nota;

CREATE TABLE nota (
  aluno      TEXT,
  disciplina TEXT,
  bimestre   INTEGER,
  valor      REAL
);

INSERT INTO nota VALUES
  ('Ana', 'Banco', 1, 8),
  ('Ana', 'Web', 1, 9),
  ('Rui', 'Banco', 1, 5),
  ('Rui', 'Web', 1, 7),
  ('Lia', 'Banco', 1, 10),
  ('Lia', 'Web', 1, 6),
  ('Ana', 'Banco', 2, 7),
  ('Rui', 'Banco', 2, 4),
  ('Lia', 'Banco', 2, 9),
  ('Ana', 'Web', 2, 8);

-- Um resumo por disciplina
SELECT disciplina,
       COUNT(*) AS notas,
       round(AVG(valor), 1) AS media
FROM nota
GROUP BY disciplina;

-- Por aluno e disciplina (duas colunas)
SELECT aluno, disciplina,
       round(AVG(valor), 1) AS media
FROM nota
GROUP BY aluno, disciplina
ORDER BY aluno, disciplina;

-- WHERE filtra as notas, antes;
-- HAVING filtra os grupos, depois
SELECT aluno, round(AVG(valor), 1)
         AS media
FROM nota
WHERE disciplina = 'Banco'
GROUP BY aluno
HAVING AVG(valor) < 7;
