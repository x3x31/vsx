// Aula 03 · Operadores aritméticos, relacionais,
// lógicos e de atribuição
// Programa: o placar de um jogo de basquete

// ARITMÉTICOS: fazem contas
const a = 17;
const b = 5;
console.log("Soma:", a + b);
console.log("Subtração:", a - b);
console.log("Multiplicação:", a * b);
console.log("Divisão:", a / b);
console.log("Módulo (resto):", a % b);
console.log("Potência:", 2 ** 3);

// RELACIONAIS: respondem true ou false
console.log("17 > 5:", a > b);
console.log("17 <= 5:", a <= b);
console.log("5 === '5':", 5 === "5");
console.log("5 == '5':", 5 == "5");
console.log("5 !== 8:", 5 !== 8);

// LÓGICOS: juntam respostas
const temBola = true;
const noTempo = false;
console.log("E:", temBola && noTempo);
console.log("OU:", temBola || noTempo);
console.log("NÃO:", !noTempo);

// ATRIBUIÇÃO: conta com a
// própria variável
let pontos = 0;
pontos += 3;    // cesta de três
pontos += 2;    // cesta de dois
pontos++;       // lance livre
console.log("Placar:", pontos);
pontos -= 2;    // a arbitragem anulou
pontos *= 2;    // rodada dobrada
console.log("Depois:", pontos);
pontos **= 2;   // ao quadrado
pontos %= 7;    // fica o resto por 7
console.log("No fim:", pontos);
pontos--;
console.log("Menos um:", pontos);
