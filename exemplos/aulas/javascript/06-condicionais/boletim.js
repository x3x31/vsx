// Aula 06 · Estruturas condicionais
// Programa: a situação no boletim e
// a merenda do dia

const nota =
  Number(prompt("Nota (0 a 10)?"));
const faltas =
  Number(prompt("Quantas faltas?"));

// if sozinho: o bloco só roda
// quando a condição é true
if (faltas > 10) {
  console.warn("Atenção às faltas!");
}

// if, else if e else: a primeira
// condição true decide
let situacao;
if (faltas > 15) {
  situacao = "reprovado por falta";
} else if (nota >= 6) {
  situacao = "aprovado";
} else if (nota >= 4) {
  situacao = "recuperação";
} else {
  situacao = "reprovado";
}
console.log(`Situação: ${situacao}`);

// && : as duas condições
if (nota >= 9 && faltas === 0) {
  console.log("Nota alta e zero faltas!");
}

// switch: um valor, vários casos
const dia =
  Number(prompt("Dia (1 a 5)?"));
let prato;
switch (dia) {
  case 1:
    prato = "arroz e feijão";
    break;
  case 2:
    prato = "macarrão";
    break;
  case 3:
  case 4:
    prato = "frango com legumes";
    break;
  case 5:
    prato = "sopa";
    break;
  default:
    prato = "não tem aula";
}
console.log(`Merenda: ${prato}`);
