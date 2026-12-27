// servicos/carrinho.ts: usa os modelos

import { Produto, Cliente }
  from "../modelos";
import { FRETE_GRATIS }
  from "../util/moeda";

// a exportação principal do arquivo
export default class Carrinho {
  private itens: Produto[] = [];
  constructor(readonly dono: Cliente) {}

  adicionar(p: Produto): void {
    this.itens.push(p);
  }
  subtotal(): number {
    return this.itens.reduce(
      (s, p) => s + p.preco, 0);
  }
  frete(): number {
    const s = this.subtotal();
    return s >= FRETE_GRATIS ? 0 : 15;
  }
}
