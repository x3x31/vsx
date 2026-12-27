-- Aula 12 · COUNT, SUM, AVG, MIN e MAX
.open banco/vendas.db
DROP TABLE IF EXISTS venda;

CREATE TABLE venda (
  id       INTEGER PRIMARY KEY,
  vendedor TEXT,
  produto  TEXT,
  valor    REAL,
  data     TEXT
);

INSERT INTO venda
  (vendedor, produto, valor, data)
VALUES
  ('Ana', 'Mouse', 50, '2026-05-02'),
  ('Rui', 'Teclado', 120, '2026-05-02'),
  ('Ana', 'Monitor', 900, '2026-05-10'),
  ('Lia', 'Mouse', 50, '2026-05-15'),
  ('Rui', 'Cabo', NULL, '2026-05-20'),
  ('Ana', 'Teclado', 130, '2026-05-28');

-- COUNT(*) conta linhas; COUNT(coluna)
-- conta só os valores que não são NULL
SELECT COUNT(*) AS vendas,
       COUNT(valor) AS com_valor,
       COUNT(DISTINCT vendedor)
         AS pessoas
FROM venda;

-- SUM soma, AVG tira a média
SELECT SUM(valor) AS total,
       round(AVG(valor), 2) AS media
FROM venda;

-- MIN e MAX: o menor e o maior
SELECT MIN(valor) AS menor,
       MAX(valor) AS maior,
       MIN(data) AS primeira,
       MAX(data) AS ultima
FROM venda;

-- Com WHERE: só as vendas da Ana
SELECT COUNT(*) AS vendas,
       SUM(valor) AS total
FROM venda
WHERE vendedor = 'Ana';
