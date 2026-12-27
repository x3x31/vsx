// Aula 41 · Erros de requisições
// Programa: a busca de CEP sem susto
// (precisa de internet)

const API = "https://viacep.com.br/ws/";
const AVISO = ": o CEP tem 8 números";
const form =
  document.querySelector("#form");
const campo =
  document.querySelector("#cep");
const historico =
  document.querySelector("#historico");

// um erro nosso, com o status (Aula 34)
class ErroHttp extends Error {
  constructor(status) {
    super("o servidor deu " + status);
    this.status = status;
  }
}

async function buscarCep(cep) {
  // 5 s sem resposta: desiste
  const signal =
    AbortSignal.timeout(5000);
  const url = API + cep + "/json/";
  const r = await fetch(url, { signal });

  // 1. o status: 4xx e 5xx não rejeitam
  if (!r.ok) {
    throw new ErroHttp(r.status);
  }
  // 2. o corpo: o erro pode vir aqui
  const dados = await r.json();
  if (dados.erro) {
    throw new Error("não encontrado");
  }
  return dados;
}

// uma frase para cada tipo de erro
function mensagem(erro) {
  if (erro.name === "TimeoutError") {
    return "o servidor demorou demais";
  }
  if (erro instanceof TypeError) {
    return "sem internet?";
  }
  return erro.message;
}

async function buscar(e) {
  e.preventDefault();
  const cep = campo.value.trim();
  campo.value = "";
  const li =
    document.createElement("li");
  li.textContent = cep + ": buscando";
  li.className = "carregando";
  historico.append(li);

  // 0. antes de pedir: tem 8 números?
  if (!/^\d{8}$/.test(cep)) {
    li.textContent = cep + AVISO;
    li.className = "erro";
    return;
  }
  try {
    const d = await buscarCep(cep);
    const uf = d.localidade + "/" + d.uf;
    li.textContent =
      `${cep}: ${d.logradouro}, ${uf}`;
    li.classList.add("ok");
  } catch (erro) {
    const msg = mensagem(erro);
    li.textContent = cep + ": " + msg;
    li.classList.add("erro");
  } finally {
    li.classList.remove("carregando");
  }
}

form.addEventListener("submit", buscar);
