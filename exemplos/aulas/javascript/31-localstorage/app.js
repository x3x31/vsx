// Aula 31 · LocalStorage
// Programa: tarefas que continuam lá
// mesmo depois de fechar a página

const CHAVE = "tarefas";
const pega = (id) =>
  document.getElementById(id);

// lê o que está guardado ([] na 1ª vez)
function carregar() {
  const texto =
    localStorage.getItem(CHAVE);
  return texto ? JSON.parse(texto) : [];
}

// guarda o array, em forma de texto
function salvar(tarefas) {
  const texto = JSON.stringify(tarefas);
  localStorage.setItem(CHAVE, texto);
}

function mostrar() {
  const tarefas = carregar();
  pega("lista").textContent = "";
  tarefas.forEach((t) => {
    const li =
      document.createElement("li");
    li.textContent = t;
    pega("lista").append(li);
  });
  pega("info").textContent =
    `${tarefas.length} guardadas`;
}

pega("form").addEventListener(
  "submit", (e) => {
    e.preventDefault();
    const tarefas = carregar();
    tarefas.push(pega("campo").value);
    salvar(tarefas);
    e.target.reset();
    mostrar();
  });

pega("limpar").addEventListener(
  "click", () => {
    localStorage.removeItem(CHAVE);
    mostrar();
  });

// ao abrir: mostra o que já estava
mostrar();
