// Aula 39 · Métodos HTTP
// Programa: as tarefas de uma API
// (precisa de internet; a API de testes
// responde, mas não grava nada)

const SERVIDOR =
  "https://jsonplaceholder.typicode.com";
const API = SERVIDOR + "/todos";
const CABECALHOS = {
  "Content-Type": "application/json",
};

// GET: ler
async function ler(id) {
  const r = await fetch(API + "/" + id);
  const t = await r.json();
  console.log("GET", r.status, t.title);
}

// POST: criar
async function criar(titulo) {
  const corpo = { title: titulo };
  const r = await fetch(API, {
    method: "POST",
    headers: CABECALHOS,
    body: JSON.stringify(corpo),
  });
  const t = await r.json();
  console.log("POST", r.status);
  console.log("Novo id:", t.id);
}

// PUT: trocar tudo
async function trocar(id, tarefa) {
  const r = await fetch(API + "/" + id, {
    method: "PUT",
    headers: CABECALHOS,
    body: JSON.stringify(tarefa),
  });
  const t = await r.json();
  console.log("PUT", r.status, t.title);
}

// PATCH: mudar só uma parte
async function ajustar(id, parte) {
  const r = await fetch(API + "/" + id, {
    method: "PATCH",
    headers: CABECALHOS,
    body: JSON.stringify(parte),
  });
  const t = await r.json();
  console.log("PATCH", r.status);
  console.log("Feita:", t.completed);
}

// DELETE: apagar
async function apagar(id) {
  const r = await fetch(API + "/" + id, {
    method: "DELETE",
  });
  console.log("DELETE", r.status);
}

async function principal() {
  await ler(1);
  await criar("Estudar HTTP");
  await trocar(1, {
    title: "Revisar fetch",
    completed: false,
  });
  await ajustar(1, { completed: true });
  await apagar(1);
}

principal();
