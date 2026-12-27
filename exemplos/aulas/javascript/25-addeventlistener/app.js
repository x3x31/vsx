// Aula 25 · Eventos com addEventListener
// Programa: conta os copos de água

const total =
  document.querySelector("#total");
const mais =
  document.querySelector("#mais");
const menos =
  document.querySelector("#menos");
const tema =
  document.querySelector("#tema");
let copos = 0;

// atualiza a tela com o valor atual
function mostrar() {
  total.textContent = `${copos} copos`;
  const bateu = copos >= 3;
  total.classList.toggle("meta", bateu);
}

// quando clicar, chama a função
mais.addEventListener("click", () => {
  copos++;
  mostrar();
});

menos.addEventListener("click", () => {
  if (copos > 0) copos--;
  mostrar();
});

tema.addEventListener("click", () => {
  const corpo = document.body;
  corpo.classList.toggle("escuro");
});
