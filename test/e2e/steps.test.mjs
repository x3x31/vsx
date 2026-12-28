/**
 * A abertura sem o passo a passo: nem conectar ao GitHub, nem escolher o
 * repositório, nem ligar o Codespace aparecem sozinhos. Conectar usa sempre a
 * janela do "Passo 1 de 3"; na volta do GitHub, os passos 2 e 3 seguem.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, startStaticServer } from "../helpers.mjs";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const REPO = {
  full_name: "alice/site", name: "site", owner: { login: "alice" }, private: false, default_branch: "main",
  html_url: "https://github.com/alice/site", updated_at: "2026-12-01T10:00:00Z", permissions: { admin: true, push: true, pull: true },
};

test("a abertura não mostra os passos: sem conta, com a volta do GitHub e com conta", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://api.github.com/**", async (route) => {
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const path = new URL(route.request().url()).pathname;
      let body = {};
      if (path === "/user") body = { login: "alice" };
      else if (path === "/user/codespaces") body = { total_count: 0, codespaces: [] };
      else if (path === "/user/repos") body = [REPO];
      else if (path === "/repos/alice/site") body = REPO;
      else if (path.endsWith("/branches")) body = [{ name: "main", commit: { sha: "c" } }];
      else if (path.includes("/git/trees/")) body = { sha: "t", tree: [{ path: "pagina.html", type: "blob", sha: "s", size: 1 }] };
      return route.fulfill({ status: 200, headers: { ...CORS, "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
    });
    await page.route("**/oauth/exchange", async (route) => {
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      return route.fulfill({ status: 200, headers: { ...CORS, "content-type": "application/json" }, body: '{"token":"tok"}' });
    });
    // nenhuma janela de passo, de conectar ou do Codespace se abre sozinha
    const none = async (when) => {
      for (const id of ["#modal-steps", "#modal-connect", "#modal-opencode"]) assert.ok(await page.isHidden(id), `${when}: ${id}`);
    };

    // sem conta: a lista de repositórios convida a conectar
    await page.goto(site.url);
    await page.waitForSelector("#splash", { state: "hidden" });
    await page.waitForSelector("#repo-list .empty-connect", { state: "attached" });
    await page.waitForTimeout(500);
    await none("sem conta");
    // o convite abre a única janela de conectar: a do "Passo 1 de 3"
    await page.locator("#repo-list .empty-connect").evaluate((el) => el.click());
    await page.waitForSelector("#modal-connect:not([hidden])");
    assert.equal((await page.textContent("#connect-step")).trim(), "Passo 1 de 3");
    assert.ok(await page.isVisible("#connect-why"));
    assert.equal(await page.textContent("#btn-connect-cancel"), "Agora não");
    await page.click("#btn-connect-cancel");

    // na volta da autorização do GitHub, os passos seguem: o 2 escolhe o repositório
    await page.evaluate(() => sessionStorage.setItem("vsx.oauth.pending", JSON.stringify({ state: "s1", verifier: "v" })));
    await page.goto(`${site.url}/?code=abc&state=s1`);
    await page.waitForSelector("#steps-choose:not([hidden])");
    assert.equal(await page.textContent("#steps-count"), "Passo 2 de 3");
    assert.equal(await page.evaluate(() => localStorage.getItem("vsx.token")), "tok");
    // "Agora não" no 2 leva ao 3: ligar o Codespace
    await page.click("#btn-step-skip");
    await page.waitForSelector("#modal-opencode:not([hidden])");
    assert.match(await page.textContent("#start-step"), /Passo 3 de 3/);
    await page.click("#btn-opencode-close");

    // com conta: abre direto; o repositório se abre pela lista
    await page.reload();
    await page.waitForFunction(() => document.getElementById("user-label")?.textContent === "alice");
    await page.waitForSelector(".repo-item", { state: "attached" });
    await page.waitForTimeout(800);
    await none("com conta");
    // o Codespace liga pelo menu da conta, sem o número do passo
    await page.click("#btn-user");
    await page.click("#btn-menu-codespace");
    await page.waitForSelector("#modal-opencode:not([hidden])");
    assert.ok(await page.isHidden("#start-step"));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});
