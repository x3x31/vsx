// Aula 04 · Operador ternário e template strings
// Programa: a venda de ingressos de um show

const artista = "Banda Maré Alta";
const preco = 80;
const idade = 15;
const estudante = true;

// template string: crases e
// ${ } no meio do texto
console.log(`Show: ${artista}`);
console.log(`Preço cheio: R$ ${preco}`);

// ternário: condição ? se sim : se não
const faixa =
  idade >= 18 ? "adulto" : "menor";
console.log(`Faixa: ${faixa}`);

const valor =
  estudante ? preco / 2 : preco;
console.log(`Você paga: R$ ${valor}`);

// dentro do ${ } cabe
// qualquer expressão
console.log(
  `Com a taxa: R$ ${valor + 5}`);
console.log(
  `Meia? ${estudante ? "sim" : "não"}`);

// template string com várias linhas
const portao =
  idade < 16 ? "B (com adulto)" : "A";
const ingresso = `
------ INGRESSO ------
${artista}
Valor: R$ ${valor.toFixed(2)}
Portão ${portao}
----------------------`;
console.log(ingresso);

// o jeito antigo, com +, para comparar
console.log("Show: " + artista +
  " R$ " + valor);
