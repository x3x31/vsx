// Aula 13 · Como o cliente usa o MCP
// o cliente (OpenCode) e o servidor
// trocam pedidos e respostas em JSON

type Pedido = {
  method: string;
  params?: any;
};

// o servidor "escola" (simulado)
function escola(p: Pedido): any {
  if (p.method === "tools/list") {
    return { tools: [
      { name: "provas" },
      { name: "faltas" },
    ] };
  }
  if (p.method === "tools/call") {
    const a = p.params.arguments;
    if (p.params.name === "faltas") {
      return {
        text: `${a.aluno}: 3 faltas`,
      };
    }
    return { text: "dia 5" };
  }
  return { erro: "método?" };
}

// 1. o cliente pergunta o que há
const lista = escola({
  method: "tools/list",
});
// e dá o nome com o do servidor
const nomes = lista.tools.map(
  (t: any) => `escola_${t.name}`,
);
for (const n of nomes) {
  console.log(`Ferramenta: ${n}`);
}

// 2. as permissões do projeto
function permite(acao: string) {
  if (acao === "escola_faltas") {
    return "ask"; // dado pessoal
  }
  return "allow";
}

// 3. o modelo pede duas chamadas
// (ask: o OpenCode pergunta antes)
const pedidos = [
  { nome: "provas", args: {} },
  { nome: "faltas",
    args: { aluno: "Ana" } },
];
for (const c of pedidos) {
  const acao = `escola_${c.nome}`;
  const efeito = permite(acao);
  if (efeito === "ask") {
    // aqui, você responde "sim"
    console.log(`${acao}: pergunta`);
  }
  const r = escola({
    method: "tools/call",
    params: {
      name: c.nome,
      arguments: c.args,
    },
  });
  console.log(`${acao} → ${r.text}`);
}
