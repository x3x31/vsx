// Aula 09 · Sobrecarga e sobrescrita
// Programa: avisos da escola

class Aviso {
  constructor(
    public para: string,
    public texto: string,
  ) {}

  enviar(): string {
    const t = this.texto;
    return `Para ${this.para}: ${t}`;
  }

  // sobrecarga: duas assinaturas...
  agendar(hora: string): string;
  agendar(h: number, m: number): string;
  // ...e um corpo só, que trata as duas
  agendar(a: string | number, m = 0) {
    let hora = String(a);
    if (typeof a === "number") {
      const mm =
        String(m).padStart(2, "0");
      hora = `${a}:${mm}`;
    }
    return `${this.para} às ${hora}`;
  }
}

class Email extends Aviso {
  constructor(
    para: string, texto: string,
    public assunto: string,
  ) {
    super(para, texto);
  }

  // sobrescrita: troca o método da mãe
  override enviar(): string {
    const base = super.enviar();
    return `[${this.assunto}] ${base}`;
  }
}

class Sms extends Aviso {
  override enviar(): string {
    const c = this.texto.slice(0, 20);
    return `SMS ${this.para}: ${c}...`;
  }
}

const a = new Aviso("Ana", "Oi!");
const e =
  new Email("Bia", "Nota 9", "Escola");
const s = new Sms("Caio",
  "Sua encomenda chegou na portaria");

console.log(a.enviar());
console.log(e.enviar());
console.log(s.enviar());
console.log(e.agendar("08:30"));
console.log(a.agendar(14, 5));
