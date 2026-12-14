-- O SQL não tem for nem while: um comando já vale para todas as linhas. Quando
-- é preciso repetir de verdade, existe o WITH RECURSIVE.
CREATE TABLE venda (id INTEGER PRIMARY KEY, dia INTEGER, valor REAL);

-- 1) WITH RECURSIVE: conta de 1 a 5
WITH RECURSIVE contador(n) AS (
  SELECT 1                               -- o começo
  UNION ALL
  SELECT n + 1 FROM contador WHERE n < 5 -- a repetição e a condição para parar
)
SELECT n FROM contador;

-- 2) A tabuada do 7
WITH RECURSIVE vezes(n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM vezes WHERE n < 10
)
SELECT '7 x ' || n AS conta, 7 * n AS resultado FROM vezes;

-- 3) Laço dentro de laço: cada número com todos os outros
WITH RECURSIVE numeros(n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM numeros WHERE n < 3
)
SELECT a.n AS a, b.n AS b, a.n * b.n AS produto FROM numeros AS a CROSS JOIN numeros AS b;

-- 4) Inserir muitas linhas de uma vez: 30 vendas
WITH RECURSIVE dias(dia) AS (
  SELECT 1 UNION ALL SELECT dia + 1 FROM dias WHERE dia < 30
)
INSERT INTO venda (dia, valor) SELECT dia, (dia * 37) % 50 + 10 FROM dias;

-- 5) Um comando que muda todas as linhas, sem laço
UPDATE venda SET valor = ROUND(valor * 1.1, 2) WHERE dia % 2 = 0;

-- 6) As contas que, em outra linguagem, pediriam um laço
SELECT COUNT(*) AS vendas, ROUND(SUM(valor), 2) AS total, ROUND(AVG(valor), 2) AS media, MAX(valor) AS maior FROM venda;

-- 7) Total acumulado, linha por linha
SELECT dia, valor, ROUND(SUM(valor) OVER (ORDER BY dia), 2) AS acumulado FROM venda LIMIT 7;

-- 8) A sequência de Fibonacci
WITH RECURSIVE fibonacci(posicao, atual, proximo) AS (
  SELECT 1, 0, 1
  UNION ALL
  SELECT posicao + 1, proximo, atual + proximo FROM fibonacci WHERE posicao < 12
)
SELECT posicao, atual FROM fibonacci;
