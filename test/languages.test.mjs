/** Linguagens: os arquivos que se instala são exatamente os conferidos. */
import { fileIcon } from "../js/icons.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fsp from "node:fs/promises";
import { EXAMPLES } from "../js/examples.js";
import { isInstalled, isMissing, languageOf, LANGUAGES } from "../js/languages.js";

test("cada arquivo a instalar tem tamanho e SHA-256, e os do vsx conferem", async () => {
  for (const lang of LANGUAGES) {
    for (const file of lang.files || []) {
      assert.match(file.sha256, /^[0-9a-f]{64}$/, file.name);
      assert.ok(file.size > 0, file.name);
      if (!file.url.startsWith("file:")) {
        assert.match(file.url, /^https:\/\/cdn\.jsdelivr\.net\/npm\/(@[\w-]+\/)?[\w.-]+@\d+\.\d+\.\d+\//, "versão fixa");
        continue;
      }
      const data = await fsp.readFile(new URL(file.url));
      assert.equal(data.length, file.size, file.name);
      assert.equal(createHash("sha256").update(data).digest("hex"), file.sha256, file.name);
    }
  }
});

test("cada linguagem que se instala tem um exemplo na própria linguagem", () => {
  const installable = LANGUAGES.filter((lang) => lang.files);
  assert.deepEqual(Object.keys(EXAMPLES).sort(), installable.map((lang) => lang.id).sort());
  for (const lang of installable) {
    const { folder, files } = EXAMPLES[lang.id];
    assert.match(folder, /^ProjetoExemplo\w+$/);
    assert.equal(languageOf(Object.keys(files)[0]), lang);
  }
});

test("a linguagem sai da extensão; o que não vem no vsx precisa instalar", () => {
  assert.equal(languageOf("Projeto1/a.PY").id, "python");
  assert.equal(languageOf("site/index.html").id, "html");
  assert.equal(languageOf("LEIAME"), null);
  assert.ok(isInstalled(languageOf("a.js")) && isInstalled(languageOf("a.por")));
  assert.ok(isMissing(languageOf("a.py")) && !isInstalled(languageOf("a.py")));
  for (const path of ["a.css", "a.md", "a.java", "a.txt"]) {
    assert.ok(!isInstalled(languageOf(path)) && !isMissing(languageOf(path)), path);
  }
  const all = LANGUAGES.flatMap((lang) => lang.ext);
  assert.equal(new Set(all).size, all.length, "cada extensão é de uma linguagem só");
});

test("Portugol (.por) com a lâmpada amarela e VisuAlg (.alg) com o computador", () => {
  assert.equal(fileIcon("programa.por")[2], "icon-portugol");
  assert.equal(fileIcon("programa.alg")[2], "icon-visualg");
});
