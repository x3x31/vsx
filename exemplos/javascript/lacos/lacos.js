// Todos os laços de repetição do JavaScript. Mude os valores e toque em Executar.
const frutas = ["maçã", "banana", "uva"];
const notas = { Ana: 9.5, Bruno: 7 };

console.log("1) for: de 1 a 5");
for (let i = 1; i <= 5; i++) {
  console.log(i);
}

console.log("2) for voltando, de 2 em 2");
let texto = "";
for (let i = 10; i >= 0; i -= 2) {
  texto += i + " ";
}
console.log(texto);

console.log("3) for...of: cada valor da lista");
for (const fruta of frutas) {
  console.log("-", fruta);
}

console.log("4) entries: a posição e o valor");
for (const [posicao, fruta] of frutas.entries()) {
  console.log(posicao, fruta);
}

console.log("5) for...in: cada nome de um objeto");
for (const nome in notas) {
  console.log(nome, "tirou", notas[nome]);
}

console.log("6) while: testa antes de repetir");
let contador = 3;
while (contador > 0) {
  console.log(contador);
  contador--;
}
console.log("Já!");

console.log("7) do...while: faz uma vez e depois testa");
let dado;
do {
  dado = Math.floor(Math.random() * 6) + 1;
  console.log("O dado deu", dado);
} while (dado !== 6);

console.log("8) break sai do laço; continue pula para a próxima volta");
for (let n = 1; n <= 100; n++) {
  if (n % 2 === 0) continue; // pula os pares
  if (n > 9) break; // para no 9
  console.log(n);
}

console.log("9) laço dentro de laço: a tabuada do 1 ao 3");
for (let a = 1; a <= 3; a++) {
  let linha = "";
  for (let b = 1; b <= 5; b++) {
    linha += String(a * b).padStart(4);
  }
  console.log(linha);
}

console.log("10) forEach, map, filter e reduce: laços prontos das listas");
const numeros = [1, 2, 3, 4, 5];
numeros.forEach((n) => console.log("número", n));
console.log("dobro:", numeros.map((n) => n * 2).join(", "));
console.log("pares:", numeros.filter((n) => n % 2 === 0).join(", "));
console.log("soma:", numeros.reduce((soma, n) => soma + n, 0));
