// dados/repositorio.ts: guarda e busca

import { Conta }
  from "../negocio/conta";

export interface Repositorio {
  buscar(n: number): Conta | undefined;
  salvar(c: Conta): void;
}

// hoje na memória; amanhã, num banco
export class RepositorioMemoria
  implements Repositorio {
  private contas =
    new Map<number, Conta>();

  buscar(n: number) {
    return this.contas.get(n);
  }
  salvar(c: Conta) {
    this.contas.set(c.numero, c);
  }
}
