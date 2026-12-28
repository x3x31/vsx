// texto → vetor, e o cosseno (aula 15)
export type Vetor = Map<string, number>;

export function palavras(t: string) {
  return t
    .toLowerCase()
    .replace(/[.,:?›]/g, "")
    .split(/\s+/)
    .filter((p) => p.length > 2);
}

export function vetor(texto: string) {
  const v: Vetor = new Map();
  for (const p of palavras(texto)) {
    v.set(p, (v.get(p) ?? 0) + 1);
  }
  return v;
}

function norma(v: Vetor) {
  let soma = 0;
  for (const n of v.values()) {
    soma += n * n;
  }
  return Math.sqrt(soma);
}

export function cosseno(
  a: Vetor, b: Vetor,
) {
  let produto = 0;
  for (const [p, n] of a) {
    produto += n * (b.get(p) ?? 0);
  }
  const n = norma(a) * norma(b);
  return n === 0 ? 0 : produto / n;
}
