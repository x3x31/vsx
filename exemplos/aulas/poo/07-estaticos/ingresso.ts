// Aula 07 · Atributos e métodos estáticos
// Programa: a bilheteria de um cinema

class Ingresso {
  // da classe: um valor só, para todos
  static vendidos: number = 0;
  static readonly PRECO = 30;

  numero: number;   // de cada objeto

  constructor(
    public filme: string,
    public meia: boolean = false,
  ) {
    Ingresso.vendidos++;
    this.numero = Ingresso.vendidos;
  }

  valor(): number {
    return Ingresso.precoDe(this.meia);
  }

  // método da classe: não usa this
  static precoDe(m: boolean): number {
    const p = Ingresso.PRECO;
    return m ? p / 2 : p;
  }

  // fábrica: outro jeito de criar
  static deMeia(f: string): Ingresso {
    return new Ingresso(f, true);
  }
}

const a = new Ingresso("Duna");
const b = Ingresso.deMeia("Duna");
const c = new Ingresso("Up");

for (const i of [a, b, c]) {
  const n = `#${i.numero} ${i.filme}`;
  console.log(`${n}: R$ ${i.valor()}`);
}
const total = Ingresso.vendidos;
const meia = Ingresso.precoDe(true);
console.log("Vendidos:", total);
console.log("Meia:", meia);
