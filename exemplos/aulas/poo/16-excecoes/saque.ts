// Aula 16 · Tratamento de exceções
// Programa: saques no caixa eletrônico

// erros próprios: filhos de Error
class ErroCaixa extends Error {}

class SemSaldo extends ErroCaixa {
  constructor(public falta: number) {
    super(`faltam R$ ${falta}`);
    this.name = "SemSaldo";
  }
}

class ValorInvalido extends ErroCaixa {
  constructor(v: number) {
    super(`valor inválido: ${v}`);
    this.name = "ValorInvalido";
  }
}

class Conta {
  constructor(
    public titular: string,
    private saldo: number,
  ) {}

  sacar(v: number): void {
    if (v <= 0 || v % 10 !== 0) {
      throw new ValorInvalido(v);
    }
    if (v > this.saldo) {
      const f = v - this.saldo;
      throw new SemSaldo(f);
    }
    this.saldo -= v;  // só se deu certo
  }

  get extrato(): string {
    const s = this.saldo.toFixed(2);
    return `Saldo: R$ ${s}`;
  }
}

const conta = new Conta("Ana", 150);

function tentar(v: number): void {
  try {
    conta.sacar(v);
    console.log(`Saque de ${v}: ok`);
  } catch (e) {
    if (e instanceof SemSaldo) {
      console.log("Negado:", e.message);
    } else if (e instanceof ErroCaixa) {
      console.log("Erro:", e.message);
    } else {
      throw e;   // não é nosso: repassa
    }
  } finally {
    console.log(conta.extrato);
  }
}

tentar(100);
tentar(80);
tentar(-5);
