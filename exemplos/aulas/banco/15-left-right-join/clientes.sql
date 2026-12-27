-- Aula 15 · LEFT JOIN e RIGHT JOIN
.open banco/clientes.db
DROP TABLE IF EXISTS pedido;
DROP TABLE IF EXISTS cliente;

CREATE TABLE cliente (
  id   INTEGER PRIMARY KEY,
  nome TEXT
);
CREATE TABLE pedido (
  id         INTEGER PRIMARY KEY,
  cliente_id INTEGER
    REFERENCES cliente (id),
  valor      REAL
);

INSERT INTO cliente (nome) VALUES
  ('Ana'), ('Rui'), ('Lia'), ('Edu');
INSERT INTO pedido
  (cliente_id, valor) VALUES
  (1, 120), (2, 45), (1, 80),
  (NULL, 30);

-- LEFT JOIN: todos os clientes
SELECT c.nome, p.valor
FROM cliente AS c
LEFT JOIN pedido AS p
  ON p.cliente_id = c.id
ORDER BY c.id, p.valor;

-- Só quem nunca comprou
SELECT c.nome
FROM cliente AS c
LEFT JOIN pedido AS p
  ON p.cliente_id = c.id
WHERE p.id IS NULL;

-- Pedidos por cliente, com o zero
SELECT c.nome,
       COUNT(p.id) AS pedidos
FROM cliente AS c
LEFT JOIN pedido AS p
  ON p.cliente_id = c.id
GROUP BY c.id
ORDER BY c.id;

-- RIGHT JOIN: todos os pedidos
SELECT p.id, p.valor, c.nome
FROM cliente AS c
RIGHT JOIN pedido AS p
  ON p.cliente_id = c.id
ORDER BY p.id;
