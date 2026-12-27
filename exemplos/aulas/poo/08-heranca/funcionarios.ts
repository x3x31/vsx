// Aula 08 · Herança e reutilização de código
// Programa: os funcionários de uma empresa

// a classe mãe: o que todos têm
class Funcionario {
  constructor(
    public nome: string,
    protected salario: number,
  ) {}

  aumentar(pct: number): void {
    this.salario *= 1 + pct / 100;
  }

  ficha(): string {
    const s = this.salario.toFixed(2);
    return `${this.nome}: R$ ${s}`;
  }
}

// Gerente É UM Funcionario, com mais
class Gerente extends Funcionario {
  equipe: string[] = [];

  contratar(nome: string): void {
    this.equipe.push(nome);
  }

  bonus(): number {
    const n = this.equipe.length;
    // protected: a filha pode usar
    return this.salario * 0.1 * n;
  }
}

class Estagiario extends Funcionario {
  constructor(
    nome: string,
    bolsa: number,
    public curso: string,
  ) {
    super(nome, bolsa);  // o da mãe
  }

  estudo(): string {
    const c = this.curso;
    return `${this.nome} estuda ${c}`;
  }
}

const ana = new Gerente("Ana", 8000);
const leo =
  new Estagiario("Léo", 1200, "TI");
const bia =
  new Funcionario("Bia", 3000);

ana.contratar("Bia");
ana.contratar("Léo");
ana.aumentar(10);            // herdado
console.log(ana.ficha());    // herdado
const b = ana.bonus().toFixed(2);
console.log("Bônus:", b);
console.log(leo.ficha());
console.log(leo.estudo());
console.log(bia.ficha());

console.log(ana instanceof Funcionario);
console.log(bia instanceof Gerente);
