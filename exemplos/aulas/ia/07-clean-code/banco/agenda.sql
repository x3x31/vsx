-- o banco que um RepositorioSqlite
-- vai usar (no lugar do texto)
CREATE TABLE alunos (
  id   INTEGER PRIMARY KEY,
  nome TEXT NOT NULL
);

CREATE TABLE notas (
  aluno_id INTEGER
    REFERENCES alunos(id),
  nota REAL
    CHECK (nota BETWEEN 0 AND 10)
);
