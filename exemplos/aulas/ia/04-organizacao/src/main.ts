// Aula 04 · O ponto de entrada
import { media } from "./media";
import { situacao } from "./situacao";

const turma = [
  { nome: "Ana", notas: [8, 7, 9] },
  { nome: "Rui", notas: [5, 6, 4] },
];

for (const aluno of turma) {
  const m = media(aluno.notas);
  const nota = m.toFixed(1);
  const sit = situacao(m);
  console.log(
    `${aluno.nome}: ${nota} (${sit})`,
  );
}
