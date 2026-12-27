/**
 * Sem o GitHub conectado, os repositórios ficam recolhidos e presos: no
 * celular saem da página e ficam só na faixa da barra de cima (sem a divisória
 * de arrastar), com os arquivos colados nela; o toque abre a janela para
 * conectar. Ao conectar, os repositórios se abrem. O terminal preso fica só na
 * faixa de baixo.
 *
 *   npm run test:e2e
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

const visivel = (page, sel) =>
  page.evaluate((s) => {
    const node = document.querySelector(s);
    return Boolean(node && node.offsetParent !== null && getComputedStyle(node).display !== "none");
  }, sel);

/** Responde a API do GitHub e a troca do código por token. */
async function fakeGithub(page) {
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  const reply = (route, body) =>
    route.fulfill({ status: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(body) });
  await page.route("https://api.github.com/**", (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const { pathname } = new URL(route.request().url());
    if (pathname === "/user") return reply(route, { login: "alice" });
    if (pathname === "/user/repos") return reply(route, [{ id: 7, name: "site", full_name: "alice/site", owner: { login: "alice" }, default_branch: "main", private: false }]);
    if (pathname === "/user/codespaces") return reply(route, { total_count: 0, codespaces: [] });
    return reply(route, {});
  });
  await page.route("https://vsx.x3x31.workers.dev/**", (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    return reply(route, { token: "tok" });
  });
}

test("celular sem GitHub: repositórios só na faixa de cima, arquivos colados nela e o toque abre o conectar", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    await fakeGithub(page);
    await page.goto(site.url);
    await skipSteps(page);

    assert.ok(await page.evaluate(() => document.getElementById("panel-repos").classList.contains("locked")));
    assert.equal(await visivel(page, "#panel-repos"), false, "os repositórios saem da página");
    assert.equal(await visivel(page, "#splitter-repos"), false, "sem a divisória de arrastar");
    assert.ok(await visivel(page, '#dock [data-open="panel-repos"]'), "Repositórios fica na faixa de cima");
    // o terminal preso (sem o OpenCode ligado) fica só na faixa de baixo
    assert.ok(await page.evaluate(() => document.getElementById("terminal").classList.contains("locked")));
    assert.equal(await visivel(page, "#dock-terminal"), false, "o terminal não vai para a faixa de cima");

    const colados = await page.evaluate(() => {
      const bar = document.getElementById("titlebar").getBoundingClientRect().bottom;
      return Math.abs(document.getElementById("panel-files").getBoundingClientRect().top - bar);
    });
    assert.ok(colados < 3, `os arquivos ficam colados na barra (distância ${colados})`);

    await page.click('#dock [data-open="panel-repos"]');
    await page.waitForFunction(() => !document.getElementById("modal-connect").hidden);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("computador sem GitHub: o título Repositórios abre o conectar; ao conectar, os repositórios se abrem", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 1280, height: 800 } });
    await fakeGithub(page);
    // o aluno tinha deixado os repositórios recolhidos: conectar abre mesmo assim
    await page.addInitScript(() => {
      if (sessionStorage.getItem("teste.pronto")) return;
      sessionStorage.setItem("teste.pronto", "1");
      localStorage.setItem("vsx.layout", JSON.stringify({ collapsed: { repos: true } }));
    });
    await page.goto(site.url);
    await skipSteps(page);

    const preso = await page.evaluate(() => {
      const repos = document.getElementById("panel-repos");
      return repos.classList.contains("locked") && repos.classList.contains("collapsed");
    });
    assert.ok(preso, "recolhido e preso");
    assert.equal(await visivel(page, "#splitter-repos"), false, "sem a divisória de arrastar");
    await page.click('#panel-repos [data-fill="panel-repos"]');
    await page.waitForFunction(() => !document.getElementById("modal-connect").hidden);
    await page.click("#btn-connect-cancel");

    // volta do GitHub com o código (como depois de "Conectar com GitHub")
    await page.evaluate(() => sessionStorage.setItem("vsx.oauth.pending", JSON.stringify({ state: "s1", verifier: "v" })));
    await page.goto(`${site.url}?code=c1&state=s1`);
    await page.waitForFunction(() => document.getElementById("user-label").textContent === "alice");
    await skipSteps(page);
    await page.waitForFunction(() => {
      const repos = document.getElementById("panel-repos");
      return !repos.classList.contains("locked") && !repos.classList.contains("collapsed");
    });
    assert.ok(await visivel(page, "#splitter-repos"), "a divisória volta");
  } finally {
    await browser.close();
    await site.close();
  }
});
