-- Aula 17 · Subconsultas e EXISTS
.open banco/produtos.db
DROP TABLE IF EXISTS venda;
DROP TABLE IF EXISTS produto;

CREATE TABLE produto (
  id    INTEGER PRIMARY KEY,
  nome  TEXT,
  preco REAL
);
CREATE TABLE venda (
  id         INTEGER PRIMARY KEY,
  produto_id INTEGER
    REFERENCES produto (id),
  qtd        INTEGER
);

INSERT INTO produto (nome, preco) VALUES
  ('Caneta', 3), ('Caderno', 20),
  ('Mochila', 90), ('Régua', 5),
  ('Estojo', 22);
INSERT INTO venda (produto_id, qtd)
VALUES (1, 10), (2, 3), (1, 5),
  (3, 1), (2, 2);

-- Acima da média de preço
SELECT nome, preco FROM produto
WHERE preco > (
  SELECT AVG(preco) FROM produto
);

-- Produtos que já venderam (IN)
SELECT nome FROM produto
WHERE id IN (
  SELECT produto_id FROM venda
);

-- Nunca vendidos (NOT EXISTS)
SELECT nome FROM produto AS p
WHERE NOT EXISTS (
  SELECT 1 FROM venda AS v
  WHERE v.produto_id = p.id
);

-- Total vendido de cada produto
SELECT nome,
  (SELECT coalesce(SUM(qtd), 0)
   FROM venda AS v
   WHERE v.produto_id = p.id) AS total
FROM produto AS p;
