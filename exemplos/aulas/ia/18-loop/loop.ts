// Aula 18 · Loop engineering
// a cada volta, um agente novo (sem
// memória) faz UMA tarefa; os testes
// conferem; o progresso.md lembra

type Tarefa = {
  nome: string;
  feita: boolean;
  dica: string; // o que precisa saber
};

const tarefas: Tarefa[] = [
  { nome: "T1 média", feita: false,
    dica: "" },
  { nome: "T2 situação", feita: false,
    dica: "nota 6 é aprovado" },
  { nome: "T3 relatório", feita: false,
    dica: "" },
];

// a memória entre as voltas
const progresso: string[] = [];

// o agente: só acerta se a dica da
// tarefa estiver no progresso
function agente(t: Tarefa) {
  if (t.dica === "") return true;
  return progresso.includes(t.dica);
}

const LIMITE = 6; // voltas, no máximo
let volta = 0;
while (volta < LIMITE) {
  const t = tarefas.find(
    (x) => !x.feita);
  if (t === undefined) break; // acabou
  const n = t.nome;
  volta++;
  // a verificação de fora: os testes
  const passou = agente(t);
  if (passou) {
    t.feita = true;
    console.log(`${volta}: ${n} ✔`);
  } else {
    // o que aprendeu fica anotado
    progresso.push(t.dica);
    console.log(`${volta}: ${n} ✘`);
  }
}
const falta = tarefas.filter(
  (x) => !x.feita).length;
console.log(falta === 0
  ? `Pronto em ${volta} voltas`
  : `Limite: faltam ${falta}`);
