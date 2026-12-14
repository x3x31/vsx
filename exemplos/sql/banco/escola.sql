-- O banco fica no arquivo banco/escola.db, dentro desta pasta. O .open é o
-- mesmo comando do programa sqlite3: sem ele, o banco começa vazio a cada vez.
.open banco/escola.db

-- IF NOT EXISTS: na segunda execução, a tabela já está lá
CREATE TABLE IF NOT EXISTS aluno (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  turma TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS visita (
  id INTEGER PRIMARY KEY,
  quando TEXT NOT NULL DEFAULT (datetime('now'))
);

-- OR IGNORE: não repete quem já foi cadastrado
INSERT OR IGNORE INTO aluno (nome, turma) VALUES ('Ana', '3A'), ('Bruno', '3A'), ('Carla', '3B');

-- Cada execução guarda uma visita: execute de novo e veja a lista crescer
INSERT INTO visita DEFAULT VALUES;

SELECT * FROM aluno ORDER BY nome;
SELECT id, datetime(quando, 'localtime') AS quando FROM visita ORDER BY id DESC LIMIT 10;
SELECT turma, COUNT(*) AS alunos FROM aluno GROUP BY turma;
