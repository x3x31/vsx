// Aula 27 · Propagação de eventos
// Programa: mostra o caminho do clique

const pega = (id) =>
  document.getElementById(id);
const log = pega("log");

function anotar(texto) {
  const li =
    document.createElement("li");
  li.textContent = texto;
  log.append(li);
}

// bolha: do alvo para fora (o padrão)
pega("curtir").addEventListener(
  "click", () => anotar("botão"));
pega("card").addEventListener(
  "click", () => anotar("card"));
pega("secao").addEventListener(
  "click", (e) => {
    const alvo = e.target.id;
    anotar(`seção (alvo: ${alvo})`);
  });

// captura: de fora para dentro, antes
pega("secao").addEventListener(
  "click", () => anotar("seção: ida"),
  true);

// stopPropagation: a bolha para aqui
pega("so").addEventListener(
  "click", (e) => {
    e.stopPropagation();
    anotar("só eu: a bolha parou");
  });
