// negocio/conta.ts: o modelo

export class Conta {
  constructor(
    readonly numero: number,
    readonly titular: string,
    public saldo: number,
  ) {}
}
