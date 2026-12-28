# Empréstimos da biblioteca

Empresta, devolve e avisa atrasos
dos livros da turma.

## Como rodar
Precisa do Node 22.18 ou mais novo.

    npm ci
    npm test        # os testes
    npm run aceite  # o aceite

## O que faz
- Empresta por 7 dias (C1).
- No máximo 2 livros por aluno (C2).
- Livro emprestado não sai (C3).
- Devolver libera o livro (C4).
- Atrasados só com iniciais (C5).

## Como foi feito
Spec em specs/, decisões em
docs/adr/. Construído com agentes:
o histórico está nos commits.

## Limites
- Os dados somem ao fechar (ADR 1).
- Sem reservas, multas e login.
