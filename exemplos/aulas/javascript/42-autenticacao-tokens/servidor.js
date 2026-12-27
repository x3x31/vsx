// Aula 42 · o back-end de mentira
// Finge ser o servidor api.escola.test
// e responde aos fetch para ele. Num
// projeto de verdade, o back-end fica
// em outro computador, com um banco.

const CONTAS = {
  ana: { senha: "1234", nome: "Ana" },
};
const NOTAS = {
  ana: { Matemática: 8, Física: 9.5 },
};
const UMA_HORA = 60 * 60 * 1000;
const ERRO = "usuário ou senha errados";

function responder(status, dados) {
  const corpo = JSON.stringify(dados);
  return new Response(corpo, {
    status,
  });
}

// token: dados em Base64 + assinatura
function criarToken(usuario) {
  const exp = Date.now() + UMA_HORA;
  const dados = { usuario, exp };
  const json = JSON.stringify(dados);
  return btoa(json) + ".assinatura";
}

// os dados do token, ou null
function lerToken(auth = "") {
  const token = auth.slice(7);
  try {
    const parte = token.split(".")[0];
    const json = atob(parte);
    const dados = JSON.parse(json);
    const vale = dados.exp > Date.now();
    return vale ? dados : null;
  } catch {
    return null;
  }
}

function login(corpo) {
  const pedido = JSON.parse(corpo);
  const conta = CONTAS[pedido.usuario];
  if (conta?.senha !== pedido.senha) {
    const falha = { erro: ERRO };
    return responder(401, falha);
  }
  return responder(200, {
    token: criarToken(pedido.usuario),
    nome: conta.nome,
  });
}

function notas(auth) {
  const dados = lerToken(auth);
  if (!dados) {
    const erro = "faça o login";
    return responder(401, { erro });
  }
  const lista = NOTAS[dados.usuario];
  return responder(200, lista);
}

function esperar(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function backend(url, op = {}) {
  await esperar(200);
  const rota = new URL(url).pathname;
  const auth = op.headers?.Authorization;
  if (rota === "/login") {
    return login(op.body);
  }
  if (rota === "/notas") {
    return notas(auth);
  }
  return responder(404, {});
}

// os fetch para api.escola.test vêm
// para cá; os outros vão para a rede
const ESCOLA = "https://api.escola.test";
const fetchReal = window.fetch;
window.fetch = (url, op) =>
  String(url).startsWith(ESCOLA)
    ? backend(url, op)
    : fetchReal(url, op);
