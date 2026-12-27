// Aula 11 · Escopo, hoisting e closures
// Programa: placares que lembram

// GLOBAL: vale no arquivo todo
const campeonato = "Interclasse";

function titulo() {
  // LOCAL: só existe na função
  const linha = "=====";
  console.log(linha, campeonato, linha);
}
titulo();
console.log(typeof linha);

// HOISTING: a function declarada
// pode ser chamada antes da linha
console.log(dobro(21));
function dobro(n) {
  return n * 2;
}

// let antes da linha dá erro
try {
  console.log(gols);
  let gols = 3;
} catch (erro) {
  console.log("Erro:", erro.name);
}

// CLOSURE: a função de dentro
// lembra as variáveis de fora
function criarPlacar(time) {
  let pontos = 0;
  return () => {
    pontos++;
    return `${time}: ${pontos}`;
  };
}

const azul = criarPlacar("Azul");
const verde = criarPlacar("Verde");
console.log(azul());
console.log(azul());
console.log(verde());
console.log(azul());
