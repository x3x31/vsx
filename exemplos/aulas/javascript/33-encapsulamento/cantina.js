// Aula 33 · Encapsulamento
// Programa: o cartão da cantina

class Cartao {
  // privado: só a classe enxerga
  #saldo = 0;

  constructor(dono) {
    this.dono = dono;
  }

  // getter: lê como propriedade
  get saldo() {
    return this.#saldo;
  }

  // setter: confere antes de guardar
  set saldo(valor) {
    if (valor < 0) {
      console.log("Ficaria negativo!");
      return;
    }
    this.#saldo = valor;
  }

  recarregar(valor) {
    this.saldo = this.#saldo + valor;
  }

  comprar(preco) {
    this.saldo = this.#saldo - preco;
  }
}

const c = new Cartao("Rafa");
c.recarregar(20);
c.comprar(6.5);
console.log(c.saldo);
c.comprar(50);
c.saldo = -5;
console.log(c.saldo);
