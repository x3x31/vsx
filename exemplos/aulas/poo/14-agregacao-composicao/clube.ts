// Aula 14 · Agregação e composição
// Programa: clube, quadras e sócios

class Socio {
  constructor(public nome: string) {}
}

class Quadra {
  reservas: string[] = [];
  constructor(public numero: number) {}
}

class Clube {
  // composição: o clube cria as quadras
  private quadras: Quadra[] = [];
  // agregação: os sócios vêm de fora
  socios: Socio[] = [];

  constructor(
    public nome: string,
    total: number,
  ) {
    for (let i = 1; i <= total; i++) {
      this.quadras.push(new Quadra(i));
    }
  }

  associar(s: Socio): void {
    this.socios.push(s);
  }

  reservar(
    n: number, s: Socio,
  ): string {
    const q = this.quadras[n - 1];
    if (!q) return "Quadra inexistente";
    q.reservas.push(s.nome);
    return `Quadra ${n}: ${s.nome}`;
  }

  resumo(): string {
    const n = this.nome;
    const q = this.quadras.length;
    const s = this.socios.length;
    return `${n}: ${q} quadras, `
      + `${s} sócios`;
  }

  fechar(): Socio[] {
    this.quadras = [];   // somem junto
    const livres = this.socios;
    this.socios = [];
    return livres;       // continuam
  }
}

const ana = new Socio("Ana");
const leo = new Socio("Leo");

const azul = new Clube("Azul", 2);
const verde = new Clube("Verde", 3);
azul.associar(ana);
azul.associar(leo);
verde.associar(ana); // a mesma Ana
verde.associar(leo);

console.log(azul.reservar(1, ana));
console.log(azul.reservar(3, leo));
console.log(azul.resumo());
console.log(verde.resumo());

const livres = azul.fechar();
console.log(azul.resumo());
const nomes = livres.map((s) => s.nome);
const txt = nomes.join(", ");
console.log("Continuam: " + txt);
