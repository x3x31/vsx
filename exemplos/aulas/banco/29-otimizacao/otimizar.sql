-- Aula 29 · Otimizar consultas
.open banco/otimizar.db
DROP TABLE IF EXISTS pedido;

CREATE TABLE pedido (
  id      INTEGER PRIMARY KEY,
  cliente TEXT,
  cidade  TEXT,
  data    TEXT,
  total   REAL
);
INSERT INTO pedido
  (cliente, cidade, data, total)
VALUES
  ('Ana', 'Natal', '2026-01-05', 120),
  ('Rui', 'Caicó', '2026-02-10', 80),
  ('Lia', 'Natal', '2026-02-11', 200);
CREATE INDEX idx_pedido_data
  ON pedido (data);

-- Ruim: a função esconde a coluna
EXPLAIN QUERY PLAN
SELECT * FROM pedido
WHERE substr(data, 1, 7) = '2026-02';

-- Melhor: o mesmo filtro em intervalo
EXPLAIN QUERY PLAN
SELECT * FROM pedido
WHERE data >= '2026-02-01'
  AND data <  '2026-03-01';

-- O resultado é o mesmo
SELECT cliente, data FROM pedido
WHERE data >= '2026-02-01'
  AND data <  '2026-03-01';
