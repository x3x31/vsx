// Controle de gastos guardado no SQLite, em banco/gastos.db.
// Cada execução acrescenta um gasto: execute de novo e veja a lista crescer.
import { abrirBanco, Banco } from "./banco";

interface Gasto {
  id: number;
  descricao: string;
  valor: number;
}

const novos: Omit<Gasto, "id">[] = [
  { descricao: "Lanche", valor: 12.5 },
  { descricao: "Ônibus", valor: 4.8 },
  { descricao: "Caderno", valor: 22 },
];

function criarTabela(banco: Banco): void {
  banco.executar(`
    CREATE TABLE IF NOT EXISTS gasto (
      id INTEGER PRIMARY KEY,
      descricao TEXT NOT NULL,
      valor REAL NOT NULL
    )
  `);
}

async function principal(): Promise<void> {
  const banco = await abrirBanco("banco/gastos.db");
  criarTabela(banco);

  const sorteado = novos[Math.floor(Math.random() * novos.length)];
  // o ? evita que um texto vire um comando SQL
  banco.executar("INSERT INTO gasto (descricao, valor) VALUES (?, ?)", [sorteado.descricao, sorteado.valor]);
  await banco.salvar();
  console.log(`Incluído: ${sorteado.descricao}`);

  console.log("\nTodos os gastos:");
  for (const gasto of banco.consultar<Gasto>("SELECT * FROM gasto ORDER BY id")) {
    console.log(`${gasto.id}. ${gasto.descricao}: R$ ${gasto.valor.toFixed(2)}`);
  }

  console.log("\nTotal por tipo:");
  const grupos = banco.consultar<{ descricao: string; total: number }>(
    "SELECT descricao, SUM(valor) AS total FROM gasto GROUP BY descricao ORDER BY total DESC",
  );
  for (const { descricao, total } of grupos) {
    console.log(`${descricao}: R$ ${total.toFixed(2)}`);
  }
}

console.log("Abrindo o banco…");
principal();
