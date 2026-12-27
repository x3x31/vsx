// Aula 12 · Interfaces e implementação
// Programa: a casa inteligente

// contratos: só dizem o que tem
interface Ligavel {
  ligado: boolean;
  ligar(): void;
  desligar(): void;
}

interface Recarregavel {
  bateria: number;
  recarregar(): void;
}

class Lampada implements Ligavel {
  ligado = false;
  constructor(public comodo: string) {}
  ligar() { this.ligado = true; }
  desligar() { this.ligado = false; }
}

// uma classe, dois contratos
class Robo
  implements Ligavel, Recarregavel {
  ligado = false;
  bateria = 30;
  ligar() {
    this.ligado = true;
    this.bateria -= 10;
  }
  desligar() { this.ligado = false; }
  recarregar() { this.bateria = 100; }
}

// aceita qualquer Ligavel
function desligarTudo(l: Ligavel[]) {
  for (const i of l) i.desligar();
}

const sala = new Lampada("sala");
const robo = new Robo();
sala.ligar();
robo.ligar();
console.log("Sala:", sala.ligado);
console.log("Robô:", robo.ligado);
console.log("Bateria:", robo.bateria);

desligarTudo([sala, robo]);
const s = sala.ligado;
console.log("Depois:", s, robo.ligado);

const r: Recarregavel = robo;
r.recarregar();
console.log("Bateria:", robo.bateria);
