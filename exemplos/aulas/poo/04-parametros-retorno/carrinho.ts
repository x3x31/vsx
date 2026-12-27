// Aula 04 · Parâmetros, argumentos e retorno
// Programa: o carrinho de uma loja

class Item {
  constructor(
    public nome: string,
    public preco: number,
    public qtd: number = 1,
  ) {}

  subtotal(): number {
    return this.preco * this.qtd;
  }
}

class Carrinho {
  itens: Item[] = [];

  // devolve this: dá para encadear
  add(item: Item): Carrinho {
    this.itens.push(item);
    return this;
  }

  // rest: quantos itens vierem
  addVarios(...novos: Item[]): void {
    for (const i of novos) this.add(i);
  }

  total(cupom: number = 0): number {
    let soma = 0;
    for (const i of this.itens) {
      soma += i.subtotal();
    }
    return soma * (1 - cupom / 100);
  }

  // retorno antecipado
  maisCaro(): Item | undefined {
    if (this.itens.length === 0) {
      return undefined;
    }
    let maior = this.itens[0];
    for (const i of this.itens) {
      if (i.preco > maior.preco) {
        maior = i;
      }
    }
    return maior;
  }

  // muda o objeto recebido
  promocao(i: Item, pct: number): void {
    i.preco *= 1 - pct / 100;
  }
}

const rs = (v: number): string =>
  `R$ ${v.toFixed(2)}`;

const m = new Item("Mochila", 120);
const c = new Carrinho();
c.add(new Item("Caderno", 15, 2))
  .add(new Item("Caneta", 3, 4));
c.addVarios(m, new Item("Régua", 5));

const caro = c.maisCaro();
console.log("Itens:", c.itens.length);
console.log("Total:", rs(c.total()));
console.log("Cupom:", rs(c.total(10)));
console.log("Mais caro:", caro?.nome);

c.promocao(m, 20);
console.log("Mochila:", rs(m.preco));
console.log("Agora:", rs(c.total()));
