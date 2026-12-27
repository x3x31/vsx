// Aula 21 · Padrões de projeto
// Programa: a loja com quatro padrões

// Singleton: uma só configuração
class Config {
  private static unica?: Config;
  taxa = 0.1;
  private constructor() {}

  static obter(): Config {
    if (!Config.unica) {
      Config.unica = new Config();
    }
    return Config.unica;
  }
}

// Strategy: o frete é trocável
interface Frete {
  nome: string;
  calcular(peso: number): number;
}
class Correio implements Frete {
  nome = "Correio";
  calcular(peso: number): number {
    return 10 + peso * 2;
  }
}
class Retirada implements Frete {
  nome = "Retirada";
  calcular(): number {
    return 0;
  }
}

// Factory: cria o frete pelo nome
class FabricaDeFrete {
  static criar(tipo: string): Frete {
    switch (tipo) {
      case "retirada":
        return new Retirada();
      default:
        return new Correio();
    }
  }
}

// Observer: avisa quem se inscreveu
interface Ouvinte {
  avisar(produto: string): void;
}
class Cliente implements Ouvinte {
  constructor(public nome: string) {}
  avisar(p: string): void {
    const n = this.nome;
    console.log(`${n}: chegou ${p}`);
  }
}
class Estoque {
  private ouvintes: Ouvinte[] = [];
  inscrever(o: Ouvinte): void {
    this.ouvintes.push(o);
  }
  chegou(produto: string): void {
    for (const o of this.ouvintes) {
      o.avisar(produto);
    }
  }
}

const a = Config.obter();
const b = Config.obter();
console.log("Mesma config?", a === b);
a.taxa = 0.2;
console.log("Taxa em b:", b.taxa);

const tipos = ["correio", "retirada"];
for (const tipo of tipos) {
  const f = FabricaDeFrete.criar(tipo);
  const v = f.calcular(3).toFixed(2);
  console.log(`${f.nome}: R$ ${v}`);
}

const estoque = new Estoque();
estoque.inscrever(new Cliente("Ana"));
estoque.inscrever(new Cliente("Leo"));
estoque.chegou("Fone");
