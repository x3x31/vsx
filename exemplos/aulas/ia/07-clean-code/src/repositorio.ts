// D: quem usa depende da interface
export type Aluno = {
  nome: string;
  notas: number[];
};

export interface Repositorio {
  alunos(): Aluno[];
}

// uma implementação: "nome;n1;n2"
export class RepositorioTexto
  implements Repositorio {
  constructor(private texto: string) {}

  alunos(): Aluno[] {
    const linhas = this.texto.split(
      "\n",
    );
    return linhas.map((linha) => {
      const [nome, ...notas] =
        linha.split(";");
      const valores = notas.map(Number);
      return { nome, notas: valores };
    });
  }
}
