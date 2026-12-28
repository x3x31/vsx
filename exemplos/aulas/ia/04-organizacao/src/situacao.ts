// a situação do aluno pela média
export const MINIMA = 6;

export function situacao(m: number) {
  return m >= MINIMA
    ? "aprovado"
    : "recuperação";
}
