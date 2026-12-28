// Aula 17 · Automação
// 1. o gancho: quando o agente para,
//    o plugin pede os testes (com
//    limite, para não virar um laço)
// 2. o CI: os passos rodam a cada
//    push; o primeiro ✘ para tudo

// por que a sessão parou, a cada vez
const paradas = [
  "tarefa", // terminou o seu pedido
  "resposta", // ao pedido do plugin
  "tarefa",
  "resposta",
  "tarefa",
];

const LIMITE = 2; // pedidos por sessão
let pedidos = 0;
let pendente = false;
for (const motivo of paradas) {
  if (pendente) {
    // foi a resposta ao nosso pedido
    pendente = false;
    console.log(`${motivo}: não pede`);
    continue;
  }
  if (pedidos === LIMITE) {
    console.log(`${motivo}: limite`);
    continue;
  }
  pedidos++;
  pendente = true;
  console.log(`${motivo}: pede testes`);
}

// o CI: cada passo é um comando
const passos = [
  { nome: "instalar", ok: true },
  { nome: "tipos", ok: true },
  { nome: "testes", ok: false },
  { nome: "publicar", ok: true },
];
for (const p of passos) {
  const s = p.ok ? "✔" : "✘";
  console.log(`CI ${s} ${p.nome}`);
  if (!p.ok) {
    console.log("CI parou: sem merge");
    break;
  }
}
