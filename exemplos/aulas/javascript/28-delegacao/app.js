// Aula 28 · Delegação de eventos
// Programa: a lista da feira

const lista =
  document.querySelector("#lista");
const form =
  document.querySelector("#form");
const campo =
  document.querySelector("#item");

// UM ouvinte no pai cuida de todos
lista.addEventListener("click", (e) => {
  const alvo = e.target;
  // clicou no x: remove o item
  if (alvo.matches("button")) {
    alvo.closest("li").remove();
    return;
  }
  // clicou no item: risca
  const li = alvo.closest("li");
  if (li) li.classList.toggle("pego");
});

// itens novos já funcionam: o ouvinte
// está no pai, não em cada item
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const li =
    document.createElement("li");
  li.textContent = campo.value + " ";
  const x =
    document.createElement("button");
  x.textContent = "x";
  li.append(x);
  lista.append(li);
  form.reset();
});
