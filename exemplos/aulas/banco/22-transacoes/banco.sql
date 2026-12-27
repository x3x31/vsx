-- Aula 22 · Transações
.open banco/contas.db
DROP TABLE IF EXISTS conta;

CREATE TABLE conta (
  id    INTEGER PRIMARY KEY,
  nome  TEXT,
  saldo REAL CHECK (saldo >= 0)
);
INSERT INTO conta (nome, saldo) VALUES
  ('Ana', 500), ('Rui', 100);

-- Transferência: tudo ou nada
BEGIN;
UPDATE conta SET saldo = saldo - 200
WHERE nome = 'Ana';
UPDATE conta SET saldo = saldo + 200
WHERE nome = 'Rui';
COMMIT;
SELECT nome, saldo FROM conta;

-- Mudou de ideia: ROLLBACK desfaz
BEGIN;
DELETE FROM conta;
SELECT COUNT(*) AS contas FROM conta;
ROLLBACK;
SELECT COUNT(*) AS contas FROM conta;
