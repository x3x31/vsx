// Aula 32 · Classes e construtores
// Programa: bichinhos virtuais da turma

class Bichinho {
  // roda uma vez, ao criar com new
  constructor(nome, especie) {
    this.nome = nome;
    this.especie = especie;
    this.fome = 5;
  }

  // métodos: o que todo bichinho faz
  comer() {
    this.fome -= 2;
    if (this.fome < 0) this.fome = 0;
  }

  status() {
    const n = this.nome;
    const e = this.especie;
    const f = this.fome;
    return `${n} (${e}): fome ${f}`;
  }
}

// cada new cria um objeto novo
const a = new Bichinho("Mimi", "gato");
const b = new Bichinho("Tufão", "cão");

a.comer();
a.comer();
console.log(a.status());
console.log(b.status());

console.log(a instanceof Bichinho);
console.log(a.comer === b.comer);
