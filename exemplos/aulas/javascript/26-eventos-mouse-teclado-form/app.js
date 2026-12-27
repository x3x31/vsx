// Aula 26 · Mouse, teclado e formulários
// Programa: inscrição na oficina

const form =
  document.querySelector("#form");
const nome =
  document.querySelector("#nome");
const cont =
  document.querySelector("#contador");
const lista =
  document.querySelector("#lista");
const dica =
  document.querySelector("#dica");

// input: roda a cada letra digitada
nome.addEventListener("input", () => {
  const n = nome.value.length;
  cont.textContent = `${n}/20 letras`;
  cont.classList.toggle("erro", n > 20);
});

// submit: o formulário foi enviado
form.addEventListener("submit", (e) => {
  e.preventDefault();  // não recarrega
  if (nome.value.trim() === "") return;
  const li =
    document.createElement("li");
  li.textContent = nome.value;
  lista.append(li);
  form.reset();   // limpa os campos
});

// keydown: qual tecla foi apertada
function esc(e) {
  if (e.key === "Escape") {
    nome.value = "";
  }
}
nome.addEventListener("keydown", esc);

// mouse: entrou e saiu de cima
function entrou() {
  dica.textContent = "Até sexta!";
}
function saiu() {
  dica.textContent = "Passe o mouse";
}
dica.addEventListener(
  "mouseenter", entrou);
dica.addEventListener(
  "mouseleave", saiu);
