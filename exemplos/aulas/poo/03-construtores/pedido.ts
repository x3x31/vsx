// Aula 03 · Construtores e inicialização
// Programa: os pedidos de uma lanchonete

class Pedido {
  // rodam antes do corpo do construtor
  itens: string[] = [];
  total: number = 0;

  // public: cada um vira atributo
  constructor(
    public cliente: string,
    public mesa: number = 0, // padrão
    public obs?: string,    // opcional
  ) {
    // validação: nunca sem nome
    if (cliente.trim() === "") {
      this.cliente = "Cliente";
    }
  }

  pedir(nome: string, v: number): void {
    this.itens.push(nome);
    this.total += v;
  }

  resumo(): string {
    let onde = "balcão";
    if (this.mesa > 0) {
      onde = `mesa ${this.mesa}`;
    }
    const v = this.total.toFixed(2);
    const c = this.cliente;
    let txt = `${c} · ${onde} · R$ ${v}`;
    if (this.obs) {
      txt += ` · ${this.obs}`;
    }
    return txt;
  }
}

const p1 = new Pedido("Ana", 4);
p1.pedir("X-burger", 22);
p1.pedir("Suco", 9);

const p2 = new Pedido(
  " ", undefined, "sem sal");
p2.pedir("Pastel", 6.5);

console.log(p1.resumo());
console.log(p2.resumo());
console.log(p1.itens.join(" + "));
