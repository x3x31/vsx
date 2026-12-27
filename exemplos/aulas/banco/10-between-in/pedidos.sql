-- Aula 10 · BETWEEN, IN e NOT IN
.open banco/pedidos.db
DROP TABLE IF EXISTS pedido;

CREATE TABLE pedido (
  id     INTEGER PRIMARY KEY,
  valor  REAL,
  data   TEXT,  -- 'AAAA-MM-DD'
  cidade TEXT
);

INSERT INTO pedido (valor, data, cidade)
VALUES (80, '2026-03-02', 'Natal'),
       (150, '2026-03-15', 'Caicó'),
       (45, '2026-04-01', 'Natal'),
       (200, '2026-03-31', 'Assu'),
       (120, '2026-02-27', NULL),
       (60, '2026-03-10', 'Mossoró');

-- BETWEEN: de 60 a 150, com os dois
SELECT id, valor FROM pedido
WHERE valor BETWEEN 60 AND 150;

-- Datas 'AAAA-MM-DD': o mês de março
SELECT id, data FROM pedido
WHERE data BETWEEN '2026-03-01'
               AND '2026-03-31';

-- IN: igual a um dos valores da lista
SELECT id, cidade FROM pedido
WHERE cidade IN ('Assu', 'Caicó');

-- NOT IN: nenhum da lista; o NULL some
SELECT id, cidade FROM pedido
WHERE cidade NOT IN ('Natal', 'Assu');
