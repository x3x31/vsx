// Aula 35 · o módulo dos preços
// export: outros arquivos podem usar

export const TAXA = 0.1;

export function comDesconto(v, pct) {
  return v - (v * pct) / 100;
}

export function comTaxa(v) {
  return v + v * TAXA;
}
