-- Aula 09 · ORDER BY, LIMIT e OFFSET
.open banco/ranking.db
DROP TABLE IF EXISTS jogador;

CREATE TABLE jogador (
  nome    TEXT,
  equipe  TEXT,
  pontos  INTEGER,
  partidas INTEGER
);

INSERT INTO jogador VALUES
  ('Ana', 'Azul', 120, 10),
  ('bruno', 'Verde', 95, 8),
  ('Lia', 'Azul', 120, 12),
  ('Edu', 'Verde', 150, 10),
  ('Bia', 'Azul', NULL, 2),
  ('Caio', 'Verde', 80, 9);

-- ASC (crescente) é o padrão
SELECT nome, pontos FROM jogador
ORDER BY pontos;

-- DESC: decrescente; empate desfeito
-- pela segunda coluna
SELECT nome, pontos, partidas
FROM jogador
ORDER BY pontos DESC, partidas;

-- LIMIT: só os 3 primeiros (o pódio)
SELECT nome, pontos FROM jogador
ORDER BY pontos DESC
LIMIT 3;

-- OFFSET: pula 2 e mostra 2 (página 2)
SELECT nome FROM jogador
ORDER BY nome COLLATE NOCASE
LIMIT 2 OFFSET 2;
