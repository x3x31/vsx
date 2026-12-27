// Aula 10 · Polimorfismo
// Programa: o caixa de uma loja

class Pagamento {
  constructor(public valor: number) {}

  nome(): string {
    return "Pagamento";
  }
  taxa(): number {
    return 0;
  }
  total(): number {
    return this.valor + this.taxa();
  }
}

class Pix extends Pagamento {
  override nome(): string {
    return "Pix";
  }
}

class Boleto extends Pagamento {
  override nome(): string {
    return "Boleto";
  }
  override taxa(): number {
    return 3.5;
  }
}

class Cartao extends Pagamento {
  constructor(
    v: number,
    public vezes: number,
  ) {
    super(v);
  }
  override nome(): string {
    return `Cartão ${this.vezes}x`;
  }
  override taxa(): number {
    const pct = 0.02 * this.vezes;
    return this.valor * pct;
  }
  parcela(): number {
    return this.total() / this.vezes;
  }
}

// aceita qualquer Pagamento
function recibo(p: Pagamento): string {
  const t = p.total().toFixed(2);
  return `${p.nome()}: R$ ${t}`;
}

const caixa: Pagamento[] = [
  new Pix(100),
  new Boleto(100),
  new Cartao(100, 3),
];

let soma = 0;
for (const p of caixa) {
  console.log(recibo(p)); // o de cada
  soma += p.total();
}
console.log("Total:", soma.toFixed(2));

const c = caixa[2];
if (c instanceof Cartao) {
  const v = c.parcela().toFixed(2);
  console.log("Parcela:", v);
}
