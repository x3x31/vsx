// Aula 22 · Conteúdo, atributos e estilos
// Programa: monta o cartaz da feira

// conteúdo: só texto
const titulo =
  document.querySelector("#titulo");
titulo.textContent =
  "Feira de Ciências";

// conteúdo com tags: innerHTML
const lista =
  document.querySelector("#lista");
lista.innerHTML =
  "<b>Robótica</b> · <i>Química</i>";

// atributos: trocar e ler
const link =
  document.querySelector("#link");
link.setAttribute("href", "feira.html");
const href = link.getAttribute("href");
link.textContent = `Inscrição: ${href}`;

// o valor de um campo
const nome =
  document.querySelector("#nome");
nome.value = "Rafa";
const quem = nome.value;

// estilos: a propriedade style
titulo.style.color = "white";
titulo.style.backgroundColor =
  "#2e3477";
titulo.style.padding = "8px";

const data =
  document.querySelector("#data");
data.textContent = `Dia 15 · ${quem}`;
