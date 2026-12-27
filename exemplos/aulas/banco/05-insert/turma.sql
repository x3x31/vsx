-- Aula 05 · INSERT INTO: gravar registros
.open banco/turma.db
DROP TABLE IF EXISTS aluno;
DROP TABLE IF EXISTS destaque;

CREATE TABLE aluno (
  id    INTEGER PRIMARY KEY,
  nome  TEXT NOT NULL,
  nota  REAL,
  turma TEXT DEFAULT '1A'
);

-- 1. Todas as colunas, na ordem
INSERT INTO aluno
VALUES (1, 'Ana', 9, '1B');

-- 2. Só as colunas escolhidas
INSERT INTO aluno (nome, nota)
VALUES ('Rui', 7.5);

-- 3. Vários registros num INSERT só
INSERT INTO aluno (nome, nota, turma)
VALUES ('Lia', 8, '1B'),
       ('Caio', 5.5, '1A'),
       ('Joana D''Arc', 10, '1A');

SELECT * FROM aluno;

-- 4. RETURNING: devolve o gravado
INSERT INTO aluno (nome, nota)
VALUES ('Davi', 6)
RETURNING id, nome, turma;

-- 5. INSERT ... SELECT: copia de outra
--    tabela os registros escolhidos
CREATE TABLE destaque (
  nome TEXT,
  nota REAL
);
INSERT INTO destaque (nome, nota)
  SELECT nome, nota FROM aluno
  WHERE nota >= 9;
SELECT * FROM destaque;

-- 6. UPSERT: se o id existe, atualiza
INSERT INTO aluno (id, nome, nota)
VALUES (2, 'Rui', 8.5)
ON CONFLICT (id) DO UPDATE
  SET nota = excluded.nota;
SELECT id, nome, nota FROM aluno
WHERE id = 2;
