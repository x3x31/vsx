// Aula 18 · Membros e classes finais
// Programa: configuração e CPF

class Configuracao {
  // constantes da classe: nunca mudam
  static readonly VERSAO = "2.1";
  static readonly MAX_USUARIOS = 50;

  readonly idiomas: readonly string[];

  constructor(
    readonly nome: string,
    idiomas: string[],
  ) {
    // cópia congelada: não muda nunca
    this.idiomas =
      Object.freeze([...idiomas]);
  }

  resumo(): string {
    const v = Configuracao.VERSAO;
    const m = Configuracao.MAX_USUARIOS;
    const n = this.nome;
    return `${n} v${v}, `
      + `até ${m} usuários`;
  }
}

class Cpf {
  // ninguém de fora usa new Cpf(...)
  private constructor(
    readonly numero: string,
  ) {}

  // o único jeito de criar: validando
  static criar(t: string): Cpf | null {
    const n = t.replaceAll(".", "")
      .replaceAll("-", "");
    if (n.length !== 11) return null;
    return new Cpf(n);
  }

  formatado(): string {
    const n = this.numero;
    return `${n.slice(0, 3)}.`
      + `${n.slice(3, 6)}.`
      + `${n.slice(6, 9)}-`
      + n.slice(9);
  }
}

const cfg = new Configuracao(
  "Escola", ["pt", "en"]);
console.log(cfg.resumo());
const i = cfg.idiomas.join(", ");
console.log("Idiomas:", i);

try {
  (cfg.idiomas as string[]).push("es");
} catch {
  console.log("Congelado: não mudou");
}

const ok = Cpf.criar("123.456.789-09");
console.log(ok?.formatado());
const ruim = Cpf.criar("123");
console.log("Inválido:", ruim);
