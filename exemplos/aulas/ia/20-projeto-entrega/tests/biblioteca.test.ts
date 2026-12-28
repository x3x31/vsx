// um teste por critério da spec
import { test } from "node:test";
import assert from "node:assert/strict";
import { RepositorioMemoria }
  from "../src/repositorio.ts";
import { emprestar, devolver }
  from "../src/biblioteca.ts";
import { atrasados }
  from "../src/biblioteca.ts";

// cada teste começa do zero
function novo() {
  return new RepositorioMemoria(
    ["Iracema", "Senhora", "Til"]);
}
const IRA = "Iracema";

test("C1 empresta por 7 dias", () => {
  const repo = novo();
  emprestar(repo, IRA, "Ana", 1);
  const [e] = repo.emprestimos();
  assert.equal(e.vence, 8);
});

test("C2 no máximo 2 livros", () => {
  const repo = novo();
  emprestar(repo, IRA, "Ana", 1);
  emprestar(repo, "Senhora", "Ana", 1);
  assert.equal(
    emprestar(repo, "Til", "Ana", 2),
    "limite de 2 livros");
});

test("C3 não empresta 2 vezes", () => {
  const repo = novo();
  emprestar(repo, IRA, "Ana", 1);
  assert.equal(
    emprestar(repo, IRA, "Rui", 1),
    "livro emprestado");
});

test("C4 devolver libera", () => {
  const repo = novo();
  emprestar(repo, IRA, "Ana", 1);
  devolver(repo, IRA);
  assert.equal(
    emprestar(repo, IRA, "Rui", 2),
    "ok");
});

test("C5 só as iniciais", () => {
  const repo = novo();
  emprestar(repo, IRA, "Ana Souza", 1);
  // prazo: dia 8; no dia 9, atrasado
  assert.deepEqual(atrasados(repo, 9),
    ["A.S.: Iracema"]);
  // no dia 8, ainda no prazo
  assert.deepEqual(atrasados(repo, 8),
    []);
});
