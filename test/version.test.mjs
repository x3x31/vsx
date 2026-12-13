/**
 * Versão do vsx: o código, o version.json publicado e o package.json dizem o
 * mesmo número, e só uma versão maior conta como atualização.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fsp from "node:fs/promises";
import path from "node:path";
import { ROOT } from "./helpers.mjs";
import { VERSION, checkForUpdate, compareVersions } from "../js/version.js";

const readJson = async (file) => JSON.parse(await fsp.readFile(path.join(ROOT, file), "utf8"));

test("a versão do código, do version.json e do package.json são a mesma", async () => {
  assert.equal((await readJson("version.json")).version, VERSION);
  assert.equal((await readJson("package.json")).version, VERSION);
  const html = await fsp.readFile(path.join(ROOT, "index.html"), "utf8");
  assert.ok(html.includes(`<meta name="vsx-version" content="${VERSION}" />`), "o index.html diz a mesma versão");
});

test("compara versões por número, não por texto", () => {
  assert.ok(compareVersions("2.10.0", "2.9.9") > 0);
  assert.ok(compareVersions("2.3.0", "2.3.0") === 0);
  assert.ok(compareVersions("v2.3", "2.3.1") < 0);
});

test("só avisa quando a versão publicada é mais nova", async () => {
  const serve = (version) => async () => ({ ok: true, json: async () => ({ version }) });
  assert.equal(await checkForUpdate(serve("99.0.0")), "99.0.0");
  assert.equal(await checkForUpdate(serve(VERSION)), null);
  assert.equal(await checkForUpdate(serve("0.1.0")), null);
  assert.equal(await checkForUpdate(async () => { throw new Error("offline"); }), null);
});
