// Aula 05 · Entrada e saída de dados
// Programa: o pedido na cantina da escola

// ENTRADA: prompt pergunta e devolve o
// que a pessoa digitou, sempre texto
const nome =
  prompt("Qual é o seu nome?");
const textoQtd =
  prompt("Quantos salgados?");
const textoPreco =
  prompt("Preço de cada (ex.: 4.50)?");

// PROCESSAMENTO: converta o texto
// em número para fazer a conta
const qtd = Number(textoQtd);
const preco = Number(textoPreco);
const total = qtd * preco;

// SAÍDA: console.log escreve no console
console.log(`Pedido de ${nome}`);
console.log(
  `${qtd} salgados de R$ ${preco}`);
console.log(
  `Total: R$ ${total.toFixed(2)}`);

// warn e error destacam a mensagem
console.warn(
  "Aviso: a cantina fecha às 10h");
console.error(
  "Sem troco para notas de 100");

// table mostra um valor com partes
console.table({ nome, qtd, total });

// confirm: OK é true; Cancelar, false
const levar =
  confirm("Quer levar para a sala?");
console.log(
  `Levar: ${levar ? "sim" : "não"}`);

// alert abre uma janela com a mensagem
alert(
  `Obrigado, ${nome}! Retire no balcão.`);
