// Aula 30 · JSON
// Programa: a mochila do jogo vira
// texto e volta a ser objeto

const mochila = {
  dono: "Rafa",
  moedas: 120,
  itens: ["espada", "mapa"],
};

// objeto → texto JSON
const texto = JSON.stringify(mochila);
console.log(typeof texto);
console.log(texto.length, "letras");

// texto JSON → objeto
const volta = JSON.parse(texto);
console.log(volta.itens[1]);
console.log(volta.moedas + 30);

// JSON arrumado, com 2 espaços
const bonito =
  JSON.stringify(volta, null, 2);
console.log(bonito);

// texto quebrado: o parse dá erro
try {
  JSON.parse("{ dono: 'Bia' }");
} catch (erro) {
  console.log("JSON inválido!");
}
