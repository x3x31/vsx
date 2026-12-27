// modelos/produto.ts: um por arquivo

export class Produto {
  constructor(
    readonly nome: string,
    readonly preco: number,
  ) {}
}
