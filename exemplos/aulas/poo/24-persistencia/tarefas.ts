// Aula 24 · Persistência de objetos
// Programa: tarefas que ficam salvas

// o vsx oferece estas duas funções
declare const vsx: {
  lerArquivo(nome: string):
    Promise<Uint8Array | null>;
  salvarArquivo(nome: string,
    conteudo: string): Promise<void>;
};

// a forma dos dados no arquivo
interface TarefaDados {
  titulo: string;
  feita: boolean;
}
interface Dados {
  execucoes: number;
  tarefas: TarefaDados[];
}

class Tarefa {
  constructor(
    public titulo: string,
    public feita = false,
  ) {}

  // objeto → dados simples
  paraDados(): TarefaDados {
    return {
      titulo: this.titulo,
      feita: this.feita,
    };
  }
  // dados simples → objeto
  static deDados(d: TarefaDados) {
    return new Tarefa(
      d.titulo, d.feita);
  }

  texto(): string {
    const m = this.feita ? "x" : " ";
    return `[${m}] ${this.titulo}`;
  }
}

// a camada de dados, agora num arquivo
class RepositorioArquivo {
  constructor(private nome: string) {}

  async carregar():
    Promise<Dados | null> {
    const b =
      await vsx.lerArquivo(this.nome);
    if (!b) return null;  // não existe
    // bytes → texto → objeto
    const leitor = new TextDecoder();
    const t = leitor.decode(b);
    return JSON.parse(t);
  }

  async salvar(
    d: Dados,
  ): Promise<number> {
    // objeto → texto, com 2 espaços
    const t =
      JSON.stringify(d, null, 2);
    await vsx.salvarArquivo(
      this.nome, t);
    return t.length;
  }
}

async function main() {
  const repo = new RepositorioArquivo(
    "tarefas.json");
  const salvo = await repo.carregar();
  let execucoes = 0;
  let tarefas: Tarefa[];

  if (salvo) {
    console.log("Lido de tarefas.json");
    execucoes = salvo.execucoes;
    tarefas = salvo.tarefas
      .map(Tarefa.deDados);
  } else {
    console.log("Sem arquivo: do zero");
    tarefas = [
      new Tarefa("Estudar POO"),
      new Tarefa("Fazer o exercício"),
      new Tarefa("Revisar a aula 23"),
    ];
  }

  // cada execução conclui mais uma
  execucoes++;
  const prox = tarefas.find(
    (t) => !t.feita);
  if (prox) prox.feita = true;

  console.log(`Execução ${execucoes}`);
  for (const t of tarefas) {
    console.log(t.texto());
  }

  const lista = tarefas.map(
    (t) => t.paraDados());
  const n = await repo.salvar(
    { execucoes, tarefas: lista });
  console.log(`Salvo: ${n} caracteres`);
}

main();
