# 0001 · Repositório em memória

Data: 2026-12-28
Situação: aceita

## Contexto
O programa roda no vsx, sem banco.
A escola quer SQLite mais tarde.

## Decisão
Os dados ficam atrás da interface
Repositorio (aula 7). Agora, uma
versão em memória.

## Consequências
- Testes rápidos, sem banco.
- SQLite depois = uma classe nova,
  sem mudar as regras.
- Os dados somem ao fechar: ainda
  não serve para uso real.
