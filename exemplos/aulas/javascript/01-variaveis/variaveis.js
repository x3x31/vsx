// Aula 01 · Declaração de variáveis: var, let e const
// Programa: a ficha de um time num campeonato

// const: o valor não troca depois
const TIME = "Tubarões do Sertão";
const PONTOS_VITORIA = 3;

// let: o valor pode trocar
let vitorias = 0;
let empates = 0;

console.log("Time:", TIME);
console.log("Vitórias:", vitorias);

// o time ganhou dois jogos
// e empatou um
vitorias = vitorias + 2;
empates = empates + 1;

let pontos =
  vitorias * PONTOS_VITORIA + empates;
console.log("Vitórias:", vitorias);
console.log("Empates:", empates);
console.log("Pontos:", pontos);

// let só existe no bloco { }
// onde nasceu
{
  let bonus = 5;
  pontos = pontos + bonus;
  console.log("Com o bônus:", pontos);
}
console.log("bonus fora:",
  typeof bonus);

// var é o jeito antigo:
// escapa do bloco
{
  var antigo = "escapei do bloco";
}
console.log("var:", antigo);

// trocar uma const dá erro; o try
// mostra o erro sem parar o programa
try {
  TIME = "Outro nome";
} catch (erro) {
  console.log("Erro ao trocar a const:");
  console.log(erro.message);
}
