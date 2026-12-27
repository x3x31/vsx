// Aula 42 · Back-end e tokens
// Programa: o portal do aluno
// (o servidor é o de mentira)

const API = "https://api.escola.test";
const TIPO_JSON = {
  "Content-Type": "application/json",
};
const el = (id) =>
  document.getElementById(id);
const form = el("form");
const campoUsuario = el("usuario");
const campoSenha = el("senha");
const aviso = el("aviso");
const painel = el("painel");
const ola = el("ola");
const listaNotas = el("lista-notas");
const conversa = el("conversa");

function item(texto) {
  const li =
    document.createElement("li");
  li.textContent = texto;
  return li;
}

// todo pedido passa aqui e é anotado
async function pedir(rota, op = {}) {
  const r = await fetch(API + rota, op);
  const metodo = op.method ?? "GET";
  const txt = `${metodo} ${rota}`;
  const linha = `${txt} → ${r.status}`;
  conversa.append(item(linha));
  return r;
}

// 1. login: a senha vai, o token vem
async function entrar(usuario, senha) {
  const corpo = { usuario, senha };
  const r = await pedir("/login", {
    method: "POST",
    headers: TIPO_JSON,
    body: JSON.stringify(corpo),
  });
  const dados = await r.json();
  if (!r.ok) {
    throw new Error(dados.erro);
  }
  const { token, nome } = dados;
  localStorage.setItem("token", token);
  localStorage.setItem("nome", nome);
}

// 2. com o token, o que é protegido
async function buscarNotas() {
  const token =
    localStorage.getItem("token");
  const r = await pedir("/notas", {
    headers: {
      Authorization: "Bearer " + token,
    },
  });
  if (r.status === 401) {
    sairDaConta();
    throw new Error("entre de novo");
  }
  return r.json();
}

async function mostrarPainel() {
  const lista = await buscarNotas();
  const nome =
    localStorage.getItem("nome");
  ola.textContent = `Olá, ${nome}!`;
  const pares = Object.entries(lista);
  const itens = pares.map(
    ([materia, nota]) =>
      item(`${materia}: ${nota}`),
  );
  listaNotas.replaceChildren(...itens);
  aviso.textContent = "";
  form.hidden = true;
  painel.hidden = false;
}

// 3. sair: apaga o token
function sairDaConta() {
  localStorage.removeItem("token");
  localStorage.removeItem("nome");
  form.hidden = false;
  painel.hidden = true;
}

async function enviar(e) {
  e.preventDefault();
  aviso.textContent = "";
  try {
    const u = campoUsuario.value;
    await entrar(u, campoSenha.value);
    await mostrarPainel();
  } catch (erro) {
    aviso.textContent = erro.message;
  }
}

form.addEventListener("submit", enviar);
el("sair").addEventListener(
  "click",
  sairDaConta,
);

// já entrou antes? usa o token guardado
if (localStorage.getItem("token")) {
  mostrarPainel().catch(() => {});
}
