// Aula 14 · forEach, map, filter e reduce
// Programa: as notas da turma

const notas = [7.5, 4, 9, 6, 3.5, 8];

// forEach: faz algo com cada um
notas.forEach((n, i) => {
  console.log(`Aluno ${i + 1}: ${n}`);
});

// map: um array NOVO, transformado
const bonus =
  notas.map((n) => n + 1);
console.log("Bônus:", bonus.join(" "));

// filter: só os que passam no teste
const aprovados =
  notas.filter((n) => n >= 6);
console.log("Aprovados:",
  aprovados.join(" "));

// reduce: junta tudo num valor só
const soma =
  notas.reduce((acc, n) => acc + n, 0);
const media = soma / notas.length;
console.log("Média:", media.toFixed(2));

// encadear: um método depois do outro
const faltam = notas
  .filter((n) => n < 6)
  .map((n) => 6 - n)
  .reduce((acc, f) => acc + f, 0);
console.log("Faltam:", faltam);
