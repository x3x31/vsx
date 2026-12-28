// Aula 16 · Indexar e avaliar o RAG
// perguntas com a fonte certa: um
// gabarito para medir a busca
import { indexar } from "./indexar.ts";
import { buscar } from "./buscar.ts";

const indice = indexar();
const n = indice.length;
console.log(`Índice: ${n} trechos`);

// a pergunta e a fonte certa
// ("" = não está nos documentos)
const casos = [
  ["Quando é a prova de história?",
    "provas.md#Datas"],
  ["Como pedir segunda chamada?",
    "provas.md#Segunda chamada"],
  ["Nota mínima na recuperação?",
    "recuperacao.md#Aprovação"],
  ["A biblioteca abre que horas?",
    "biblioteca.md#Horário"],
  ["Prazo do empréstimo do livro?",
    "biblioteca.md#Empréstimo"],
  ["Pode usar celular na sala?", ""],
];

let acertos = 0;
for (const [pergunta, certa] of casos) {
  const t = buscar(indice, pergunta);
  const fonte = t?.fonte ?? "";
  if (fonte === certa) {
    acertos++;
    const f = fonte || "(nada)";
    console.log(`✔ ${f}`);
  } else {
    console.log(`✘ ${pergunta}`);
  }
}
const total = casos.length;
console.log(
  `Acertos: ${acertos} de ${total}`);
