// Abre um banco SQLite no navegador, com a biblioteca sql.js (precisa de internet).
//
// No vsx, o banco é um arquivo do projeto (banco/tarefas.db). Num site publicado,
// uma página não pode gravar arquivos: lá o banco fica no localStorage de cada pessoa.
const SQLJS = "https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/";

async function abrirBanco(arquivo) {
  const SQL = await initSqlJs({ locateFile: (nome) => SQLJS + nome });

  let bytes = null;
  if (window.vsx) {
    bytes = await window.vsx.lerArquivo(arquivo);
  } else {
    const guardado = localStorage.getItem(arquivo);
    if (guardado) bytes = Uint8Array.from(JSON.parse(guardado));
  }

  const banco = new SQL.Database(bytes);

  // Chame depois de cada mudança: sem isto, ela some quando a página fecha
  banco.salvar = async () => {
    const dados = banco.export();
    if (window.vsx) await window.vsx.salvarArquivo(arquivo, dados);
    else localStorage.setItem(arquivo, JSON.stringify([...dados]));
  };

  // As linhas de um SELECT, como uma lista de objetos: [{ id: 1, texto: "..." }]
  banco.consultar = (sql, valores = []) => {
    const comando = banco.prepare(sql, valores);
    const linhas = [];
    while (comando.step()) linhas.push(comando.getAsObject());
    comando.free();
    return linhas;
  };

  return banco;
}
