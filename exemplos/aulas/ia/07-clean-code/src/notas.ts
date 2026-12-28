// S: este módulo só cuida das notas
export const MINIMA = 6;

export function media(notas: number[]) {
  let soma = 0;
  for (const nota of notas) {
    soma += nota;
  }
  return soma / notas.length;
}

export function situacao(m: number) {
  return m >= MINIMA
    ? "aprovado"
    : "recuperação";
}
