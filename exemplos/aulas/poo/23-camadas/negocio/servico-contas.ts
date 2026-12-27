// negocio/servico-contas.ts: as regras

import { Conta } from "./conta";
import { Repositorio }
  from "../dados/repositorio";

export class ServicoContas {
  // recebe a camada de dados de fora
  constructor(
    private repo: Repositorio,
  ) {}

  private conta(n: number): Conta {
    const c = this.repo.buscar(n);
    if (!c) {
      const t = `conta ${n} não existe`;
      throw new Error(t);
    }
    return c;
  }

  transferir(
    de: number, para: number, v: number,
  ): void {
    const a = this.conta(de);
    const b = this.conta(para);
    if (v > a.saldo) {
      const t = "saldo insuficiente";
      throw new Error(t);
    }
    a.saldo -= v;
    b.saldo += v;
    this.repo.salvar(a);
    this.repo.salvar(b);
  }

  saldo(n: number): number {
    return this.conta(n).saldo;
  }
}
