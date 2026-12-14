// Lista de tarefas guardada no SQLite, em banco/tarefas.db.
// Feche e execute de novo: as tarefas continuam lá.
const lista = document.getElementById("tarefas");
const total = document.getElementById("total");
let banco;

async function iniciar() {
  banco = await abrirBanco("banco/tarefas.db");
  banco.run(`
    CREATE TABLE IF NOT EXISTS tarefa (
      id INTEGER PRIMARY KEY,
      texto TEXT NOT NULL,
      feita INTEGER NOT NULL DEFAULT 0
    )
  `);
  mostrar();
}

function mostrar() {
  const tarefas = banco.consultar("SELECT id, texto, feita FROM tarefa ORDER BY feita, id");
  lista.replaceChildren();

  for (const tarefa of tarefas) {
    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = tarefa.feita === 1;
    caixa.addEventListener("change", () =>
      mudar("UPDATE tarefa SET feita = ? WHERE id = ?", [caixa.checked ? 1 : 0, tarefa.id]),
    );

    const rotulo = document.createElement("label");
    rotulo.append(caixa, tarefa.texto);

    const apagar = document.createElement("button");
    apagar.textContent = "Apagar";
    apagar.addEventListener("click", () => mudar("DELETE FROM tarefa WHERE id = ?", [tarefa.id]));

    const item = document.createElement("li");
    item.append(rotulo, apagar);
    lista.append(item);
  }

  const feitas = tarefas.filter((tarefa) => tarefa.feita).length;
  total.textContent = tarefas.length ? `${feitas} de ${tarefas.length} feitas` : "Nenhuma tarefa ainda.";
}

// Toda mudança passa por aqui. O ? evita que o texto digitado vire um comando SQL.
async function mudar(sql, valores) {
  banco.run(sql, valores);
  await banco.salvar();
  mostrar();
}

document.getElementById("nova").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const campo = document.getElementById("texto");
  if (!campo.value.trim()) return;
  mudar("INSERT INTO tarefa (texto) VALUES (?)", [campo.value.trim()]);
  campo.value = "";
});

iniciar().catch((erro) => {
  total.textContent = `Não foi possível abrir o banco: ${erro.message}`;
});
