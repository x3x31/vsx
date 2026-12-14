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
