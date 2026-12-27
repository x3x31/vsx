-- Aula 23 · SAVEPOINT
.open banco/carrinho.db
DROP TABLE IF EXISTS item;

CREATE TABLE item (
  produto TEXT,
  qtd     INTEGER
);

BEGIN;
INSERT INTO item VALUES ('Caderno', 2);

-- Um ponto para onde voltar
SAVEPOINT antes_canetas;
INSERT INTO item VALUES ('Caneta', 50);
SELECT * FROM item;

-- Volta ao ponto: só a caneta sai
ROLLBACK TO antes_canetas;
INSERT INTO item VALUES ('Caneta', 5);

-- Libera o ponto e confirma tudo
RELEASE antes_canetas;
COMMIT;
SELECT * FROM item;
