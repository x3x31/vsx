// Aula 20 · Princípios SOLID
// Programa: relatórios de vendas

interface Venda {
  produto: string;
  valor: number;
}

// S: esta classe só calcula
class Resumo {
  constructor(
    private vendas: Venda[],
  ) {}

  total(): number {
    return this.vendas.reduce(
      (s, v) => s + v.valor, 0);
  }
  quantidade(): number {
    return this.vendas.length;
  }
}

// O: um formato novo é uma classe nova
interface Formato {
  gerar(r: Resumo): string;
}
class Texto implements Formato {
  gerar(r: Resumo): string {
    const t = r.total().toFixed(2);
    return `Total: R$ ${t}`;
  }
}
class Csv implements Formato {
  gerar(r: Resumo): string {
    return `total;${r.total()}`;
  }
}
class Json implements Formato {
  gerar(r: Resumo): string {
    return JSON.stringify({
      total: r.total(),
      itens: r.quantidade(),
    });
  }
}

// I: um contrato pequeno, só o envio
interface Saida {
  enviar(texto: string): void;
}
class NaTela implements Saida {
  enviar(texto: string): void {
    console.log(texto);
  }
}
class NaMemoria implements Saida {
  linhas: string[] = [];
  enviar(texto: string): void {
    this.linhas.push(texto);
  }
}

// D: recebe as peças de fora
class Gerador {
  constructor(
    private formato: Formato,
    private saida: Saida,
  ) {}
  executar(r: Resumo): void {
    const texto = this.formato.gerar(r);
    this.saida.enviar(texto);
  }
}

const resumo = new Resumo([
  { produto: "Caneta", valor: 50 },
  { produto: "Caderno", valor: 300 },
]);

const tela = new NaTela();
// L: qualquer Formato serve no lugar
const formatos: Formato[] = [
  new Texto(), new Csv(), new Json(),
];
for (const f of formatos) {
  new Gerador(f, tela).executar(resumo);
}

const mem = new NaMemoria();
const g = new Gerador(new Csv(), mem);
g.executar(resumo);
const m = mem.linhas[0];
console.log("Guardado:", m);
