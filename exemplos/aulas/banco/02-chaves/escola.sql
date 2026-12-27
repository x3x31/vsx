-- Aula 02 · PRIMARY KEY e FOREIGN KEY
.open banco/escola.db
-- O SQLite só confere as chaves
-- estrangeiras com este PRAGMA ligado
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS aluno;
DROP TABLE IF EXISTS turma;

-- PRIMARY KEY: identifica cada turma
CREATE TABLE turma (
  id   INTEGER PRIMARY KEY,
  nome TEXT
);

-- AUTOINCREMENT: o id nunca se repete;
-- REFERENCES: a turma tem de existir
CREATE TABLE aluno (
  id       INTEGER PRIMARY KEY
           AUTOINCREMENT,
  nome     TEXT,
  turma_id INTEGER REFERENCES turma (id)
);

-- Sem o id: o SQLite escolhe o próximo
INSERT INTO turma (nome)
VALUES ('1A'), ('1B');
INSERT INTO aluno (nome, turma_id)
VALUES ('Ana', 1), ('Bruno', 1),
       ('Carla', 2);

SELECT * FROM turma;
SELECT * FROM aluno;

-- last_insert_rowid: o id que acabou
-- de ser gerado
INSERT INTO aluno (nome, turma_id)
VALUES ('Davi', 2);
SELECT last_insert_rowid() AS novo_id;

-- Apaga o 4: o próximo é 5, não 4
DELETE FROM aluno WHERE id = 4;
INSERT INTO aluno (nome, turma_id)
VALUES ('Elisa', 1);
SELECT id, nome FROM aluno
WHERE id > 3;

-- A turma 9 não existe: a chave
-- estrangeira recusa e o script para
INSERT INTO aluno (nome, turma_id)
VALUES ('Fábio', 9);
