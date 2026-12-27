// Aula 11 · Abstração e classes abstratas
// Programa: as formas de um desenho

// abstrata: só um molde, sem objetos
abstract class Forma {
  constructor(public nome: string) {}

  // cada filha é obrigada a escrever
  abstract area(): number;
  abstract perimetro(): number;

  // concreto: pronto para todas
  descrever(): string {
    const a = this.area().toFixed(2);
    const p =
      this.perimetro().toFixed(2);
    const n = this.nome;
    return `${n}: A = ${a}, P = ${p}`;
  }
}

class Circulo extends Forma {
  constructor(public raio: number) {
    super("Círculo");
  }
  area(): number {
    return Math.PI * this.raio ** 2;
  }
  perimetro(): number {
    return 2 * Math.PI * this.raio;
  }
}

class Retangulo extends Forma {
  constructor(
    public largura: number,
    public altura: number,
  ) {
    super("Retângulo");
  }
  area(): number {
    return this.largura * this.altura;
  }
  perimetro(): number {
    const l = this.largura;
    return 2 * (l + this.altura);
  }
}

class Triangulo extends Forma {
  constructor(public lado: number) {
    super("Triângulo");   // equilátero
  }
  area(): number {
    const l = this.lado;
    return (l * l * Math.sqrt(3)) / 4;
  }
  perimetro(): number {
    return 3 * this.lado;
  }
}

const desenho: Forma[] = [
  new Circulo(3),
  new Retangulo(4, 5),
  new Triangulo(6),
];
for (const f of desenho) {
  console.log(f.descrever());
}
const maior = desenho.reduce((a, b) =>
  b.area() > a.area() ? b : a);
console.log("Maior área:", maior.nome);
