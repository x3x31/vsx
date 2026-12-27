// Aula 40 · APIs REST e JSON
// Programa: os feriados de 2026
// (precisa de internet)

const API = "https://brasilapi.com.br";
const resumo =
  document.querySelector("#resumo");
const destaque =
  document.querySelector("#destaque");
const lista =
  document.querySelector("#lista");

// "2026-02-16" vira "16/02"
function dataBR(iso) {
  const [, mes, dia] = iso.split("-");
  return `${dia}/${mes}`;
}

// "segunda-feira" vira "seg"
const curto = (f) =>
  f.weekday.slice(0, 3);

// na segunda ou na sexta: emenda
function emenda(f) {
  const dia = curto(f);
  return dia === "seg" || dia === "sex";
}

// um feriado vira um item da lista
function item(f) {
  const li =
    document.createElement("li");
  const data = dataBR(f.date);
  const dia = curto(f);
  li.textContent =
    `${data} ${dia} · ${f.name}`;
  const longo = emenda(f);
  li.classList.toggle("longo", longo);
  const dom = dia === "dom";
  li.classList.toggle("domingo", dom);
  return li;
}

function mostrar(feriados) {
  const longos = feriados.filter(emenda);
  const domingos = feriados.filter(
    (f) => curto(f) === "dom",
  );
  resumo.textContent = [
    `${feriados.length} feriados`,
    `${longos.length} emendam`,
    `${domingos.length} no domingo`,
  ].join(" · ");

  const p = feriados.find(emenda);
  destaque.textContent =
    "Primeiro feriadão: " + p.name;

  lista.append(...feriados.map(item));
}

async function carregar(ano) {
  const rota = "/api/feriados/v1/" + ano;
  const r = await fetch(API + rota);
  const feriados = await r.json();
  mostrar(feriados);
}

carregar(2026);
