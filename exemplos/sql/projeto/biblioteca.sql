-- Biblioteca: três tabelas ligadas entre si. O banco começa vazio a cada execução.
PRAGMA foreign_keys = ON;

CREATE TABLE livro (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  autor TEXT NOT NULL,
  ano INTEGER CHECK (ano > 1400)
);
CREATE TABLE leitor (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
);
CREATE TABLE emprestimo (
  id INTEGER PRIMARY KEY,
  livro_id INTEGER NOT NULL REFERENCES livro (id),
  leitor_id INTEGER NOT NULL REFERENCES leitor (id),
  retirada TEXT NOT NULL,
  devolucao TEXT
);

INSERT INTO livro (titulo, autor, ano) VALUES
  ('Dom Casmurro', 'Machado de Assis', 1899),
  ('Vidas Secas', 'Graciliano Ramos', 1938),
  ('A Hora da Estrela', 'Clarice Lispector', 1977),
  ('Capitães da Areia', 'Jorge Amado', 1937);
INSERT INTO leitor (nome) VALUES ('Ana'), ('Bruno'), ('Carla');
INSERT INTO emprestimo (livro_id, leitor_id, retirada, devolucao) VALUES
  (1, 1, '2026-03-02', '2026-03-12'),
  (2, 1, '2026-03-15', NULL),
  (1, 2, '2026-03-20', NULL),
  (4, 3, '2026-03-21', '2026-03-28');

-- Com quem está cada livro que ainda não voltou
SELECT livro.titulo, leitor.nome, emprestimo.retirada
FROM emprestimo
JOIN livro ON livro.id = emprestimo.livro_id
JOIN leitor ON leitor.id = emprestimo.leitor_id
WHERE emprestimo.devolucao IS NULL
ORDER BY emprestimo.retirada;

-- Quantas vezes cada livro saiu: o LEFT JOIN mostra também os que nunca saíram
SELECT livro.titulo, COUNT(emprestimo.id) AS vezes
FROM livro
LEFT JOIN emprestimo ON emprestimo.livro_id = livro.id
GROUP BY livro.id
ORDER BY vezes DESC, livro.titulo;

-- Uma consulta com nome, para usar como tabela
CREATE VIEW leitura AS
SELECT leitor.nome, livro.titulo, julianday(devolucao) - julianday(retirada) AS dias
FROM emprestimo
JOIN livro ON livro.id = livro_id
JOIN leitor ON leitor.id = leitor_id;

SELECT nome, titulo, dias FROM leitura WHERE dias IS NOT NULL;

-- Devolver um livro
UPDATE emprestimo SET devolucao = '2026-04-01' WHERE livro_id = 2 AND devolucao IS NULL;
SELECT COUNT(*) AS emprestados FROM emprestimo WHERE devolucao IS NULL;
