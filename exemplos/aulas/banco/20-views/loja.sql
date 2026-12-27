-- Aula 20 · Views: consultas com nome
.open banco/loja.db
DROP VIEW IF EXISTS vendas_detalhe;
DROP VIEW IF EXISTS resumo;
DROP TABLE IF EXISTS venda;
DROP TABLE IF EXISTS produto;

CREATE TABLE produto (
  id    INTEGER PRIMARY KEY,
  nome  TEXT,
  preco REAL
);
CREATE TABLE venda (
  produto_id INTEGER
    REFERENCES produto (id),
  qtd INTEGER
);
INSERT INTO produto (nome, preco) VALUES
  ('Caneta', 3), ('Caderno', 20),
  ('Mochila', 90);
INSERT INTO venda VALUES
  (1, 10), (2, 3), (1, 5), (3, 1);

-- A view guarda a consulta, não os dados
CREATE VIEW vendas_detalhe AS
SELECT p.nome, v.qtd,
       v.qtd * p.preco AS total
FROM venda AS v
JOIN produto AS p
  ON v.produto_id = p.id;

-- Usar a view como se fosse tabela
SELECT * FROM vendas_detalhe
WHERE total > 40;

-- Uma view em cima da outra
CREATE VIEW resumo AS
SELECT nome, SUM(total) AS faturado
FROM vendas_detalhe
GROUP BY nome;

-- O preço muda: a view já mostra
UPDATE produto SET preco = 4
WHERE nome = 'Caneta';
SELECT * FROM resumo ORDER BY nome;
