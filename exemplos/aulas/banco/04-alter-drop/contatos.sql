-- Aula 04 · ALTER TABLE, DROP TABLE
.open banco/contatos.db
-- e o TRUNCATE do SQLite
DROP TABLE IF EXISTS contato;
DROP TABLE IF EXISTS cliente;

CREATE TABLE contato (
  id   INTEGER PRIMARY KEY
       AUTOINCREMENT,
  nome TEXT NOT NULL,
  fone TEXT
);
INSERT INTO contato (nome, fone)
VALUES ('Ana', '9999-0001'),
       ('Rui', '9999-0002');

-- ADD COLUMN: coluna nova, no fim
ALTER TABLE contato
  ADD COLUMN email TEXT;
ALTER TABLE contato
  ADD COLUMN ativo INTEGER DEFAULT 1;

-- RENAME COLUMN: novo nome da coluna
ALTER TABLE contato
  RENAME COLUMN fone TO telefone;

-- RENAME TO: novo nome da tabela
ALTER TABLE contato RENAME TO cliente;

SELECT * FROM cliente;

-- DROP COLUMN: some a coluna e os dados
ALTER TABLE cliente DROP COLUMN email;
SELECT name
FROM pragma_table_info('cliente');

-- O "TRUNCATE" do SQLite:
-- DELETE sem WHERE
DELETE FROM cliente;
SELECT * FROM cliente;

-- Zera a numeração do AUTOINCREMENT
DELETE FROM sqlite_sequence
WHERE name = 'cliente';
INSERT INTO cliente (nome)
VALUES ('Bia');
SELECT id, nome FROM cliente;

-- DROP TABLE: apaga a tabela inteira
DROP TABLE cliente;
SELECT name FROM sqlite_master
WHERE name = 'cliente';
