-- Aula 26 · GRANT e REVOKE
-- No SQLite: VIEW e TRIGGER protegem
.open banco/permissoes.db
DROP VIEW IF EXISTS quadro;
DROP TABLE IF EXISTS funcionario;

CREATE TABLE funcionario (
  nome    TEXT,
  setor   TEXT,
  salario REAL
);
INSERT INTO funcionario VALUES
  ('Ana', 'TI', 5200),
  ('Rui', 'vendas', 3100);

-- Só as colunas que todos podem ver
CREATE VIEW quadro AS
SELECT nome, setor FROM funcionario;
SELECT * FROM quadro;

-- Ninguém apaga funcionário
CREATE TRIGGER sem_apagar
BEFORE DELETE ON funcionario
BEGIN
  SELECT RAISE(ABORT,
    'Sem permissão para apagar');
END;
DELETE FROM funcionario
WHERE nome = 'Rui';
