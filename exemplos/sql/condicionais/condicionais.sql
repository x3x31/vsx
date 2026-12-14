-- Todas as formas de decidir em SQL (SQLite). Mude os valores e toque em Executar.
CREATE TABLE aluno (id INTEGER PRIMARY KEY, nome TEXT, turma TEXT, nota REAL, apelido TEXT);
INSERT INTO aluno (nome, turma, nota, apelido) VALUES
  ('Ana', '3A', 9.5, NULL),
  ('Bruno', '3A', 5.0, 'Bru'),
  ('Carla', '3B', 7.0, NULL),
  ('Davi', '3B', 3.5, NULL),
  ('Elisa', '3C', NULL, 'Lis');

-- 1) WHERE: só as linhas em que a condição é verdadeira
SELECT nome, nota FROM aluno WHERE nota >= 6;

-- 2) AND, OR e NOT juntam condições
SELECT nome, turma, nota FROM aluno WHERE (turma = '3A' OR turma = '3B') AND NOT nota < 5;

-- 3) IN, BETWEEN e LIKE
SELECT nome FROM aluno WHERE turma IN ('3B', '3C');
SELECT nome, nota FROM aluno WHERE nota BETWEEN 5 AND 8;
SELECT nome FROM aluno WHERE nome LIKE '%a';

-- 4) NULL é "sem valor": compara com IS, e não com =
SELECT nome FROM aluno WHERE nota IS NULL;

-- 5) CASE WHEN: o if / else do SQL
SELECT nome, nota,
  CASE
    WHEN nota IS NULL THEN 'Sem nota'
    WHEN nota >= 6 THEN 'Aprovado'
    WHEN nota >= 4 THEN 'Recuperação'
    ELSE 'Reprovado'
  END AS situacao
FROM aluno;

-- 6) CASE com um valor: como o switch de outras linguagens
SELECT nome, CASE turma WHEN '3A' THEN 'Manhã' WHEN '3B' THEN 'Tarde' ELSE 'Noite' END AS turno
FROM aluno;

-- 7) COALESCE usa o primeiro valor que existe; IIF é um if numa linha só
SELECT COALESCE(apelido, nome) AS chamar_de, IIF(nota >= 6, 'sim', 'não') AS passou FROM aluno;

-- 8) HAVING: a condição sobre um grupo
SELECT turma, AVG(nota) AS media FROM aluno GROUP BY turma HAVING AVG(nota) > 6;

-- 9) EXISTS: há alguma linha assim?
SELECT DISTINCT turma FROM aluno AS a
WHERE EXISTS (SELECT 1 FROM aluno WHERE turma = a.turma AND nota >= 9);
