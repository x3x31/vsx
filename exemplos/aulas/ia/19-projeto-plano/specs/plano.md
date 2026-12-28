# Plano

## Módulos
- src/repositorio.ts: a interface
  Repositorio e a versão em memória
  (ADR 0001).
- src/biblioteca.ts: as regras
  (C1 a C5), sem saber onde os
  dados ficam.
- tests/: um teste por critério.

## Ordem
1. Repositório e tipos.
2. Regras, uma tarefa por vez.
3. Saída para o professor (C5).

## Riscos
- Datas: usar o número do dia,
  sem fuso horário, nesta versão.
