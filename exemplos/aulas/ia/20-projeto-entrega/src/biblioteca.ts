// as regras (C1 a C5), sem saber
// onde os dados ficam
import type { Repositorio }
  from "./repositorio.ts";

export const PRAZO = 7; // dias
export const MAXIMO = 2; // livros

// C1, C2 e C3
export function emprestar(
  repo: Repositorio, livro: string,
  aluno: string, hoje: number,
) {
  if (!repo.livros().includes(livro)) {
    return "livro não existe";
  }
  const todos = repo.emprestimos();
  if (todos.some(
    (e) => e.livro === livro)) {
    return "livro emprestado"; // C3
  }
  const doAluno = todos.filter(
    (e) => e.aluno === aluno).length;
  if (doAluno >= MAXIMO) {
    return "limite de 2 livros"; // C2
  }
  const vence = hoje + PRAZO; // C1
  repo.salvar(
    { livro, aluno, vence });
  return "ok";
}

// C4
export function devolver(
  repo: Repositorio, livro: string,
) {
  const achou = repo.emprestimos()
    .some((e) => e.livro === livro);
  if (!achou) return "não emprestado";
  repo.remover(livro);
  return "ok";
}

// C5: "Ana Souza" → "A.S."
function iniciais(nome: string) {
  return nome
    .split(" ")
    .map((p) => p[0] + ".")
    .join("");
}

export function atrasados(
  repo: Repositorio, hoje: number,
) {
  return repo.emprestimos()
    .filter((e) => e.vence < hoje)
    .map((e) => iniciais(e.aluno) +
      ": " + e.livro);
}
