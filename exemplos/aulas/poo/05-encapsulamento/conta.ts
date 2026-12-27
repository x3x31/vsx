// Aula 05 · Encapsulamento e modificadores
// Programa: uma conta de banco protegida

class Conta {
  private saldo: number = 0;
  private extrato: string[] = [];
  #senha: string;   // privado ao rodar

  constructor(
    public titular: string,
    senha: string,
  ) {
    this.#senha = senha;
  }

  // a única porta de entrada
  depositar(v: number): boolean {
    if (v <= 0) return false;
    this.saldo += v;
    this.registrar(`+${v}`);
    return true;
  }

  sacar(v: number, senha: string) {
    if (senha !== this.#senha) {
      return false;
    }
    if (v > this.saldo) return false;
    this.saldo -= v;
    this.registrar(`-${v}`);
    return true;
  }

  verSaldo(): number {
    return this.saldo;
  }
  verExtrato(): string {
    return this.extrato.join(", ");
  }

  // só a própria classe usa
  private registrar(t: string): void {
    this.extrato.push(t);
  }
}

const c = new Conta("Ana", "1234");
const ok1 = c.depositar(100);
const ok2 = c.depositar(-50);
const ok3 = c.sacar(30, "0000");
const ok4 = c.sacar(30, "1234");

console.log("Depósito:", ok1);
console.log("Depósito -50:", ok2);
console.log("Senha errada:", ok3);
console.log("Saque:", ok4);
console.log("Saldo:", c.verSaldo());
console.log("Extrato:", c.verExtrato());

// c.saldo = 1000000;  o tsc recusa
console.log(Object.keys(c).join(", "));
