-- Aula 14 · INNER JOIN: juntar tabelas
.open banco/escola.db
DROP TABLE IF EXISTS aluno;
DROP TABLE IF EXISTS turma;

CREATE TABLE turma (
  id    INTEGER PRIMARY KEY,
  nome  TEXT,
  turno TEXT
);
CREATE TABLE aluno (
  id       INTEGER PRIMARY KEY,
  nome     TEXT,
  turma_id INTEGER REFERENCES turma (id)
);

INSERT INTO turma (nome, turno) VALUES
  ('1A', 'manhã'), ('1B', 'tarde'),
  ('2A', 'noite');
INSERT INTO aluno (nome, turma_id)
VALUES
  ('Ana', 1), ('Rui', 2), ('Lia', 1),
  ('Edu', 2), ('Bia', NULL);

-- Cada aluno com o nome da sua turma
SELECT aluno.nome, turma.nome, turno
FROM aluno
INNER JOIN turma
  ON aluno.turma_id = turma.id;

-- Apelidos curtos para as tabelas
SELECT a.nome AS aluno, t.nome AS turma
FROM aluno AS a
JOIN turma AS t ON a.turma_id = t.id
WHERE t.turno = 'tarde'
ORDER BY a.nome;

-- JOIN com GROUP BY: alunos por turma
SELECT t.nome AS turma,
       COUNT(*) AS alunos
FROM turma t
JOIN aluno a ON a.turma_id = t.id
GROUP BY t.nome;
