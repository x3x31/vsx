// Aula 34 · Herança e polimorfismo
// Programa: os heróis do jogo

class Heroi {
  // estático: pertence à classe
  static total = 0;

  constructor(nome) {
    this.nome = nome;
    Heroi.total++;
  }

  atacar() {
    return `${this.nome} dá um soco`;
  }

  static resumo() {
    return "Heróis: " + Heroi.total;
  }
}

// Guerreira herda tudo de Heroi
class Guerreira extends Heroi {
  constructor(nome, arma) {
    super(nome);
    this.arma = arma;
  }

  // sobrescreve o atacar do pai
  atacar() {
    const n = this.nome;
    return `${n} usa a ${this.arma}`;
  }
}

class Mago extends Heroi {
  atacar() {
    const base = super.atacar();
    return base + " e solta fogo";
  }
}

const time = [
  new Guerreira("Lia", "espada"),
  new Mago("Tom"),
  new Heroi("Bia"),
];

// polimorfismo: o mesmo chamado
for (const h of time) {
  console.log(h.atacar());
}
console.log(Heroi.resumo());
console.log(time[1] instanceof Heroi);
