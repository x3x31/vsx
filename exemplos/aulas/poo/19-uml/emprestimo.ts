// Aula 19 · UML e diagramas de classes
// Programa: o diagrama do empréstimo

// «abstract» Usuario: + nome, # limite
abstract class Usuario {
  constructor(
    public nome: string,
    protected limite: number,
  ) {}
  abstract prazo(): number;
  podePegar(qtd: number): boolean {
    return qtd < this.limite;
  }
}

// herança: Aluno ──▷ Usuario
class Aluno extends Usuario {
  constructor(nome: string) {
    super(nome, 2);
  }
  prazo(): number { return 7; }
}
class Professor extends Usuario {
  constructor(nome: string) {
    super(nome, 5);
  }
  prazo(): number { return 15; }
}

class Livro {
  constructor(public titulo: string) {}
}

// associação: 1 usuário, 1 livro
class Emprestimo {
  constructor(
    readonly usuario: Usuario,
    readonly livro: Livro,
    readonly dias: number,
  ) {}
}

// composição: Biblioteca ◆── *
class Biblioteca {
  private lista: Emprestimo[] = [];

  emprestar(u: Usuario, l: Livro) {
    const n = this.doUsuario(u).length;
    if (!u.podePegar(n)) {
      return `${u.nome}: limite cheio`;
    }
    const e = new Emprestimo(
      u, l, u.prazo());
    this.lista.push(e);
    const d = e.dias;
    const t = `${l.titulo} (${d} dias)`;
    return `${u.nome} levou ${t}`;
  }

  private doUsuario(u: Usuario) {
    return this.lista.filter(
      (e) => e.usuario === u);
  }

  get total(): number {
    return this.lista.length;
  }
}

const bib = new Biblioteca();
const ana = new Aluno("Ana");
const rui = new Professor("Rui");
const l1 = new Livro("Iracema");
const l2 = new Livro("Sapiens");
const l3 = new Livro("O Hobbit");

console.log(bib.emprestar(ana, l1));
console.log(bib.emprestar(ana, l2));
console.log(bib.emprestar(ana, l3));
console.log(bib.emprestar(rui, l3));
console.log("Empréstimos:", bib.total);
