// Aula 02 · Atributos, métodos e propriedades
// Programa: a bateria de um celular

class Celular {
  // atributos: o estado do objeto
  modelo: string;
  bateria: number = 100;
  apps: string[] = [];
  dono?: string;   // opcional

  constructor(modelo: string) {
    this.modelo = modelo;
  }

  // métodos que mudam o estado
  abrir(app: string): void {
    this.apps.push(app);
    this.gastar(15);
  }

  gastar(pct: number): void {
    this.bateria -= pct;
    if (this.bateria < 0) {
      this.bateria = 0;
    }
  }

  // métodos que só consultam
  fraco(): boolean {
    return this.bateria < 20;
  }

  status(): string {
    const m = this.modelo;
    const b = this.bateria;
    if (this.fraco()) {
      return `${m}: ${b}% (carregue)`;
    }
    return `${m}: ${b}%`;
  }
}

const cel = new Celular("Moto G");
cel.abrir("WhatsApp");
cel.abrir("TikTok");
console.log(cel.status());

cel.gastar(60);
console.log(cel.status());
console.log(cel.apps.join(", "));

cel.dono = "Bia";  // acesso de fora
cel.bateria = 100;
console.log(cel.status(), cel.dono);
const chaves = Object.keys(cel);
console.log(chaves.join(", "));
