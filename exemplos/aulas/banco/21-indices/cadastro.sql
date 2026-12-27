-- Aula 21 · Índices: achar mais rápido
.open banco/cadastro.db
DROP TABLE IF EXISTS cliente;

CREATE TABLE cliente (
  id     INTEGER PRIMARY KEY,
  nome   TEXT,
  email  TEXT,
  cidade TEXT
);
INSERT INTO cliente
  (nome, email, cidade)
VALUES
  ('Ana', 'ana@ex.com', 'Natal'),
  ('Rui', 'rui@ex.com', 'Caicó'),
  ('Lia', 'lia@ex.com', 'Natal'),
  ('Edu', 'edu@ex.com', 'Mossoró');

-- Sem índice: lê a tabela toda
EXPLAIN QUERY PLAN
SELECT nome FROM cliente
WHERE cidade = 'Natal';

-- Cria o índice na coluna buscada
CREATE INDEX idx_cliente_cidade
  ON cliente (cidade);

-- Agora a busca usa o índice
EXPLAIN QUERY PLAN
SELECT nome FROM cliente
WHERE cidade = 'Natal';

-- Índice único: não deixa repetir
CREATE UNIQUE INDEX idx_cliente_email
  ON cliente (email);
INSERT INTO cliente (nome, email)
VALUES ('Ana 2', 'ana@ex.com');
