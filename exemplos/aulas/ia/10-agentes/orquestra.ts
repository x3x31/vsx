// Aula 10 · Orquestrar subagentes
// cada um faz só o seu trabalho e vê
// só o que recebe (contexto próprio)

// planejador: a spec vira tarefas
function planejador(spec: string[]) {
  return spec.map(
    (req, i) => `T${i + 1} ${req}`,
  );
}

// implementador: recebe a tarefa e a
// nota da revisão anterior, se houver
function implementador(
  tarefa: string,
  nota: string,
) {
  // simulação: na 1ª vez, sem teste
  return nota === ""
    ? `${tarefa} (código)`
    : `${tarefa} (código + teste)`;
}

// revisor: só lê a entrega
// ("" quer dizer aprovado)
function revisor(entrega: string) {
  return entrega.includes("teste")
    ? ""
    : "falta o teste";
}

// orquestrador: chama, confere, repete
const spec = ["média", "situação"];
const tarefas = planejador(spec);
const n = tarefas.length;
console.log(`Plano: ${n} tarefas`);

const LIMITE = 3; // voltas por tarefa
for (const tarefa of tarefas) {
  let nota = "";
  for (let v = 1; v <= LIMITE; v++) {
    const entrega =
      implementador(tarefa, nota);
    nota = revisor(entrega);
    if (nota === "") {
      console.log(`✔ ${entrega}`);
      break;
    }
    console.log(`✘ ${tarefa}: ${nota}`);
  }
}
