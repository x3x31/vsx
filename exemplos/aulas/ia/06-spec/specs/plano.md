# Plano · Frequência do aluno

Atende: specs/spec.md

## Arquivos
- `src/frequencia.ts`: as funções
  `frequencia` e `situacao`
- `tests/frequencia.test.ts`: um teste
  para cada critério (C1 a C4)

## Decisões
- Erro com `throw`, como em `media.ts`.
- O limite de 75 numa constante.
- Sem mudar `media.ts` nem `main.ts`.

## Riscos
- 74.96% arredonda para 75.0 na tela:
  a regra usa o valor sem arredondar.
