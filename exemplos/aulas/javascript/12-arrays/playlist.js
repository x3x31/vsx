// Aula 12 · Arrays e manipulação de elementos
// Programa: a playlist da festa da turma

// array: valores entre [ ],
// separados por vírgula
const faixas = [
  "Forró do Sertão",
  "Samba da Escola",
  "Rock do Recreio",
  "Funk da Formatura",
];
const tempos = [180, 210, 195, 240];

// índice: a posição começa em 0
console.log("Primeira:", faixas[0]);
console.log("Terceira:", faixas[2]);

// length: quantos elementos há
console.log("Total:", faixas.length);
const ultima =
  faixas[faixas.length - 1];
console.log("Última:", ultima);

// trocar um elemento pelo índice
faixas[1] = "Pagode do Pátio";

// for: percorre pelos índices
let soma = 0;
for (let i = 0; i < faixas.length; i++) {
  console.log(`${i + 1}. ${faixas[i]}`);
  soma += tempos[i];
}
console.log(`Duração: ${soma / 60} min`);

// for...of: pega cada valor direto
let longas = 0;
for (const t of tempos) {
  if (t > 200) {
    longas++;
  }
}
console.log("Mais de 200 s:", longas);
// join junta tudo num texto
const duas = [faixas[0], faixas[2]];
console.log(duas.join(" + "));
