// Aula 20 · O teste de aceite
// cada critério da spec, num cenário
// de uso, do começo ao fim
import { RepositorioMemoria }
  from "./src/repositorio.ts";
import { emprestar, devolver }
  from "./src/biblioteca.ts";
import { atrasados }
  from "./src/biblioteca.ts";

const repo = new RepositorioMemoria([
  "Dom Casmurro", "Iracema", "Senhora",
]);
const ANA = "Ana Souza";
const RUI = "Rui Lima";

let ok = 0;
function confere(
  c: string, sim: boolean,
) {
  if (sim) ok++;
  console.log((sim ? "✔ " : "✘ ") + c);
}

// dia 1: a Ana leva Iracema
let r = emprestar(repo, "Iracema",
  ANA, 1);
confere("C1 emprestar", r === "ok");
// o Rui também quer Iracema
r = emprestar(repo, "Iracema", RUI, 1);
confere("C3 já emprestado",
  r === "livro emprestado");
// a Ana leva o 2º; o 3º, não
emprestar(repo, "Dom Casmurro", ANA, 1);
r = emprestar(repo, "Senhora", ANA, 2);
confere("C2 limite de 2",
  r === "limite de 2 livros");
// dia 3: ela devolve; o Rui leva
devolver(repo, "Iracema");
r = emprestar(repo, "Iracema", RUI, 3);
confere("C4 devolver", r === "ok");
// dia 10: Dom Casmurro venceu no dia 8
const lista = atrasados(repo, 10);
confere("C5 atrasados",
  lista[0] === "A.S.: Dom Casmurro");
console.log(lista.join());
console.log(`Aceite: ${ok} de 5`);
