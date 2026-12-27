-- Aula 24 · Procedures e Functions
-- No SQLite: o equivalente com SQL puro
.open banco/rotinas.db
DROP VIEW IF EXISTS preco_final;
DROP TABLE IF EXISTS parametro;
DROP TABLE IF EXISTS produto;

CREATE TABLE produto (
  nome  TEXT,
  preco REAL,
  tipo  TEXT
);
INSERT INTO produto VALUES
  ('Caderno', 20, 'papelaria'),
  ('Fone', 80, 'eletrônico'),
  ('Caneta', 4, 'papelaria');

-- "Função": cálculo com nome (view)
CREATE VIEW preco_final AS
SELECT nome, preco,
  CASE tipo
    WHEN 'eletrônico' THEN preco * 0.9
    ELSE preco
  END AS com_desconto
FROM produto;
SELECT * FROM preco_final;

-- "Procedure": parâmetro numa tabela
CREATE TABLE parametro (
  percentual REAL
);
INSERT INTO parametro VALUES (10);

BEGIN;
UPDATE produto SET preco = round(
  preco * (1 + (SELECT percentual
    FROM parametro) / 100), 2);
COMMIT;
SELECT nome, preco FROM produto;
