-- Aula 01 · CREATE TABLE e tipos de dados
-- No SQLite o banco é um arquivo:
-- o .open abre (ou cria) banco/loja.db
.open banco/loja.db

-- Apaga a tabela, se existir: assim dá
-- para executar de novo do zero
DROP TABLE IF EXISTS produto;

-- Uma tabela: o nome e as colunas,
-- cada coluna com o seu tipo
CREATE TABLE produto (
  id       INTEGER,
  nome     TEXT,
  preco    REAL,
  foto     BLOB,
  cadastro TEXT
);

-- Dois registros para conferir
INSERT INTO produto VALUES
  (1, 'Bola', 29.9, NULL, '2026-02-02'),
  (2, 'Pipa', 4.5, NULL, '2026-02-03');

SELECT id, nome, preco FROM produto;

-- typeof: a classe de cada valor
SELECT typeof(id) AS id,
       typeof(nome) AS nome,
       typeof(preco) AS preco,
       typeof(foto) AS foto
FROM produto WHERE id = 1;

-- Afinidade: o texto '7' vira número
-- numa coluna INTEGER
DROP TABLE IF EXISTS teste;
CREATE TABLE teste (n INTEGER, t TEXT);
INSERT INTO teste VALUES ('7', 7);
SELECT n, typeof(n) AS tn,
       t, typeof(t) AS tt
FROM teste;

-- O desenho da tabela: colunas e tipos
SELECT name, type
FROM pragma_table_info('produto');
