// Aula 01 · Classes, objetos e instanciação
// Programa: os heróis de um jogo

// a classe: o molde de todo herói
class Heroi {
  nome: string;
  tipo: string;
  vida: number;

  constructor(
    nome: string,
    tipo: string,
  ) {
    this.nome = nome;
    this.tipo = tipo;
    this.vida = 100;
  }

  apresentar(): string {
    const n = this.nome;
    const t = this.tipo;
    const v = this.vida;
    return `${n}, ${t}, vida ${v}`;
  }
}

// cada new cria um objeto novo
const lia = new Heroi("Lia", "maga");
const rex = new Heroi("Rex", "ogro");

rex.vida = 80;   // muda só o Rex

console.log(lia.apresentar());
console.log(rex.apresentar());
console.log(lia instanceof Heroi);
console.log(typeof lia);
console.log(lia === rex);
