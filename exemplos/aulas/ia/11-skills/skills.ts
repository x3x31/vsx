// Aula 11 · Skills sob demanda
// o agente vê só o id e a descrição;
// o corpo só entra quando é preciso

type Skill = {
  id: string;
  descricao: string;
  corpo: string;
};

const skills: Skill[] = [
  {
    id: "testes",
    descricao: "Escreve os testes",
    corpo: "Leia o padrão. Crie um " +
      "arquivo por módulo. Um teste " +
      "por regra. Rode npm test.",
  },
  {
    id: "commit",
    descricao: "Escreve o commit",
    corpo: "Leia o git diff. Resuma " +
      "em uma linha, no presente.",
  },
];

// aqui, cada palavra conta um token
function tokens(texto: string) {
  return texto.split(" ").length;
}

// a lista vai em todo pedido
let lista = 0;
for (const s of skills) {
  const t = s.id + " " + s.descricao;
  lista += tokens(t);
}
console.log(`Lista: ${lista} tokens`);

// sem skills: todo corpo, sempre
// (no AGENTS.md, por exemplo)
let tudo = 0;
for (const s of skills) {
  tudo += tokens(s.corpo);
}
console.log(
  `Sem skills: ${tudo} tokens`);

// escolhe pela descrição
function escolher(pedido: string) {
  const palavras = pedido
    .split(" ")
    .filter((p) => p.length > 3);
  return skills.find((s) =>
    palavras.some((p) =>
      s.descricao.includes(p)));
}

const pedidos = [
  "crie os testes da média",
  "faça o commit das mudanças",
  "mude a cor do menu",
];
for (const pedido of pedidos) {
  const s = escolher(pedido);
  if (s === undefined) {
    console.log("Nenhuma skill");
    continue;
  }
  const t = tokens(s.corpo);
  console.log(`${s.id}: +${t} tokens`);
}
