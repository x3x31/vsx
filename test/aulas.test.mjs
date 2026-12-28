/**
 * As aulas dos Exemplos: cada uma tem a fonte, os slides, o PDF e o código, e
 * o código das aulas que rodam no vsx roda de verdade, com a saída esperada.
 */
import { after, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DISCIPLINES } from "../docs/aulas/lib/disciplinas.mjs";
import { parseLesson } from "../docs/aulas/lib/render.mjs";
import { closeRunners, runExample } from "../docs/aulas/lib/runners.mjs";

after(closeRunners);

const ROOT = path.resolve(import.meta.dirname, "..");
const { languages } = JSON.parse(fs.readFileSync(path.join(ROOT, "exemplos/index.json"), "utf8"));

for (const [id, disc] of Object.entries(DISCIPLINES)) {
  const srcDir = path.join(ROOT, "docs/aulas/src", id);
  if (!fs.existsSync(srcDir)) continue;
  const sources = fs.readdirSync(srcDir).filter((file) => /^\d\d-.*\.md$/.test(file)).sort();

  test(`aulas de ${disc.name}: na lista dos Exemplos, com slides e PDF`, () => {
    const lang = languages.find((entry) => entry.id === (disc.entry || disc.lang));
    assert.ok(lang, disc.lang);
    assert.equal(lang.discipline, disc.name);
    assert.deepEqual(
      lang.items.map((item) => item.path),
      sources.map((file) => `aulas/${id}/${file.slice(0, -3)}`),
    );
    lang.items.forEach((item, i) => {
      assert.equal(item.aula, i + 1, item.name);
      assert.ok(["sim", "parcial", "nao"].includes(item.roda), item.name);
      const html = fs.readFileSync(path.join(ROOT, "exemplos", item.page), "utf8");
      assert.ok(!/\{\{|⟦|⟪|⟨⟨/.test(html), `${item.page}: sobrou marcação do gerador`);
      assert.ok(fs.statSync(path.join(ROOT, "exemplos", item.pdf)).size > 10_000, item.pdf);
    });
  });

  for (const file of sources) {
    const { meta } = parseLesson(fs.readFileSync(path.join(srcDir, file), "utf8"));
    if (meta.roda === "nao") continue;
    test(`aula ${id} ${file}: o exemplo roda no vsx`, async () => {
      const dir = path.join(ROOT, "exemplos/aulas", id, file.slice(0, -3));
      const names = meta.exemplo.split(/\s*\|\s*/);
      const files = Object.fromEntries(names.map((name) => [name, fs.readFileSync(path.join(dir, name), "utf8")]));
      const answers = (meta.entradas || "").split(/\s*\|\s*/).filter(Boolean);
      const result = await runExample({ lang: disc.lang, files, open: names[0], answers, size: meta.tela, styles: meta.estilo, net: meta.internet === "sim", clicks: meta.acoes, wait: meta.aguarde });
      if (!result) return; // linguagem conferida só no navegador (testes e2e)
      assert.ok(meta.espera, `${file}: falta "espera"`);
      assert.ifError(result.error && !/⟪/.test(result.out) ? result.error : null);
      assert.match(result.out.replace(/[⟦⟧⟪⟫]/g, ""), new RegExp(meta.espera));
    });
  }
}
