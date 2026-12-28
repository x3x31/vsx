// Aula 01 · High-code: tudo à mão
type Aluno = {
  nome: string;
  notas: number[];
};

const turma: Aluno[] = [
  { nome: "Ana", notas: [8, 7, 9] },
  { nome: "Rui", notas: [5, 6, 4] },
  { nome: "Lia", notas: [10, 9, 8] },
];

function media(notas: number[]) {
  let soma = 0;
  for (const nota of notas) {
    if (nota < 0 || nota > 10) {
      throw new Error("Nota inválida");
    }
    soma += nota;
  }
  return soma / notas.length;
}

for (const aluno of turma) {
  const m = media(aluno.notas);
  const sit =
    m >= 6 ? "aprovado" : "recuperação";
  const nota = m.toFixed(1);
  console.log(
    `${aluno.nome}: ${nota} (${sit})`,
  );
}
