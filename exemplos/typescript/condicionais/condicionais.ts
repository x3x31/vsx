// Todas as formas de decidir em TypeScript. Mude os valores e toque em Executar.
type Dia = "segunda" | "terça" | "quarta" | "quinta" | "sexta" | "sábado" | "domingo";

interface Aluno {
  nome: string;
  nota: number;
  faltas: number;
  apelido?: string; // o ? diz que pode não existir
}

const aluno: Aluno = { nome: "Ana", nota: 7.5, faltas: 4 };
const dia = "sexta" as Dia;

// 1) if: só faz algo se a condição for verdadeira
if (aluno.nota === 10) {
  console.log("Nota máxima!");
}

// 2) if / else: um caminho ou o outro
if (aluno.nota >= 6) {
  console.log("Aprovado");
} else {
  console.log("Não aprovado");
}

// 3) else if: vários caminhos, e só o primeiro verdadeiro acontece
function conceito(nota: number): string {
  if (nota < 0 || nota > 10) {
    return "nota inválida";
  } else if (nota >= 9) {
    return "A";
  } else if (nota >= 7) {
    return "B";
  }
  return "C";
}
console.log("Conceito:", conceito(aluno.nota));

// 4) if dentro de if, com && (e), || (ou) e ! (não)
const entregou: boolean = true;
if (aluno.nota >= 6) {
  if (aluno.faltas <= 10 && entregou) {
    console.log("Passou por nota e por frequência");
  }
}
if (!entregou || aluno.faltas > 10) {
  console.log("Fale com o professor");
}

// 5) ternário e ??: decisões numa linha só
console.log("Situação:", aluno.nota >= 6 ? "aprovado" : "em recuperação");
console.log("Olá,", aluno.apelido ?? aluno.nome);

// 6) typeof: decide pelo tipo do valor
function descrever(valor: string | number | null): string {
  if (valor === null) return "nada";
  if (typeof valor === "number") return `número ${valor.toFixed(1)}`;
  return `texto com ${valor.length} letras`;
}
console.log(descrever(3), "|", descrever("vsx"), "|", descrever(null));

// 7) switch: escolhe pelo valor
switch (dia) {
  case "segunda":
    console.log("Começo da semana");
    break;
  case "terça":
  case "quarta":
  case "quinta":
    console.log("Meio da semana");
    break;
  case "sexta":
    console.log("Último dia de aula");
    break;
  default:
    console.log("Fim de semana");
}
