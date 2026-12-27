// Aula 02 · Tipos de dados e conversão de tipos
// Programa: a ficha de inscrição numa corrida

// os tipos primitivos
const nome = "Joana";      // string
const idade = 16;          // number
const altura = 1.62;       // number
const federada = false;    // boolean
let equipe;                // undefined
const patrocinio = null;   // null

console.log(nome, "é", typeof nome);
console.log(idade, "é", typeof idade);
console.log(altura, "é",
  typeof altura);
console.log(federada, "é",
  typeof federada);
console.log(equipe, "é",
  typeof equipe);
console.log(patrocinio, "é",
  typeof patrocinio);

// o que vem de um formulário
// chega como texto
const tempoTexto = "42";
console.log("Soma sem converter:",
  tempoTexto + 8);

// conversão explícita: você pede
const tempo = Number(tempoTexto);
console.log("Soma convertida:",
  tempo + 8);
console.log("parseInt:",
  parseInt("42 min"));
console.log("parseFloat:",
  parseFloat("1.62 m"));
console.log("Texto de novo:",
  String(tempo) + "!");
console.log("Não é número:",
  Number("abc"));

// implícita: o JavaScript decide
console.log("'5' * 2 =", "5" * 2);
console.log("'5' + 2 =", "5" + 2);

// Boolean: o que conta como falso
console.log("0 vira", Boolean(0));
console.log("'' vira", Boolean(""));
console.log("'oi' vira", Boolean("oi"));
