// O: um formato novo é uma classe nova
import { media, situacao }
  from "./notas";
import type { Repositorio }
  from "./repositorio";

export interface Formato {
  linha(
    nome: string,
    m: number,
    sit: string,
  ): string;
}

export class FormatoTexto
  implements Formato {
  linha(
    nome: string,
    m: number,
    sit: string,
  ) {
    const nota = m.toFixed(1);
    return `${nome}: ${nota} (${sit})`;
  }
}

export function relatorio(
  repo: Repositorio,
  formato: Formato,
) {
  const linhas: string[] = [];
  for (const aluno of repo.alunos()) {
    const m = media(aluno.notas);
    const sit = situacao(m);
    linhas.push(
      formato.linha(aluno.nome, m, sit),
    );
  }
  return linhas.join("\n");
}
