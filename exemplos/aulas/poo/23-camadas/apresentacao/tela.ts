// apresentacao/tela.ts: o que se vê

import { ServicoContas }
  from "../negocio/servico-contas";

const reais = (v: number) =>
  `R$ ${v.toFixed(2)}`;

export class Tela {
  constructor(
    private servico: ServicoContas,
  ) {}

  transferir(
    de: number, para: number, v: number,
  ): void {
    const s = this.servico;
    try {
      s.transferir(de, para, v);
      const t = `de ${reais(v)}: ok`;
      console.log("Transferência", t);
    } catch (e) {
      if (!(e instanceof Error)) {
        throw e;
      }
      console.log("Erro:", e.message);
    }
  }

  saldos(): void {
    const s = this.servico;
    const a = reais(s.saldo(1));
    const b = reais(s.saldo(2));
    console.log(`Ana: ${a} · Leo: ${b}`);
  }
}
