// Todos os laços de repetição do TypeScript. Mude os valores e toque em Executar.
const frutas: string[] = ["maçã", "banana", "uva"];
const notas: Record<string, number> = { Ana: 9.5, Bruno: 7 };

console.log("1) for: de 1 a 5");
for (let i: number = 1; i <= 5; i++) {
  console.log(i);
}

console.log("2) for...of: cada valor da lista");
for (const fruta of frutas) {
  console.log("-", fruta);
}

console.log("3) entries: a posição e o valor");
for (const [posicao, fruta] of frutas.entries()) {
  console.log(posicao, fruta);
}

console.log("4) for...in: cada nome de um objeto");
for (const nome in notas) {
  console.log(nome, "tirou", notas[nome]);
}

console.log("5) while: testa antes de repetir");
let contador: number = 3;
while (contador > 0) {
  console.log(contador);
  contador--;
}

console.log("6) do...while: faz uma vez e depois testa");
let dado: number;
do {
  dado = Math.floor(Math.random() * 6) + 1;
  console.log("O dado deu", dado);
} while (dado !== 6);

console.log("7) break sai do laço; continue pula para a próxima volta");
for (let n = 1; n <= 100; n++) {
  if (n % 2 === 0) continue;
  if (n > 9) break;
  console.log(n);
}

console.log("8) laço dentro de laço: a tabuada do 1 ao 3");
for (let a = 1; a <= 3; a++) {
  let linha = "";
  for (let b = 1; b <= 5; b++) {
    linha += String(a * b).padStart(4);
  }
  console.log(linha);
}

console.log("9) map, filter e reduce: laços prontos das listas");
const numeros: number[] = [1, 2, 3, 4, 5];
console.log("dobro:", numeros.map((n) => n * 2).join(", "));
console.log("pares:", numeros.filter((n) => n % 2 === 0).join(", "));
console.log("soma:", numeros.reduce((soma, n) => soma + n, 0));
