/**
 * Monta vendor/langs: os pacotes pequenos que a tela Linguagens instala.
 * Rodar só para trocar de versão:
 *   cd tools/langs && npm install --no-save esbuild@0.28.2 fengari@0.1.5 sucrase@3.35.1 react@18.3.1 \
 *     react-dom@18.3.1 sql.js@1.17.0 @ruby/wasm-wasi@2.10.1 @bjorn3/browser_wasi_shim@0.4.2
 *   node build.mjs
 * Depois, atualizar `size` e `sha256` em js/languages.js com o que ele imprime.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const here = import.meta.dirname;
const from = path.resolve(process.argv[2] || here, "node_modules");
const { build } = createRequire(path.join(from, "x.js"))("esbuild");
const out = path.resolve(here, "../../vendor/langs");
fs.mkdirSync(out, { recursive: true });

for (const name of ["lua", "ruby", "typescript"]) {
  await build({
    entryPoints: [path.join(here, `${name}.js`)],
    outfile: path.join(out, `${name}.js`),
    bundle: true,
    minify: true,
    format: "iife",
    platform: "browser",
    target: "es2020",
    nodePaths: [from],
    legalComments: "inline",
    define: { process: "undefined", "process.env": "{}" },
    external: ["fs", "child_process", "readline-sync", "tmp", "os", "path", "crypto"],
  });
}
const copy = {
  "react.js": "react/umd/react.production.min.js",
  "react-dom.js": "react-dom/umd/react-dom.production.min.js",
  "sql-wasm.js": "sql.js/dist/sql-wasm-browser.js",
  "sql-wasm.wasm": "sql.js/dist/sql-wasm-browser.wasm",
};
for (const [to, source] of Object.entries(copy)) fs.copyFileSync(path.join(from, source), path.join(out, to));

for (const name of fs.readdirSync(out).sort()) {
  const data = fs.readFileSync(path.join(out, name));
  console.log(name, data.length, createHash("sha256").update(data).digest("hex"));
}
