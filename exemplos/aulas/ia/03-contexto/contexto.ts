// Aula 03 · O que cabe no contexto
// estimativa: 1 token ≈ 4 caracteres
function tokens(texto: string): number {
  return Math.ceil(texto.length / 4);
}

// sempre entram: as regras do AGENTS.md
const regras = [
  "Responda em português.",
  "Agenda escolar em TypeScript.",
  "Rode npm test antes de terminar.",
];

// da mais antiga à mais nova
const conversa = [
  "Crie o tipo Aluno.",
  "Agora a função media.",
  "O teste falhou.",
  "Crie a função frequencia.",
];

const JANELA = 36; // só para a aula
let usados = 0;
for (const regra of regras) {
  usados += tokens(regra);
}
console.log(`Regras: ${usados} tokens`);

// da mais nova para a mais antiga:
// quando a janela enche, o resto some
const novas = [...conversa].reverse();
let cheio = false;
for (const msg of novas) {
  const t = tokens(msg);
  if (cheio || usados + t > JANELA) {
    cheio = true;
    console.log(`Esquecida: ${msg}`);
  } else {
    usados += t;
    console.log(`Lembrada: ${msg}`);
  }
}
const total = `${usados} de ${JANELA}`;
console.log(`Total: ${total} tokens`);
