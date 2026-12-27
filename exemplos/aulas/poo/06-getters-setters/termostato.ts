// Aula 06 · Getters, setters e atributos privados
// Programa: o termostato de uma casa

class Termostato {
  #temp: number = 22;  // guardado
  #mudancas: number = 0;

  constructor(public comodo: string) {}

  // get: lê como se fosse um atributo
  get temperatura(): number {
    return this.#temp;
  }

  // set: confere antes de guardar
  set temperatura(valor: number) {
    if (valor < 16 || valor > 30) {
      console.log(valor, "°C: recusado");
      return;
    }
    this.#temp = valor;
    this.#mudancas++;
  }

  // calculadas: só têm get
  get fahrenheit(): number {
    return this.#temp * 1.8 + 32;
  }
  get mudancas(): number {
    return this.#mudancas;
  }
}

const t = new Termostato("Sala");
t.temperatura = 25;   // chama o set
t.temperatura = 40;   // recusado
console.log(t.temperatura);  // o get
console.log(t.fahrenheit);

t.temperatura = 18;
const graus = `${t.temperatura} °C`;
console.log(`${t.comodo}: ${graus}`);
console.log("Mudanças:", t.mudancas);
// t.fahrenheit = 100;  erro: só tem get
