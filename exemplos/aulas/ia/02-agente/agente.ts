// Aula 02 · O ciclo de um agente
// (aqui, o "modelo" é uma função)
type Acao = {
  usar: string;
  arg?: string;
};

// o projeto: uma linha com um erro
let codigo = "soma / 2";

// execução: roda a ferramenta pedida
function executar(acao: Acao): string {
  switch (acao.usar) {
    case "ler":
      return codigo;
    case "editar":
      codigo = acao.arg ?? codigo;
      return "editado";
    case "testar":
      return codigo === "soma / 3"
        ? "passou"
        : "falhou";
  }
  return "ferramenta desconhecida";
}

// planejamento: o "modelo" escolhe a
// próxima ação pelo que já aconteceu
function modelo(
  contexto: string[],
): Acao | null {
  const n = contexto.length;
  const ultimo = contexto[n - 1];
  if (n === 0) {
    return { usar: "testar" };
  }
  if (ultimo === "testar: falhou") {
    return { usar: "ler" };
  }
  if (ultimo.startsWith("ler")) {
    const arg = "soma / 3";
    return { usar: "editar", arg };
  }
  if (ultimo === "editar: editado") {
    return { usar: "testar" };
  }
  return null; // os testes passaram
}

// o ciclo: planejar, executar, perceber
const LIMITE = 5; // nunca para sempre
const contexto: string[] = [];
for (let i = 1; i <= LIMITE; i++) {
  const acao = modelo(contexto);
  if (acao === null) {
    console.log("Objetivo cumprido");
    break;
  }
  const obs = executar(acao);
  const linha = `${acao.usar}: ${obs}`;
  contexto.push(linha);
  console.log(`${i}. ${linha}`);
}
