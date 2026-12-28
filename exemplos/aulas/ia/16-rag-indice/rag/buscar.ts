// o trecho mais parecido, acima do
// limite mínimo (ou nenhum)
import { vetor, cosseno }
  from "./vetor.ts";
import type { Trecho }
  from "./indexar.ts";

export const MINIMO = 0.3;

export function buscar(
  indice: Trecho[],
  pergunta: string,
) {
  const q = vetor(pergunta);
  let melhor: Trecho | undefined;
  let maior = MINIMO;
  for (const t of indice) {
    const nota = cosseno(q, t.vetor);
    if (nota >= maior) {
      melhor = t;
      maior = nota;
    }
  }
  return melhor;
}
