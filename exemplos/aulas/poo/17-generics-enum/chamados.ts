// Aula 17 · Generics e enum
// Programa: a fila do suporte técnico

enum Prioridade {
  Baixa = 1,
  Media = 2,
  Alta = 3,
}

enum Status {
  Aberto = "aberto",
  Fechado = "fechado",
}

class Chamado {
  status = Status.Aberto;
  constructor(
    public id: number,
    public assunto: string,
    public prioridade: Prioridade,
  ) {}
}

// uma fila de qualquer tipo T
class Fila<T> {
  private itens: T[] = [];

  entrar(item: T): void {
    this.itens.push(item);
  }
  sair(): T | undefined {
    return this.itens.shift();
  }
  get tamanho(): number {
    return this.itens.length;
  }
}

// T precisa ter uma prioridade
interface ComPrioridade {
  prioridade: number;
}
function maisUrgente<
  T extends ComPrioridade,
>(lista: T[]): T {
  let m = lista[0];   // o maior até aqui
  for (const c of lista) {
    if (c.prioridade > m.prioridade) {
      m = c;
    }
  }
  return m;
}

const c1 = new Chamado(
  1, "Impressora", Prioridade.Baixa);
const c2 = new Chamado(
  2, "Sem internet", Prioridade.Alta);
const c3 = new Chamado(
  3, "Senha", Prioridade.Media);

const fila = new Fila<Chamado>();
for (const c of [c1, c2, c3]) {
  fila.entrar(c);
}
console.log(`Fila: ${fila.tamanho}`);

const u = maisUrgente([c1, c2, c3]);
const nome = Prioridade[u.prioridade];
const t = `#${u.id} (${nome})`;
console.log("Urgente:", t);

const p = fila.sair();
if (p) {
  p.status = Status.Fechado;
  console.log(`#${p.id}: ${p.status}`);
}

// a mesma classe, agora com textos
const turno = new Fila<string>();
turno.entrar("Ana");
turno.entrar("Leo");
console.log("Atende:", turno.sair());
