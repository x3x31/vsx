// Aula 17 · Object.keys, values e entries
// Programa: a votação do lanche da
// festa da turma

const votos = {
  pizza: 12,
  pastel: 7,
  coxinha: 9,
};

// as chaves, num array
const opcoes = Object.keys(votos);
const lista = opcoes.join(", ");
console.log("Opções:", lista);

// os valores, num array
const total = Object.values(votos)
  .reduce((t, v) => t + v, 0);
console.log("Total de votos:", total);

// os pares [chave, valor]
for (const [lanche, n] of
  Object.entries(votos)) {
  console.log(`${lanche}: ${n}`);
}

// ordenar os pares pelo valor
const ranking = Object.entries(votos)
  .sort((a, b) => b[1] - a[1]);
console.log("Venceu:", ranking[0][0]);

// de volta: pares viram objeto
const dobro = Object.fromEntries(
  Object.entries(votos)
    .map(([k, v]) => [k, v * 2])
);
console.log("Pizza em dobro:",
  dobro.pizza);
