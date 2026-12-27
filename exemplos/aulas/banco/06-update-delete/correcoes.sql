-- Aula 06 · UPDATE e DELETE: corrigir
.open banco/correcoes.db
-- e remover registros
DROP TABLE IF EXISTS produto;

CREATE TABLE produto (
  id    INTEGER PRIMARY KEY,
  nome  TEXT NOT NULL,
  preco REAL,
  qtd   INTEGER
);
INSERT INTO produto (nome, preco, qtd)
VALUES ('Lápis', 2, 100),
       ('Caderno', 18, 40),
       ('Borracha', 1.5, 0),
       ('Mochila', 120, 5),
       ('Régua', 3, 0);

-- UPDATE com WHERE: só o produto 2
UPDATE produto SET preco = 19.9
WHERE id = 2;

-- Várias colunas e conta com o valor
-- que já estava lá
UPDATE produto
SET qtd = qtd + 10, preco = preco * 1.1
WHERE id = 1;

SELECT * FROM produto;

-- DELETE com WHERE: os sem estoque
DELETE FROM produto WHERE qtd = 0;
SELECT id, nome FROM produto;

-- Antes de mudar, confira com um SELECT
-- usando o mesmo WHERE
SELECT id, nome, preco FROM produto
WHERE preco > 100;
UPDATE produto SET preco = preco - 20
WHERE preco > 100
RETURNING id, nome, preco;

-- Sem WHERE, vale para TODOS
UPDATE produto SET qtd = 0;
SELECT nome, qtd FROM produto;
