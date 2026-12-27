// Aula 15 · Métodos find, findIndex e includes
// Programa: o balcão da biblioteca

const livros = [
  "Dom Casmurro", "Iracema",
  "O Cortiço", "Vidas Secas",
];
const paginas = [256, 180, 312, 176];

// includes: o elemento está na lista?
console.log("Tem Iracema?",
  livros.includes("Iracema"));
console.log("Tem Macunaíma?",
  livros.includes("Macunaíma"));

// find: o PRIMEIRO que passa no teste
const longo =
  paginas.find((p) => p > 200);
console.log("Primeiro longo:", longo);
const enorme =
  paginas.find((p) => p > 500);
console.log("Mais de 500:", enorme);

// findIndex: a POSIÇÃO do primeiro
const i =
  paginas.findIndex((p) => p < 200);
console.log("Curto:", livros[i]);
const nada =
  paginas.findIndex((p) => p > 999);
console.log("Não achou:", nada);

// indexOf: a posição de um valor exato
const pos = livros.indexOf("O Cortiço");
console.log("O Cortiço:", paginas[pos],
  "páginas");
