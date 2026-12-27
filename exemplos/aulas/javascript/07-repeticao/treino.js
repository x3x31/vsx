// Aula 07 · Estruturas de repetição
// Programa: o treino de corrida

// for: quando se sabe quantas voltas
const voltas = 5;
let total = 0;
for (let v = 1; v <= voltas; v++) {
  const tempo = 60 + v * 2;
  total += tempo;
  console.log(`Volta ${v}: ${tempo} s`);
}
console.log(`Média: ${total / voltas} s`);

// while: repete enquanto a
// condição for true
let agua = 500;   // mililitros
let goles = 0;
while (agua > 0) {
  agua -= 150;
  goles++;
}
console.log(`Goles: ${goles}`);

// do...while: roda pelo menos uma
// vez e só depois confere
let senha;
do {
  senha = prompt("Senha do armário?");
} while (senha !== "1234");
console.log("Armário aberto!");

// continue pula a volta;
// break encerra o laço
for (let n = 1; n <= 10; n++) {
  if (n % 2 === 0) {
    continue;   // pula os pares
  }
  if (n > 7) {
    break;      // para ao chegar no 9
  }
  console.log(`Ímpar: ${n}`);
}
