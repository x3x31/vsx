-- Aula 11 · LIKE, curingas e IS NULL
.open banco/contatos.db
DROP TABLE IF EXISTS contato;

CREATE TABLE contato (
  id    INTEGER PRIMARY KEY,
  nome  TEXT,
  email TEXT,
  fone  TEXT
);

INSERT INTO contato (nome, email, fone)
VALUES
  ('Ana Lima', 'ana@escola.br', NULL),
  ('Bruno Sá', NULL, '84 9999-0001'),
  ('mariana', 'mari@mail.com', ''),
  ('Lia Souza', 'lia@escola.br', NULL),
  ('Caio', 'caio_2@mail.com', '84 98');

-- %: qualquer quantidade de letras
SELECT nome FROM contato
WHERE nome LIKE 'ana%';

-- Em qualquer lugar do texto
SELECT nome FROM contato
WHERE nome LIKE '%ana%';

-- _: exatamente uma letra
SELECT nome FROM contato
WHERE nome LIKE '_ia%';

-- Termina com: os e-mails da escola
SELECT nome, email FROM contato
WHERE email LIKE '%@escola.br';

-- IS NULL: sem valor (não é o '')
SELECT nome, fone FROM contato
WHERE fone IS NULL;

-- IFNULL troca o NULL ao mostrar
SELECT nome,
       IFNULL(email, '(sem e-mail)')
         AS email
FROM contato
WHERE email IS NULL OR fone = '';
