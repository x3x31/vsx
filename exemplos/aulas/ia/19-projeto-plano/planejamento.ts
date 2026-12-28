// Aula 19 · Conferir o plano
// todo critério da spec tem tarefa?
// toda tarefa cita um critério e é
// pequena (até 2 critérios)?

// os critérios de specs/spec.md
const criterios = [
  "C1", "C2", "C3", "C4", "C5",
];

// as tarefas de specs/tarefas.md
const tarefas = [
  { id: "T1 emprestar",
    cobre: ["C1", "C3"] },
  { id: "T2 limite",
    cobre: ["C2"] },
  { id: "T3 devolver",
    cobre: ["C4"] },
  { id: "T4 tela bonita",
    cobre: [] as string[] },
];

// 1. cada critério tem uma tarefa?
const faltam: string[] = [];
for (const c of criterios) {
  const t = tarefas.find(
    (x) => x.cobre.includes(c));
  if (t === undefined) {
    faltam.push(c);
    console.log(`✘ ${c}: sem tarefa`);
  } else {
    console.log(`✔ ${c}: ${t.id}`);
  }
}

// 2. cita critério e é pequena?
const MAXIMO = 2;
for (const t of tarefas) {
  const n = t.cobre.length;
  if (n === 0 || n > MAXIMO) {
    console.log(`✘ ${t.id} cobre ${n}`);
  }
}

const total = criterios.length;
const ok = total - faltam.length;
console.log(`Plano: ${ok} de ${total}`);
