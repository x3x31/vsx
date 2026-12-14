/** Rascunho: projeto guardado no aparelho, sem conta e sem o Codespace. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadDraft, nextProject } from "../js/draft.js";
import { Workspace } from "../js/workspace.js";

test("o rascunho começa com um exemplo, cria, salva e continua depois de reabrir", async () => {
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  const workspace = new Workspace({ github: null, bridge: null });
  workspace.setMode("bridge");
  const { repo, files } = workspace.openDraft();
  assert.equal(repo.local, true);
  assert.equal(workspace.online, false, "mesmo com a ponte ligada, o rascunho fica no aparelho");
  assert.deepEqual(files.map((f) => f.path), ["Projeto1/index.html", "Projeto1/style.css", "Projeto1/script.js"]);
  assert.equal(workspace.nextProject(), "Projeto2");
  await assert.rejects(workspace.createFile("solto.html"), /dentro de um projeto/);

  await workspace.createFile(" jogo/index.html ", "<h1>Jogo</h1>");
  await workspace.writeFile("Projeto1/style.css", "h1 { color: red; }");
  await assert.rejects(workspace.createFile("Projeto1/style.css"), /Já existe/);
  await assert.rejects(workspace.createFile("../fora.js"), /nome de arquivo/);
  assert.deepEqual(await workspace.listChanges(), []);

  // pastas: ficam guardadas mesmo vazias, e não se misturam com arquivos
  assert.deepEqual(await workspace.createFolder(" imagens/fotos/ "), { path: "imagens/fotos" });
  await assert.rejects(workspace.createFolder("imagens"), /Já existe uma pasta/);
  await assert.rejects(workspace.createFolder("jogo"), /Já existe uma pasta/);
  await assert.rejects(workspace.createFolder("Projeto1/style.css"), /Já existe um arquivo/);
  await assert.rejects(workspace.createFolder("Projeto1/style.css/x"), /é um arquivo/);
  await assert.rejects(workspace.createFolder("../fora"), /nome de pasta/);
  await assert.rejects(workspace.createFile("imagens/fotos"), /Já existe uma pasta/);
  const reopened = new Workspace({ github: null, bridge: null });
  reopened.openDraft();
  assert.deepEqual(reopened.localFolders(), ["imagens/fotos"]);

  // renomear e remover: a pasta leva os arquivos e as pastas vazias de dentro
  assert.equal(await workspace.rename("imagens", "img"), "img");
  assert.deepEqual(workspace.localFolders(), ["img/fotos"]);
  await assert.rejects(workspace.rename("img", "jogo"), /Já existe uma pasta/);
  await assert.rejects(workspace.rename("Projeto1/script.js", "a/b.js"), /sem barras/);
  await workspace.createFile("velho/a.js", "1");
  await workspace.rename("velho", "novo");
  assert.equal((await workspace.readFile("novo/a.js")).content, "1");
  await workspace.remove("novo/a.js");
  assert.ok(workspace.localFolders().includes("novo"), "a pasta continua, vazia");
  await workspace.remove("novo");
  assert.deepEqual(workspace.localFolders(), ["img/fotos"]);

  const again = loadDraft();
  assert.equal(again.get("jogo/index.html"), "<h1>Jogo</h1>");
  assert.equal(again.get("Projeto1/style.css"), "h1 { color: red; }");

  globalThis.localStorage.setItem = () => { throw new Error("QuotaExceededError"); };
  await assert.rejects(workspace.writeFile("Projeto1/style.css", "x"), /espaço/);
  assert.equal((await workspace.readFile("Projeto1/style.css")).content, "h1 { color: red; }", "o que falhou não finge que salvou");
  delete globalThis.localStorage;
});

test("o exemplo de uma linguagem entra em Local uma vez, mesmo com um repositório aberto", async () => {
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  const example = { folder: "ProjetoExemploLua", files: { "a.lua": "print(1)" } };
  const closed = new Workspace({ github: null, bridge: null });
  assert.equal(closed.addExample(example), true);
  assert.equal(closed.draft, null, "o repositório aberto continua aberto");

  const workspace = new Workspace({ github: null, bridge: null });
  workspace.openDraft();
  assert.deepEqual(workspace.projects(), ["Projeto1", "ProjetoExemploLua"]);
  assert.equal(workspace.nextProject(), "Projeto2");
  await workspace.writeFile("ProjetoExemploLua/a.lua", "print(2)");
  assert.equal(workspace.addExample(example), false, "instalar de novo não apaga o que o aluno mudou");
  assert.equal(loadDraft().get("ProjetoExemploLua/a.lua"), "print(2)");
  delete globalThis.localStorage;
});

test("o próximo projeto é um a mais que o maior", () => {
  assert.equal(nextProject([]), "Projeto1");
  assert.equal(nextProject(["Projeto1/a.js", "jogo", "projeto7", "Projeto3"]), "Projeto8");
});

test("arquivos soltos de versões antigas vão, com as pastas, para um projeto", () => {
  const data = new Map([["vsx.draft", JSON.stringify({ files: { "index.html": "oi", "img/a.svg": "<svg/>" }, folders: ["vazia"] })]]);
  globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  for (let i = 0; i < 2; i++) {
    const workspace = new Workspace({ github: null, bridge: null });
    assert.deepEqual(workspace.openDraft().files.map((f) => f.path), ["Projeto1/index.html", "Projeto1/img/a.svg"]);
    assert.deepEqual(workspace.localFolders(), ["Projeto1/vazia"]);
  }
  delete globalThis.localStorage;
});
