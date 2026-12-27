// Aula 24 · Criar, inserir e remover
// Programa: monta a lista de materiais

const lista =
  document.querySelector("#lista");

// 1. criar  2. preencher  3. inserir
const li = document.createElement("li");
li.textContent = "Cola quente";
li.classList.add("novo");
lista.append(li);

// um elemento para cada item do array
const itens = ["Papelão", "Tesoura"];
itens.forEach((nome) => {
  const item =
    document.createElement("li");
  item.textContent = nome;
  lista.append(item);
});

// no começo da lista: prepend
const um = document.createElement("li");
um.textContent = "Óculos de proteção";
um.classList.add("urgente");
lista.prepend(um);

// remover um elemento
const velho =
  document.querySelector("#velho");
velho.remove();

const total = lista.children.length;
const p = document.createElement("p");
p.textContent = `Total: ${total} itens`;
lista.after(p);
