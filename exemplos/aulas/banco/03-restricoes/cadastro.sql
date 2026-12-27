-- Aula 03 · NOT NULL, UNIQUE, DEFAULT
.open banco/cadastro.db
-- e CHECK: regras que o banco confere
DROP TABLE IF EXISTS usuario;

CREATE TABLE usuario (
  id     INTEGER PRIMARY KEY,
  email  TEXT NOT NULL UNIQUE,
  nome   TEXT NOT NULL,
  idade  INTEGER
         CONSTRAINT idade_minima
         CHECK (idade >= 13),
  plano  TEXT NOT NULL DEFAULT 'gratis'
         CHECK (plano = 'gratis'
                OR plano = 'pro'),
  ativo  INTEGER DEFAULT 1
);

-- Sem plano e sem ativo: vale o DEFAULT
INSERT INTO usuario (email, nome, idade)
VALUES ('ana@x.com', 'Ana', 16);
INSERT INTO usuario (email, nome, plano)
VALUES ('rui@x.com', 'Rui', 'pro');

SELECT nome, idade, plano, ativo
FROM usuario;

-- OR IGNORE: o que fere uma regra
-- é pulado, sem parar o script
INSERT OR IGNORE INTO usuario
  (email, nome)
VALUES ('ana@x.com', 'Outra Ana');
INSERT OR IGNORE INTO usuario (email)
VALUES ('sem@nome.com');
INSERT OR IGNORE INTO usuario
  (email, nome, plano)
VALUES ('lia@x.com', 'Lia', 'ouro');

SELECT id, email, plano FROM usuario;

-- Sem OR IGNORE, a regra para o script
-- e a mensagem diz qual regra foi
INSERT INTO usuario (email, nome, idade)
VALUES ('leo@x.com', 'Leo', 9);
