/**
 * Os passos ao abrir: janelas em sequência, cada uma com o seu carregamento.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, startStaticServer } from "../helpers.mjs";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const REPO = {
  full_name: "alice/site", name: "site", owner: { login: "alice" }, private: false, default_branch: "main",
  html_url: "https://github.com/alice/site", updated_at: "2026-12-01T10:00:00Z", permissions: { admin: true, push: true, pull: true },
};

test("com conta: carrega, escolhe o repositório e chega ao Codespace, sempre ao abrir", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    let fail = true;
    await page.route("https://api.github.com/**", async (route) => {
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const path = new URL(route.request().url()).pathname;
      let status = 200;
      let body = {};
      if (path === "/user") body = { login: "alice" };
      else if (path === "/user/codespaces") body = { total_count: 0, codespaces: [] };
      else if (path === "/user/repos") body = [REPO];
      else if (path === "/repos/alice/site") [status, body] = fail ? [500, { message: "falhou" }] : [200, REPO];
      else if (path.endsWith("/branches")) body = [{ name: "main", commit: { sha: "c" } }];
      else if (path.includes("/git/trees/")) body = { sha: "t", tree: [{ path: "pagina.html", type: "blob", sha: "s", size: 1 }] };
      await new Promise((resolve) => setTimeout(resolve, 400)); // uma rede de celular
      return route.fulfill({ status, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
    });
    await page.addInitScript(() => {
      if (window.top !== window) return;
      // anota os textos de carregamento que o aluno vê
      window.seen = new Set();
      addEventListener("DOMContentLoaded", () =>
        new MutationObserver(() => {
          if (!document.getElementById("steps-loading").hidden) window.seen.add(document.getElementById("steps-loading-text").textContent);
        }).observe(document.getElementById("modal-steps"), { subtree: true, childList: true, attributes: true, characterData: true }),
      );
    });
    // na volta da autorização do GitHub, o passo 1 continua: a splash não aparece de novo
    await page.route("**/oauth/exchange", async (route) => {
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      await new Promise((resolve) => setTimeout(resolve, 400));
      return route.fulfill({ status: 200, headers: { ...CORS, "content-type": "application/json" }, body: '{"token":"tok"}' });
    });
    await page.goto(site.url);
    assert.equal(await page.evaluate(() => document.getElementById("splash").classList.contains("done")), false, "na abertura, a splash aparece");
    await page.evaluate(() => sessionStorage.setItem("vsx.oauth.pending", JSON.stringify({ state: "s1", verifier: "v" })));
    await page.goto(`${site.url}/?code=abc&state=s1`, { waitUntil: "commit" });
    await page.waitForSelector("#steps-loading:not([hidden])");
    assert.equal(await page.textContent("#steps-count"), "Passo 1 de 3");
    assert.ok(await page.isHidden("#splash"));
    await page.waitForSelector("#steps-choose:not([hidden])");
    assert.equal(await page.textContent("#steps-count"), "Passo 2 de 3");
    assert.ok(await page.isHidden("#splash"));
    assert.equal(await page.evaluate(() => localStorage.getItem("vsx.token")), "tok");

    for (const visit of [1, 2]) {
      await page.reload();
      await page.waitForSelector("#steps-choose:not([hidden])");
      await page.waitForSelector("#splash", { state: "hidden" });
      assert.equal(await page.textContent("#steps-count"), "Passo 2 de 3");
      if (visit === 1) {
        // não abriu: a janela continua no passo 2 e explica
        await page.click(".step-repo");
        await page.waitForSelector("#steps-error:not([hidden])");
        fail = false;
        // criar e desistir volta para a escolha
        await page.click("#btn-step-new");
        await page.waitForSelector("#modal-new-repo:not([hidden])");
        await page.click("#btn-new-repo-cancel");
        await page.waitForSelector("#steps-choose:not([hidden])");
      }
      await page.click(".step-repo");
      await page.waitForSelector("#modal-opencode:not([hidden])");
      assert.ok(await page.isVisible("#start-step"));
      assert.equal(await page.textContent("#repo-name"), "site");
      assert.ok(await page.isHidden("#modal-steps"), "uma janela de cada vez");
      const seen = await page.evaluate(() => [...window.seen].join("|"));
      for (const text of ["Conectando ao GitHub", "Carregando os seus repositórios", "Abrindo alice/site", "Verificando o Codespace"]) {
        assert.ok(seen.includes(text), `mostra o carregamento: ${text}`);
      }
    }
    await page.click("#btn-opencode-close");
    // pelo menu da conta, a mesma janela abre sem o número do passo
    await page.click("#btn-user");
    await page.click("#btn-menu-codespace");
    assert.ok(await page.isHidden("#start-step"));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
