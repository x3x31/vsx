-- Aula 18 · UNION e UNION ALL
.open banco/agenda.db
DROP TABLE IF EXISTS cliente;
DROP TABLE IF EXISTS fornecedor;

CREATE TABLE cliente (
  nome   TEXT,
  cidade TEXT
);
CREATE TABLE fornecedor (
  empresa TEXT,
  cidade  TEXT
);
INSERT INTO cliente VALUES
  ('Ana', 'Natal'), ('Rui', 'Caicó'),
  ('Lia', 'Natal');
INSERT INTO fornecedor VALUES
  ('Papelex', 'Natal'),
  ('Tinta Boa', 'Mossoró');

-- UNION: as cidades, sem repetir
SELECT cidade FROM cliente
UNION
SELECT cidade FROM fornecedor
ORDER BY cidade;

-- UNION ALL: com as repetições
SELECT cidade FROM cliente
UNION ALL
SELECT cidade FROM fornecedor;

-- Uma lista só, com o tipo
SELECT nome, 'cliente' AS tipo
FROM cliente
UNION ALL
SELECT empresa, 'fornecedor'
FROM fornecedor
ORDER BY nome;
