// Abre um banco SQLite no navegador, com a biblioteca sql.js (precisa de internet).
//
// No vsx, o banco é um arquivo do projeto (banco/gastos.db). Num site publicado,
// uma página não pode gravar arquivos: lá o banco fica no localStorage de cada pessoa.
const SQLJS = "https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/";
const janela = window as any;

export type Valor = string | number | null;

export interface Banco {
  executar(sql: string, valores?: Valor[]): void;
  consultar<T>(sql: string, valores?: Valor[]): T[];
  salvar(): Promise<void>;
}

function carregar(endereco: string): Promise<void> {
  return new Promise((pronto, falhou) => {
    const script = document.createElement("script");
    script.src = endereco;
    script.onload = () => pronto();
    script.onerror = () => falhou(new Error("não foi possível baixar o sql.js; confira a internet"));
    document.head.append(script);
  });
}

export async function abrirBanco(arquivo: string): Promise<Banco> {
  await carregar(`${SQLJS}sql-wasm.js`);
  const SQL = await janela.initSqlJs({ locateFile: (nome: string) => SQLJS + nome });

  let bytes: Uint8Array | null = null;
  if (janela.vsx) {
    bytes = await janela.vsx.lerArquivo(arquivo);
  } else {
    const guardado = localStorage.getItem(arquivo);
    if (guardado) bytes = Uint8Array.from(JSON.parse(guardado));
  }
  const sqlite = new SQL.Database(bytes);

  return {
    executar(sql, valores = []) {
      sqlite.run(sql, valores);
    },
    consultar<T>(sql: string, valores: Valor[] = []): T[] {
      const comando = sqlite.prepare(sql, valores);
      const linhas: T[] = [];
      while (comando.step()) linhas.push(comando.getAsObject() as T);
      comando.free();
      return linhas;
    },
    async salvar() {
      const dados: Uint8Array = sqlite.export();
      if (janela.vsx) await janela.vsx.salvarArquivo(arquivo, dados);
      else localStorage.setItem(arquivo, JSON.stringify([...dados]));
    },
  };
}
