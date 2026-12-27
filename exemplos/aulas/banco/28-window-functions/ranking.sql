-- Aula 28 · Funções de janela
.open banco/ranking.db
DROP TABLE IF EXISTS jogo;

CREATE TABLE jogo (
  jogador TEXT,
  equipe  TEXT,
  pontos  INTEGER
);
INSERT INTO jogo VALUES
  ('Ana', 'azul', 30),
  ('Rui', 'azul', 20),
  ('Lia', 'verde', 30),
  ('Bia', 'verde', 25),
  ('Téo', 'azul', 15);

-- A posição de cada um no geral
SELECT jogador, pontos,
  RANK() OVER (
    ORDER BY pontos DESC) AS pos
FROM jogo
ORDER BY pos, jogador;

-- O total da equipe ao lado de cada um
SELECT jogador, equipe, pontos,
  SUM(pontos) OVER (
    PARTITION BY equipe) AS da_equipe
FROM jogo
ORDER BY equipe, pontos DESC;
