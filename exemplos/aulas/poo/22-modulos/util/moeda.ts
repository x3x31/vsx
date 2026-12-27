// util/moeda.ts: funções soltas

export const FRETE_GRATIS = 100;

export function reais(v: number) {
  return `R$ ${v.toFixed(2)}`;
}
