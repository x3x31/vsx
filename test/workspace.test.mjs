/** Modo direto (sem o Codespace): renomear e remover viram alterações até o commit. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { Workspace } from "../js/workspace.js";

function fakeGithub() {
  const github = {
    sent: null,
    getRepo: async () => ({ defaultBranch: "main", permissions: { push: true } }),
    getTree: async () => ({
      baseSha: "t0",
      files: [
        { path: "index.html", sha: "s1", mode: "100644" },
        { path: "img/a.png", sha: "s2", mode: "100644" },
        { path: "img/b.sh", sha: "s3", mode: "100755" },
      ],
    }),
    getContent: async (_repo, path) => ({ content: `conteúdo de ${path}`, sha: "x", binary: false }),
    createBlob: async (_repo, content) => `novo:${content}`,
    createTree: async (_repo, _base, entries) => ((github.sent = entries), "t1"),
    getRef: async () => "c0",
    createCommit: async () => "c1c1c1c1",
    updateRef: async () => {},
  };
  return github;
}

const open = async () => {
  const github = fakeGithub();
  const workspace = new Workspace({ github, bridge: null });
  await workspace.open("alice/site", "main");
  return { github, workspace, paths: () => workspace.localFiles().map((file) => file.path).sort() };
};

test("renomear uma pasta reaproveita o conteúdo e aparece no commit", async () => {
  const { github, workspace, paths } = await open();
  await workspace.rename("img", "fotos");
  assert.deepEqual(paths(), ["fotos/a.png", "fotos/b.sh", "index.html"]);
  assert.equal((await workspace.readFile("fotos/a.png")).content, "conteúdo de img/a.png");
  assert.equal(workspace.sourceOf("fotos/a.png"), "img/a.png");
  await workspace.commit("troca");
  assert.deepEqual(
    github.sent.map(({ path, sha, mode }) => [path, sha, mode]).sort(),
    [["fotos/a.png", "s2", "100644"], ["fotos/b.sh", "s3", "100755"], ["img/a.png", null, "100644"], ["img/b.sh", null, "100755"]],
  );
  // depois do commit, o nome antigo não volta e dá para renomear de novo
  assert.deepEqual(paths(), ["fotos/a.png", "fotos/b.sh", "index.html"]);
  assert.equal(workspace.pendingDirect, 0);
});

test("banco de dados: lê os bytes do GitHub, guarda nas alterações e pelo Codespace", async () => {
  const { github, workspace } = await open();
  const asked = [];
  github.getBase64 = async (_repo, path) => (asked.push(path), btoa("S\0\xff"));
  await workspace.rename("img/a.png", "a.db");
  assert.deepEqual([...(await workspace.readBytes("img/a.db"))], [83, 0, 255]);
  assert.deepEqual(asked, ["img/a.png"]); // só mudou de nome: o conteúdo está no endereço antigo
  await workspace.writeBytes("img/a.db", Uint8Array.of(1, 0, 200));
  assert.deepEqual([...(await workspace.readBytes("img/a.db"))], [1, 0, 200]);
  assert.equal(asked.length, 1);
  await workspace.createFile("novo.db");
  assert.equal((await workspace.readBytes("novo.db")).length, 0);

  let answer = { content: "", binary: true };
  const sent = [];
  const online = new Workspace({ github, bridge: { request: async (...args) => (sent.push(args), answer) } });
  Object.defineProperty(online, "online", { value: true });
  await assert.rejects(online.readBytes("x.db"), /versão antiga do vsx/);
  answer = { content: btoa("ab"), encoding: "base64" };
  assert.deepEqual([...(await online.readBytes("x.db"))], [97, 98]);
  await online.writeBytes("x.db", Uint8Array.of(97));
  assert.deepEqual(sent.at(-1), ["PUT", "/api/workspace/file", { path: "x.db", encoding: "base64", content: "YQ==" }]);
});

test("voltar ao nome de antes, criar no lugar do removido e remover o que nunca foi enviado", async () => {
  const { workspace, paths } = await open();
  await workspace.rename("index.html", "pagina.html");
  await workspace.rename("pagina.html", "index.html");
  assert.equal(workspace.pendingDirect, 0, "voltou ao que era: nada a enviar");

  await workspace.createFile("nota.txt", "oi");
  await workspace.rename("nota.txt", "recado.txt");
  assert.equal((await workspace.readFile("recado.txt")).content, "oi");
  await workspace.remove("recado.txt");
  assert.equal(workspace.pendingDirect, 0, "o GitHub nunca soube dele");

  await workspace.remove("index.html");
  await assert.rejects(workspace.readFile("index.html"), /removido/);
  await workspace.createFile("index.html", "novo");
  assert.deepEqual(await workspace.listChanges(), [{ path: "index.html", status: "modified", staged: false }]);
  await assert.rejects(workspace.createFile("img/a.png"), /Já existe/);
  await assert.rejects(workspace.rename("index.html", "img"), /Já existe uma pasta/);

  await workspace.remove("img");
  assert.deepEqual(paths(), ["index.html"]);
});
