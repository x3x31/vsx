-- Aula 25 · Triggers: gatilhos
.open banco/estoque.db
DROP TABLE IF EXISTS historico;
DROP TABLE IF EXISTS venda;
DROP TABLE IF EXISTS produto;

CREATE TABLE produto (
  id    INTEGER PRIMARY KEY,
  nome  TEXT,
  preco REAL,
  qtd   INTEGER
);
CREATE TABLE venda (
  produto_id INTEGER, qtd INTEGER
);
CREATE TABLE historico (
  produto TEXT, antes REAL, depois REAL
);
INSERT INTO produto (nome, preco, qtd)
VALUES ('Caneta', 3, 20),
  ('Caderno', 20, 5);

-- Depois de cada venda, baixa o estoque
CREATE TRIGGER baixa_estoque
AFTER INSERT ON venda
BEGIN
  UPDATE produto SET qtd = qtd - NEW.qtd
  WHERE id = NEW.produto_id;
END;

-- Guarda o preço antigo e o novo
CREATE TRIGGER muda_preco
AFTER UPDATE OF preco ON produto
BEGIN
  INSERT INTO historico
  VALUES (OLD.nome, OLD.preco,
          NEW.preco);
END;

INSERT INTO venda VALUES (1, 4), (2, 1);
UPDATE produto SET preco = 22
WHERE nome = 'Caderno';
SELECT nome, preco, qtd FROM produto;
SELECT * FROM historico;
