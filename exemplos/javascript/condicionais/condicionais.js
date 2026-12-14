// Todas as formas de decidir em JavaScript. Mude os valores e toque em Executar.
const nota = 7.5;
const faltas = 4;
const dia = "sexta";

// 1) if: só faz algo se a condição for verdadeira
if (nota === 10) {
  console.log("Nota máxima!");
}

// 2) if / else: um caminho ou o outro
if (nota >= 6) {
  console.log("Aprovado");
} else {
  console.log("Não aprovado");
}

// 3) else if: vários caminhos, e só o primeiro verdadeiro acontece
if (nota < 0 || nota > 10) {
  console.log("Essa nota não existe");
} else if (nota >= 9) {
  console.log("Conceito A");
} else if (nota >= 7) {
  console.log("Conceito B");
} else {
  console.log("Conceito C");
}

// 4) if dentro de if
if (nota >= 6) {
  if (faltas <= 10) {
    console.log("Passou por nota e por frequência");
  } else {
    console.log("A nota é boa, mas há faltas demais");
  }
}

// 5) && (e), || (ou) e ! (não) juntam condições
const entregou = true;
if (nota >= 5 && nota < 6 && entregou) {
  console.log("O trabalho extra pode completar a nota");
}
if (!entregou || faltas > 10) {
  console.log("Fale com o professor");
}

// 6) operador ternário: um if numa linha só
const situacao = nota >= 6 ? "aprovado" : "em recuperação";
console.log("Situação:", situacao);

// 7) === compara valor e tipo; == converte antes de comparar
console.log('5 == "5":', 5 == "5");
console.log('5 === "5":', 5 === "5");

// 8) ?? usa o segundo valor quando o primeiro não existe
const apelido = null;
console.log("Olá,", apelido ?? "aluno");

// 9) ?. só continua se o objeto existir
const aluno = { nome: "Ana", endereco: null };
console.log("Cidade:", aluno.endereco?.cidade ?? "não informada");

// 10) switch: escolhe pelo valor
switch (dia) {
  case "segunda":
    console.log("Começo da semana");
    break; // sem o break, o programa continua no próximo case
  case "terça":
  case "quarta":
  case "quinta":
    console.log("Meio da semana");
    break;
  case "sexta":
    console.log("Último dia de aula");
    break;
  default:
    console.log("Não é dia de aula");
}
