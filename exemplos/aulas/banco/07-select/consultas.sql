-- Aula 07 · SELECT e SELECT DISTINCT
.open banco/consultas.db
DROP TABLE IF EXISTS aluno;

CREATE TABLE aluno (
  id     INTEGER PRIMARY KEY,
  nome   TEXT,
  cidade TEXT,
  turma  TEXT,
  nota   REAL
);
INSERT INTO aluno
  (nome, cidade, turma, nota)
VALUES ('Ana', 'Natal', '1A', 8.5),
       ('Rui', 'Caicó', '1B', 6),
       ('Lia', 'Natal', '1A', 9),
       ('Edu', 'Natal', '1B', 7.5),
       ('Bia', NULL, '1A', 5);

-- * : todas as colunas
SELECT * FROM aluno;

-- Só as colunas escolhidas, na ordem
SELECT nome, nota FROM aluno;

-- Contas, textos juntos (||) e apelidos
SELECT nome || ' (' || turma || ')'
         AS aluno,
       nota * 10 AS pontos
FROM aluno;

-- DISTINCT: cada valor uma vez só
SELECT DISTINCT cidade FROM aluno;

-- Com duas colunas: cada dupla uma vez
SELECT DISTINCT turma, cidade
FROM aluno;
