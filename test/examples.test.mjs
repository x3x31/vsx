/** Os exemplos do menu, os arquivos que um programa cria e o aviso de falta de internet. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { isPacked, pack, packedBase64, unpack } from "../js/binary.js";
import { GithubClient } from "../js/github.js";
import { languageOf } from "../js/languages.js";
import { portugol } from "../js/portugol.js";
import { Workspace } from "../js/workspace.js";

const ROOT = path.resolve(import.meta.dirname, "../exemplos");
const { languages } = JSON.parse(fs.readFileSync(path.join(ROOT, "index.json"), "utf8"));
const items = languages.flatMap((lang) => lang.items.map((item) => ({ ...item, lang })));

test("exemplos: a lista confere com as pastas, e todos podem ser executados", () => {
  const listed = [];
  for (const item of items) {
    // os arquivos da pasta, também os das subpastas (img/sol.svg)
    const folder = path.join(ROOT, item.path);
    const inFolder = fs
      .readdirSync(folder, { recursive: true })
      .map((file) => file.replaceAll("\\", "/"))
      .filter((file) => fs.statSync(path.join(folder, file)).isFile());
    assert.deepEqual(inFolder.sort(), item.files, item.path);
    assert.ok(item.files.includes(item.open), item.path);
    assert.ok(languageOf(item.open)?.run, item.path);
    listed.push(...item.files.map((file) => `${item.path}/${file}`));
    // as aulas: os slides e o PDF ficam ao lado da pasta do código
    if (item.aula) listed.push(item.page, item.pdf);
  }
  const all = fs.readdirSync(ROOT, { recursive: true }).map((file) => file.replaceAll("\\", "/"));
  const own = ["index.json", "LICENSE", "aulas/aula.css"];
  // as ilustrações dos slides de uma disciplina ficam em aulas/<disciplina>/img
  const shared = (file) => own.includes(file) || /^aulas\/[^/]+\/img\//.test(file);
  assert.deepEqual(all.filter((file) => !shared(file) && fs.statSync(path.join(ROOT, file)).isFile()).sort(), listed.sort());
  assert.equal(new Set(items.map((item) => item.folder)).size, items.length);
  for (const lang of languages.filter((lang) => !lang.discipline)) {
    const names = lang.items.map((item) => item.name);
    assert.ok(names.includes("Condicionais") && names.includes("Laços de repetição"), lang.name);
  }
  assert.ok(JSON.parse(fs.readFileSync(path.join(ROOT, "../package.json"), "utf8")).files.includes("exemplos/"));
});

test("exemplos de VisuAlg: rodam", async () => {
  const disk = new Map();
  const files = { read: (name) => disk.get(name) ?? null, write: (name, text) => disk.set(name, text), remove: (name) => disk.delete(name) };
  const run = async (name, answers) => {
    let out = "";
    const source = fs.readFileSync(path.join(ROOT, name), "utf8");
    await portugol(source, { write: (text) => (out += text), clear() {}, ask: async () => answers.shift(), files });
    assert.equal(answers.length, 0, name);
    return out;
  };
  assert.match(await run("visualg/condicionais/condicionais.alg", ["7.5", "3", "4"]), /Conceito B[\s\S]*Meio da semana/);
  assert.match(await run("visualg/lacos/lacos.alg", ["4"]), /5050/);
});

test("um banco de dados vai e volta sem perder nenhum byte, também para o GitHub", async () => {
  const bytes = Uint8Array.from({ length: 20_000 }, (_, i) => (i * 7) % 256);
  const packed = pack(bytes);
  assert.ok(isPacked(packed));
  assert.deepEqual(unpack(packed), bytes);
  assert.equal(pack(new TextEncoder().encode("Olá\n")), "Olá\n");
  assert.ok(isPacked(pack(Uint8Array.of(0xff, 0xfe))));

  const sent = [];
  const github = new GithubClient("t");
  github.request = async (method, endpoint, { body }) => (sent.push(body.content), { sha: "a" });
  await github.createBlob("a/b", packed);
  assert.equal(sent[0], packedBase64(packed));
  assert.deepEqual(new Uint8Array(Buffer.from(sent[0], "base64")), bytes);
});

test("o que o programa criou entra no projeto, ou nas alterações do repositório", () => {
  const saved = {};
  globalThis.localStorage = { getItem: (key) => saved[key] ?? null, setItem: (key, value) => (saved[key] = value) };
  const workspace = new Workspace({ github: null, bridge: null });
  workspace.openDraft();
  workspace.storeFiles({ "Projeto1/banco/a.db": pack(Uint8Array.of(0, 1)), "Projeto1/script.js": null });
  assert.ok(isPacked(JSON.parse(saved["vsx.draft"]).files["Projeto1/banco/a.db"]));
  assert.ok(!workspace.draft.has("Projeto1/script.js"));
  assert.throws(() => workspace.storeFiles({ "Projeto1/../fora.txt": "x" }));

  workspace.draft = null;
  workspace.files = new Map([["dados.txt", { sha: "1", mode: "100644" }]]);
  workspace.storeFiles({ "dados.txt": "novo", "banco/a.db": "x" });
  assert.equal(workspace.changes.get("dados.txt").status, "modified");
  assert.equal(workspace.changes.get("banco/a.db").status, "added");
});

test("sem internet, o GitHub responde com uma mensagem em português", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch");
  };
  globalThis.location ??= { href: "https://vsx.test/" };
  try {
    await assert.rejects(new GithubClient("t").getUser(), /Não foi possível chegar a api\.github\.com\. Confira a internet/);
  } finally {
    globalThis.fetch = original;
  }
});
