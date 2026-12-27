// Aula 21 · Introdução ao DOM
// Programa: lê o mural da turma

// um elemento pelo id
const titulo =
  document.getElementById("titulo");

// o primeiro que combina com o seletor
const item =
  document.querySelector(".aviso");

// todos os que combinam: uma lista
const avisos =
  document.querySelectorAll(".aviso");

// ler o texto dos elementos
const nome = titulo.textContent;
const primeiro = item.textContent;
const n = avisos.length;

// escrever no parágrafo do resumo
const resumo =
  document.querySelector("#resumo");
const fim = `1º: ${primeiro}`;
resumo.textContent =
  `${nome}: ${n} avisos · ${fim}`;
