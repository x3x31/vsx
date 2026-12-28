// onde os dados ficam (ADR 0001):
// as regras só usam esta interface

export type Emprestimo = {
  livro: string;
  aluno: string;
  vence: number; // dia do prazo
};

export interface Repositorio {
  livros(): string[];
  emprestimos(): Emprestimo[];
  salvar(e: Emprestimo): void;
  remover(livro: string): void;
}

// a versão em memória
export class RepositorioMemoria
  implements Repositorio {
  acervo: string[];
  lista: Emprestimo[] = [];

  constructor(acervo: string[]) {
    this.acervo = acervo;
  }
  livros() {
    return this.acervo;
  }
  emprestimos() {
    return this.lista;
  }
  salvar(e: Emprestimo) {
    this.lista.push(e);
  }
  remover(livro: string) {
    this.lista = this.lista.filter(
      (e) => e.livro !== livro);
  }
}
