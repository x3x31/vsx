-- Aula 16 · CROSS JOIN e SELF JOIN
.open banco/empresa.db
DROP TABLE IF EXISTS tamanho;
DROP TABLE IF EXISTS cor;
DROP TABLE IF EXISTS funcionario;

CREATE TABLE tamanho (sigla TEXT);
CREATE TABLE cor (nome TEXT);
INSERT INTO tamanho VALUES
  ('P'), ('M'), ('G');
INSERT INTO cor VALUES
  ('azul'), ('preta');

-- CROSS JOIN: todas as combinações
SELECT t.sigla, c.nome AS cor
FROM tamanho AS t
CROSS JOIN cor AS c
ORDER BY c.nome, t.rowid;

CREATE TABLE funcionario (
  id       INTEGER PRIMARY KEY,
  nome     TEXT,
  chefe_id INTEGER
    REFERENCES funcionario (id)
);
INSERT INTO funcionario
  (nome, chefe_id) VALUES
  ('Rita', NULL), ('Caio', 1),
  ('Lia', 1), ('Téo', 2), ('Bia', 2);

-- SELF JOIN: cada um com o seu chefe
SELECT f.nome AS funcionario,
       c.nome AS chefe
FROM funcionario AS f
LEFT JOIN funcionario AS c
  ON f.chefe_id = c.id
ORDER BY f.id;

-- Quantas pessoas cada chefe tem
SELECT c.nome AS chefe,
       COUNT(*) AS equipe
FROM funcionario AS f
JOIN funcionario AS c
  ON f.chefe_id = c.id
GROUP BY c.id
ORDER BY c.id;
