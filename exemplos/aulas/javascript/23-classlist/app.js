// Aula 23 · Manipulação de classes
// Programa: o quadro de presença

const ana =
  document.querySelector("#ana");
const bia =
  document.querySelector("#bia");
const caio =
  document.querySelector("#caio");
const aviso =
  document.querySelector("#aviso");

// acrescentar uma classe
ana.classList.add("veio");

// trocar uma classe por outra
bia.classList.replace("falta", "veio");

// liga se não tem, desliga se tem
caio.classList.toggle("falta");

// perguntar se tem a classe
const n = document
  .querySelectorAll(".veio").length;
if (caio.classList.contains("falta")) {
  aviso.textContent =
    `Fechada: ${n} presentes, 1 falta`;
  aviso.classList.add("fechada");
}
