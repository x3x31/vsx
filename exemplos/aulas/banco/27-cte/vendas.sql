-- Aula 27 · CTE: consultas com WITH
.open banco/vendas.db
DROP TABLE IF EXISTS venda;

CREATE TABLE venda (
  vendedor TEXT,
  mes      INTEGER,
  valor    REAL
);
INSERT INTO venda VALUES
  ('Ana', 1, 300), ('Ana', 2, 500),
  ('Rui', 1, 200), ('Rui', 2, 150),
  ('Lia', 1, 400), ('Lia', 2, 450);

-- Um passo com nome: o total de cada um
WITH total AS (
  SELECT vendedor, SUM(valor) AS soma
  FROM venda
  GROUP BY vendedor
)
SELECT vendedor, soma FROM total
WHERE soma > (
  SELECT AVG(soma) FROM total)
ORDER BY soma DESC;

-- Recursiva: os números de 1 a 5
WITH RECURSIVE conta(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM conta WHERE n < 5
)
SELECT n FROM conta;
