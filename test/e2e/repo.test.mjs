/**
 * Repositórios: criar um novo, publicar no GitHub Pages (com o link para abrir,
 * copiar e compartilhar) e escolher entre público e privado. O GitHub é falso
 * (rotas interceptadas no navegador).
 *
 *   npm run test:e2e
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "*",
};

function fakeGithub() {
  const repos = new Map();
  const pages = new Map();
  const calls = [];
  const make = (name, isPrivate = false) => ({
    full_name: `alice/${name}`,
    name,
    owner: { login: "alice" },
    description: "",
    private: isPrivate,
    default_branch: "main",
    html_url: `https://github.com/alice/${name}`,
    has_pages: false,
    updated_at: new Date().toISOString(),
    permissions: { admin: true, push: true, pull: true },
  });
  repos.set("alice/site", make("site"));
  repos.set("alice/vazio", { ...make("vazio"), empty: true });
  // repositório de outra conta em que alice só colabora (pode escrever, não administra)
  repos.set("bob/turma", {
    ...make("turma"),
    full_name: "bob/turma",
    owner: { login: "bob" },
    html_url: "https://github.com/bob/turma",
    permissions: { admin: false, push: true, pull: true },
  });

  const handle = (method, path, body) => {
    calls.push(`${method} ${path}`);
    if (path === "/user") return [200, { login: "alice" }];
    if (path === "/user/codespaces") return [200, { total_count: 0, codespaces: [] }];
    if (path === "/user/repos" && method === "GET") return [200, [...repos.values()]];
    if (path === "/user/repos" && method === "POST") {
      const repo = make(body.name, body.private);
      repos.set(repo.full_name, repo);
      return [201, repo];
    }
    if (path === "/repos/x3x31/vsx/forks" && method === "POST") {
      const fork = { ...make("vsx"), fork: true };
      repos.set(fork.full_name, fork);
      return [202, fork];
    }
    const match = path.match(/^\/repos\/([^/]+\/[^/]+)(\/.*)?$/);
    const repo = match && repos.get(match[1]);
    if (!repo) return [404, { message: "Not Found" }];
    const rest = match[2] || "";
    if (!rest && method === "PATCH") {
      if (body.name) {
        repos.delete(repo.full_name);
        Object.assign(repo, { name: body.name, full_name: `alice/${body.name}`, html_url: `https://github.com/alice/${body.name}` });
        repos.set(repo.full_name, repo);
      } else repo.private = body.private;
      return [200, repo];
    }
    if (!rest && method === "DELETE") {
      repos.delete(repo.full_name);
      return [204, null];
    }
    if (!rest) return [200, repo];
    if (repo.empty) {
      // repositório sem nenhum commit, como o GitHub responde de verdade
      if (rest.startsWith("/branches")) return [200, []];
      if (rest.startsWith("/git/")) return [409, { message: "Git Repository is empty." }];
      if (rest.startsWith("/contents/") && method === "PUT") {
        repo.empty = false;
        repo.firstFile = { path: decodeURIComponent(rest.slice("/contents/".length)), message: body.message };
        return [201, { content: { path: rest }, commit: { sha: "c0ffee1234567" } }];
      }
    }
    if (rest.startsWith("/branches")) return [200, [{ name: "main", commit: { sha: "a1" } }]];
    if (rest.startsWith("/git/trees/")) {
      return [200, { sha: "t1", truncated: false, tree: [{ path: "index.html", type: "blob", sha: "b1", size: 10 }] }];
    }
    if (rest === "/git/trees" && method === "POST") repo.sent = body.tree.map((entry) => entry.path).sort();
    if (rest.startsWith("/git/") && method !== "GET") return [201, { sha: "c0ffee1234567", object: { sha: "c0ffee1234567" } }];
    if (rest.startsWith("/git/ref")) return [200, { object: { sha: "a1" } }];
    if (rest === "/pages" && method === "GET") {
      const site = pages.get(repo.full_name);
      return site ? [200, site] : [404, { message: "Not Found" }];
    }
    if (rest === "/pages" && method === "POST") {
      if (repo.private) return [422, { message: "Your current plan does not support GitHub Pages for this repository." }];
      const site = { html_url: `https://alice.github.io/${repo.name}/`, status: "built", source: body.source };
      pages.set(repo.full_name, site);
      repo.has_pages = true;
      return [201, site];
    }
    if (rest === "/pages" && method === "DELETE") {
      pages.delete(repo.full_name);
      repo.has_pages = false;
      return [204, null];
    }
    if (rest === "/pages/builds/latest") return [200, { status: "built" }];
    return [200, {}];
  };

  return { repos, pages, calls, handle };
}

test("criar repositório, publicar no GitHub Pages e tornar privado", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  const fake = fakeGithub();
  try {
    const context = await browser.newContext({ serviceWorkers: "block", permissions: ["clipboard-read", "clipboard-write"] });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://api.github.com/**", async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const url = new URL(req.url());
      const [status, body] = fake.handle(req.method(), url.pathname, req.postDataJSON?.() ?? null);
      return route.fulfill({
        status,
        headers: { ...CORS, "content-type": "application/json" },
        body: body === null ? "" : JSON.stringify(body),
      });
    });
    await page.goto(site.url);
    await page.evaluate(() => {
      localStorage.setItem("vsx.token", "tok");
    });
    await page.reload();
    await skipSteps(page);
    await page.waitForSelector(".repo-item");

    // criar: o nome é ajustado ao que o GitHub aceita e o repositório abre sozinho
    await page.click("#btn-new-repo");
    await page.fill("#new-repo-name", "Meu Site Novo");
    assert.match(await page.textContent("#new-repo-hint"), /Meu-Site-Novo/);
    await page.click("#btn-new-repo-create");
    await page.waitForFunction(() => document.getElementById("repo-name").textContent === "Meu-Site-Novo");
    assert.ok(fake.repos.has("alice/Meu-Site-Novo"), "o repositório foi criado no GitHub");
    assert.equal(fake.repos.get("alice/Meu-Site-Novo").private, false, "nasce público");

    // publicar no GitHub Pages: aparece o link, com abrir e copiar
    await page.click("#btn-repo-settings");
    await page.waitForSelector("#modal-repo:not([hidden])");
    await page.click("#btn-pages-publish");
    await page.waitForSelector("#pages-link:not([hidden])");
    assert.equal(await page.textContent("#pages-url"), "https://alice.github.io/Meu-Site-Novo/");
    assert.equal(await page.getAttribute("#btn-pages-open", "href"), "https://alice.github.io/Meu-Site-Novo/");
    await page.waitForFunction(() => /No ar/.test(document.getElementById("pages-status-text").textContent));
    await page.click("#btn-pages-copy");
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "https://alice.github.io/Meu-Site-Novo/");
    assert.ok(await page.locator("#btn-repo-settings.published").count(), "o botão mostra que o site está no ar");

    // tornar privado: a confirmação é a janela do vsx (nenhuma janela nativa)
    let nativa = false;
    page.on("dialog", (dialog) => {
      nativa = true;
      dialog.dismiss();
    });
    await page.click('label:has(input[name="repo-visibility"][value="private"])');
    await page.waitForSelector("#modal-dialog:not([hidden])");
    assert.equal(await page.textContent("#dialog-title"), "Tornar privado");
    assert.ok(await page.isVisible("#modal-repo"), "a janela do repositório continua embaixo");
    await page.click("#btn-dialog-ok");
    await page.waitForFunction(() => /Privado/.test(document.getElementById("repo-visibility-hint").textContent));
    assert.equal(fake.repos.get("alice/Meu-Site-Novo").private, true, "o GitHub recebeu a mudança");

    // tirar do ar: Esc cancela só o diálogo; depois confirma
    await page.click("#btn-pages-unpublish");
    await page.waitForSelector("#modal-dialog:not([hidden])");
    await page.keyboard.press("Escape");
    await page.waitForSelector("#modal-dialog", { state: "hidden" });
    assert.ok(await page.isVisible("#modal-repo"), "Esc fecha só o diálogo");
    assert.equal(fake.pages.size, 1, "cancelado, o site continua no ar");
    await page.click("#btn-pages-unpublish");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector("#pages-link", { state: "hidden" });
    assert.equal(fake.pages.size, 0);

    // repositório privado no plano gratuito: o erro explica o que fazer
    await page.click("#btn-pages-publish");
    await page.waitForSelector("#repo-error:not([hidden])");
    assert.match(await page.textContent("#repo-error"), /públicos/);
    await page.click("#btn-repo-close");

    // novo arquivo também usa a janela do vsx
    await page.click(".tree-root .tree-add");
    await page.waitForSelector("#modal-dialog:not([hidden])");
    assert.equal(await page.textContent("#dialog-title"), "Novo arquivo");
    await page.click("#btn-dialog-ok");
    assert.match(await page.textContent("#dialog-error"), /Preencha/, "não cria sem nome");
    await page.click("#btn-dialog-cancel");
    await page.waitForSelector("#modal-dialog", { state: "hidden" });
    assert.equal(nativa, false, "nenhuma janela nativa do navegador");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("celular: os painéis se dobram como sanfona e a janela aberta trava a rolagem", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  const fake = fakeGithub();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://api.github.com/**", async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const [status, body] = fake.handle(req.method(), new URL(req.url()).pathname, req.postDataJSON?.() ?? null);
      return route.fulfill({
        status,
        headers: { ...CORS, "content-type": "application/json" },
        body: body === null ? "" : JSON.stringify(body),
      });
    });
    await page.goto(site.url);
    await page.evaluate(() => {
      localStorage.setItem("vsx.token", "tok");
    });
    await page.reload();
    await skipSteps(page);
    await page.waitForSelector(".repo-item");
    const visivel = (id) => page.locator(`#${id}`).isVisible();
    const topoDe = (sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top, sel);
    const barra = () => page.evaluate(() => document.getElementById("titlebar").offsetHeight);

    // tocar no repositório: a lista se dobra na faixa e os arquivos aparecem
    await page.tap(".repo-item");
    await page.waitForSelector(".tree-name >> text=index.html");
    assert.equal(await visivel("panel-repos"), false, "a lista de repositórios se dobra");
    assert.ok(await visivel("dock"), "a faixa aparece na barra superior");
    assert.ok(await page.locator('#dock [data-open="panel-repos"]').isVisible());

    // tocar no arquivo: os arquivos também se dobram e a tela vai para o editor
    await page.tap(".tree-name >> text=index.html");
    await page.waitForTimeout(400);
    assert.equal(await visivel("panel-files"), false, "os arquivos se dobram");
    assert.ok(await page.locator('#dock [data-open="panel-files"]').isVisible());
    assert.ok(Math.abs((await topoDe("#editor-area")) - (await barra())) < 3, "o editor fica logo abaixo da barra");

    // rolando, as abas do editor passam por baixo da barra: o arquivo aparece na faixa
    assert.equal(await page.locator("#dock-file").isVisible(), false, "com as abas à vista, o nome não aparece");
    // (com o Codespace desligado o editor é o último painel: abre espaço abaixo dele, como faz o terminal)
    await page.evaluate(() => {
      document.querySelector(".layout").style.marginBottom = "600px";
      window.scrollBy(0, 150);
    });
    await page.waitForTimeout(200);
    assert.ok(await page.locator("#dock-file").isVisible(), "o arquivo aparece na faixa");
    assert.equal((await page.textContent("#dock-file-name")).trim(), "index.html");
    const sobEditor = await topoDe("#editor-area");
    assert.ok(sobEditor < (await barra()), "o editor continua por baixo da barra (a tela não pulou)");

    // alteração não salva: o ponto laranja aparece também na faixa
    await page.evaluate(() => document.querySelector(".CodeMirror").CodeMirror.replaceRange("x", { line: 0, ch: 0 }));
    await page.waitForTimeout(100);
    assert.ok(await page.locator("#dock-file.dirty").count(), "o nome mostra que há alteração não salva");

    // um toque no nome volta ao editor, logo abaixo da barra, e o nome sai da faixa
    await page.tap("#dock-file");
    await page.waitForTimeout(300);
    assert.equal(await page.locator("#dock-file").isVisible(), false);
    await page.evaluate(() => (document.querySelector(".layout").style.marginBottom = ""));
    assert.ok(Math.abs((await topoDe("#editor-area")) - (await barra())) < 3, "as abas do editor ficam à vista");

    // um toque na faixa traz os arquivos de volta
    await page.tap('#dock [data-open="panel-files"]');
    await page.waitForTimeout(300);
    assert.ok(await visivel("panel-files"), "os arquivos voltam");
    assert.ok(Math.abs((await topoDe("#panel-files")) - (await barra())) < 3, "e a tela vai até eles");

    // rolar para baixo dobra os arquivos de novo, sem a tela pular
    await page.evaluate(() => window.scrollBy(0, 200));
    await page.waitForTimeout(100);
    await page.evaluate(() => window.scrollBy(0, document.getElementById("panel-files").offsetHeight));
    // ao rolar, o painel que saiu da tela se dobra
    await page.waitForSelector("#panel-files", { state: "hidden" });

    // voltar ao topo desdobra o último painel acima do conteúdo
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    assert.ok(await visivel("panel-files"), "no topo, os arquivos se desdobram");

    // janela aberta: a página de trás não rola
    await page.evaluate(() => window.scrollTo(0, 300));
    const antes = await page.evaluate(() => window.scrollY);
    await page.click("#btn-repo-settings");
    await page.waitForSelector("#modal-repo:not([hidden])");
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => window.scrollY), antes, "a página de trás fica parada");
    await page.click("#btn-repo-close");
    assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden", "fechou, rola de novo");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("repositório em que a conta só colabora: explica de quem é e o que fazer", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  const fake = fakeGithub();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 1366, height: 860 } });
    await page.route("https://api.github.com/**", async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const [status, body] = fake.handle(req.method(), new URL(req.url()).pathname, req.postDataJSON?.() ?? null);
      return route.fulfill({
        status,
        headers: { ...CORS, "content-type": "application/json" },
        body: body === null ? "" : JSON.stringify(body),
      });
    });
    await page.goto(site.url);
    await page.evaluate(() => {
      localStorage.setItem("vsx.token", "tok");
    });
    await page.reload();
    await skipSteps(page);
    await page.click(".repo-item >> text=turma");
    await page.waitForFunction(() => document.getElementById("repo-name").textContent === "turma");
    await page.click("#btn-repo-settings");
    await page.waitForSelector("#modal-repo:not([hidden])");
    await page.waitForFunction(() => document.getElementById("pages-status").hidden);
    assert.match(await page.textContent("#repo-visibility-hint"), /é de bob.*colaboradora/);
    assert.match(await page.textContent("#pages-hint"), /Só bob ou um administrador pode publicar/);
    assert.ok(await page.isDisabled('input[name="repo-visibility"][value="private"]'), "não dá para mudar");
    assert.ok(await page.isHidden("#btn-pages-publish"), "nem publicar");

    // o passo a passo: cada passo com o link da página certa do GitHub
    await page.click("#btn-pages-guide");
    await page.waitForSelector("#modal-guide:not([hidden])");
    assert.ok(await page.isHidden("#modal-repo"), "o passo a passo toma o lugar da janela");
    const links = await page.$$eval("#guide-body a", (nodes) => nodes.map((node) => node.href));
    // é para o dono: só as páginas do próprio repositório (nada de cópia na conta do aluno)
    assert.match(await page.textContent("#guide-title"), /Para bob/);
    assert.ok(links.every((href) => !href.includes("/alice")), "nenhum link para a conta de quem colabora");
    for (const href of [
      "https://github.com/bob/turma",
      "https://github.com/bob/turma/tree/main",
      "https://github.com/bob/turma/settings/pages",
      "https://bob.github.io/turma/",
      "https://github.com/bob/turma/actions",
    ]) {
      assert.ok(links.includes(href), `falta o link ${href}`);
    }
    assert.ok(
      await page.$$eval("#guide-body a", (nodes) => nodes.every((node) => node.target === "_blank")),
      "os links abrem numa aba nova",
    );
    assert.equal(await page.getAttribute("#btn-guide-account", "href"), "https://github.com/bob");
    await page.click("#btn-guide-back");
    await page.waitForSelector("#modal-repo:not([hidden])");
    assert.ok(await page.isHidden("#modal-guide"), "Voltar retorna à janela do repositório");
  } finally {
    await browser.close();
    await site.close();
  }
});

test("repositório vazio: explica em português, não mostra arquivos de outro e o primeiro commit funciona", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  const fake = fakeGithub();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 1366, height: 860 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://api.github.com/**", async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const [status, body] = fake.handle(req.method(), new URL(req.url()).pathname, req.postDataJSON?.() ?? null);
      return route.fulfill({
        status,
        headers: { ...CORS, "content-type": "application/json" },
        body: body === null ? "" : JSON.stringify(body),
      });
    });
    await page.goto(site.url);
    await page.evaluate(() => {
      localStorage.setItem("vsx.token", "tok");
    });
    await page.reload();
    await skipSteps(page);

    // primeiro um repositório com arquivos...
    await page.click(".repo-item >> text=alice/site");
    await page.waitForSelector(".tree-name >> text=index.html");

    // ...depois o vazio: a árvore não pode continuar com os arquivos do anterior
    await page.click(".repo-item >> text=alice/vazio");
    await page.waitForFunction(() => /Repositório vazio/.test(document.getElementById("file-tree").textContent));
    assert.equal(await page.textContent("#repo-name"), "vazio");
    assert.equal(await page.locator(".tree-name").count(), 0, "nenhum arquivo do repositório anterior");
    assert.match(await page.textContent("#file-tree"), /Repositório vazio/);
    assert.doesNotMatch(await page.textContent("#toast"), /empty|Git Repository/i, "nada em inglês");

    // o primeiro arquivo e o primeiro commit
    await page.click(".tree-root .tree-add");
    await page.fill("#dialog-input", "index.html");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector(".tree-name >> text=index.html");
    await page.click("#btn-commit");
    await page.fill("#commit-message", "primeiro arquivo");
    await page.click("#btn-commit-send");
    await page.waitForSelector("#modal-commit", { state: "hidden" });
    assert.deepEqual(fake.repos.get("alice/vazio").firstFile, { path: "index.html", message: "primeiro arquivo" });

    // Local com dois projetos: só o escolhido vai, e sem a pasta dele no caminho
    await page.click("#btn-close-repo");
    await page.waitForSelector('.tree-folder[data-path="Projeto1"]');
    await page.click(".tree-root .tree-add");
    await page.click("#btn-dialog-ok");
    await page.click('.tree-folder[data-path="Projeto2"] .tree-add');
    await page.fill("#dialog-input", "jogo.html");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector('.tree-file[data-path="Projeto2/jogo.html"]');
    await page.click("#btn-commit");
    assert.deepEqual(await page.locator(".menu-option").allTextContents(), ["Projeto1", "Projeto2"]);
    await page.click('.menu-option[data-id="Projeto1"]');
    await page.fill("#new-repo-name", "meu-site");
    await page.click("#btn-new-repo-create");
    await page.waitForFunction(() => /guardados em alice\/meu-site/.test(document.getElementById("toast").textContent));
    assert.deepEqual(fake.repos.get("alice/meu-site").sent, ["index.html", "script.js", "style.css"]);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("menu da conta: fork do vsx e sair (sem botão de sair solto na barra)", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  const fake = fakeGithub();
  let scopes = null;
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://api.github.com/**", async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const [status, body] = fake.handle(req.method(), new URL(req.url()).pathname, req.postDataJSON?.() ?? null);
      return route.fulfill({
        status,
        headers: {
          ...CORS,
          "content-type": "application/json",
          ...(scopes ? { "x-oauth-scopes": scopes, "access-control-expose-headers": "x-oauth-scopes" } : {}),
        },
        body: body === null ? "" : JSON.stringify(body),
      });
    });
    await page.goto(site.url);
    await page.evaluate(() => {
      localStorage.setItem("vsx.token", "tok");
    });
    await page.reload();
    await skipSteps(page);
    await page.waitForSelector(".repo-item");

    // na barra só fica o botão da conta; sair está dentro do menu
    assert.equal(await page.isVisible("#btn-logout"), false, "sem botão de sair na barra");
    await page.click("#btn-user");
    await page.waitForSelector("#user-menu:not([hidden])");
    assert.match(await page.textContent("#user-menu-head"), /alice/);
    assert.ok(await page.isVisible("#btn-fork-vsx"));
    assert.ok(await page.isVisible("#btn-logout"));
    assert.match(await page.textContent("#user-menu .credit"), /criado por Michel Alves/);

    // Esc fecha o menu
    await page.keyboard.press("Escape");
    await page.waitForSelector("#user-menu", { state: "hidden" });

    // fork do vsx: confirma, o GitHub cria alice/vsx, o vsx o publica no Pages e mostra o endereço
    await page.click("#btn-user");
    await page.click("#btn-fork-vsx");
    await page.waitForSelector("#modal-dialog:not([hidden])");
    assert.equal(await page.textContent("#dialog-title"), "Ter o seu próprio vsx");
    assert.match(await page.textContent("#dialog-text"), /https:[/][/]alice[.]github[.]io[/]vsx[/]/);
    await page.click("#btn-dialog-ok");
    await page.waitForFunction(() => document.getElementById("dialog-title").textContent === "Seu vsx está no ar");
    assert.ok(fake.repos.has("alice/vsx"), "o fork foi pedido ao GitHub");
    assert.deepEqual(fake.pages.get("alice/vsx")?.source, { branch: "main", path: "/" }, "Pages ligado no fork");
    assert.equal(await page.inputValue("#dialog-input"), "https://alice.github.io/vsx/");
    await page.click("#btn-dialog-cancel");
    await page.waitForSelector(".repo-item >> text=alice/vsx");

    // segurar um repositório: renomeia no GitHub e, com o nome escrito, apaga
    const hold = async (name) => {
      const box = await page.locator(`.repo-item[data-repo="${name}"]`).boundingBox();
      const touch = { x: box.x + 60, y: box.y + box.height / 2 };
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [touch] });
      await page.waitForSelector("#modal-menu:not([hidden])");
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await hold("bob/turma");
    assert.ok(await page.isDisabled('.menu-option[data-id="remove"]'), "de outra conta: não dá para apagar");
    await page.click("#btn-menu-cancel");
    await hold("alice/vazio");
    await page.click('.menu-option[data-id="rename"]');
    await page.fill("#dialog-input", "Meu Projeto");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector('.repo-item[data-repo="alice/Meu-Projeto"]');
    assert.ok(fake.repos.has("alice/Meu-Projeto") && !fake.repos.has("alice/vazio"));
    await hold("alice/Meu-Projeto");
    await page.click('.menu-option[data-id="remove"]');
    await page.fill("#dialog-input", "outro");
    await page.click("#btn-dialog-ok");
    assert.match(await page.textContent("#dialog-error"), /exatamente/);
    assert.ok(fake.repos.has("alice/Meu-Projeto"), "sem o nome certo, nada é apagado");
    await page.fill("#dialog-input", "Meu-Projeto");
    await page.click("#btn-dialog-ok");
    await page.waitForSelector('.repo-item[data-repo="alice/Meu-Projeto"]', { state: "detached" });
    assert.ok(!fake.repos.has("alice/Meu-Projeto"));
    // sem a permissão de apagar, o vsx pede antes
    scopes = "repo, codespace";
    await page.click("#btn-reload-repos");
    await page.waitForTimeout(300);
    await hold("alice/site");
    await page.click('.menu-option[data-id="remove"]');
    await page.waitForFunction(() => document.getElementById("dialog-title").textContent === "Permissão para apagar");
    await page.click("#btn-dialog-cancel");
    assert.ok(fake.repos.has("alice/site"));

    // sair pelo menu (como app instalado no celular: PWA)
    await page.evaluate(() => {
      const original = window.matchMedia.bind(window);
      window.matchMedia = (query) =>
        query.includes("display-mode: standalone") ? { matches: true, media: query, addEventListener() {} } : original(query);
      window.close = () => {}; // o navegador recusa fechar: o próximo voltar fecha
    });
    await page.click("#btn-user");
    await page.click("#btn-logout");
    await page.waitForSelector("#modal-exit:not([hidden])");
    assert.ok(await page.isHidden("#exit-codespace"), "o Codespace não está ligado");
    await page.check("#exit-github-check");
    await page.click("#btn-exit-ok");
    await page.waitForFunction((re) => new RegExp(re, "s").test(document.getElementById("toast").textContent), "desconectada.*(fechar o vsx|fechar esta janela)");
    await page.waitForFunction(() => !history.state?.vsxGuard);
    assert.equal(await page.textContent("#user-label"), "Conectar");
    assert.equal(await page.evaluate(() => localStorage.getItem("vsx.token")), null);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("fork no GitHub Pages: entra pelo vsx original, sem configurar nada", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  const fake = fakeGithub();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    // o vsx original e um fork de bob, servidos pelos mesmos arquivos locais
    for (const host of ["https://x3x31.github.io/vsx/", "https://bob.github.io/vsx/"]) {
      await page.route(`${host}**`, async (route) => {
        const url = new URL(route.request().url());
        const local = new URL(url.pathname.replace(/^[/]vsx[/]/, "/") + url.search, site.url);
        return route.fulfill({ response: await route.fetch({ url: local.toString() }) });
      });
    }
    await page.route("https://api.github.com/**", async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
      const [status, body] = fake.handle(req.method(), new URL(req.url()).pathname, req.postDataJSON?.() ?? null);
      return route.fulfill({
        status,
        headers: { ...CORS, "content-type": "application/json" },
        body: body === null ? "" : JSON.stringify(body),
      });
    });

    // alice já entrou no vsx original
    await page.goto("https://x3x31.github.io/vsx/");
    await page.evaluate(() => {
      localStorage.setItem("vsx.token", "tok");
    });

    // no fork, sem token: o login avisa que passa pelo vsx original
    await page.goto("https://bob.github.io/vsx/");
    await page.waitForSelector("#repo-list .empty-connect", { state: "attached" });
    await page.locator("#repo-list .empty-connect").evaluate((el) => el.click());
    await page.waitForSelector("#modal-connect:not([hidden])");
    assert.match(await page.textContent("#connect-text"), /x3x31[.]github[.]io/);
    await page.click("#btn-oauth");

    // o vsx original pede confirmação mostrando o endereço do fork
    await page.waitForURL("https://x3x31.github.io/vsx/");
    await page.waitForSelector("#modal-handoff:not([hidden])");
    assert.match(await page.textContent("#handoff-text"), /bob[.]github[.]io[/]vsx/);
    await page.click("#btn-handoff-ok");

    // de volta ao fork, conectado e sem o token na barra de endereço
    await page.waitForURL(/bob[.]github[.]io[/]vsx[/]/);
    await skipSteps(page);
    await page.waitForSelector(".repo-item");
    assert.equal(await page.textContent("#user-label"), "alice");
    assert.equal(page.url(), "https://bob.github.io/vsx/");

    // o fork se reconhece: o fork dele nasce de bob/vsx
    await page.click("#btn-user");
    await page.click("#btn-fork-vsx");
    await page.waitForSelector("#modal-dialog:not([hidden])");
    assert.match(await page.textContent("#dialog-text"), /cópia de bob[/]vsx/);
    await page.click("#btn-dialog-cancel");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("o vsx original não entrega o login a qualquer endereço", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block" });
    await page.route("https://x3x31.github.io/vsx/**", async (route) => {
      const url = new URL(route.request().url());
      const local = new URL(url.pathname.replace(/^[/]vsx[/]/, "/") + url.search, site.url);
      return route.fulfill({ response: await route.fetch({ url: local.toString() }) });
    });
    await page.route("https://api.github.com/**", (route) =>
      route.fulfill({ status: 200, headers: { ...CORS, "content-type": "application/json" }, body: "{}" }),
    );
    await page.goto("https://x3x31.github.io/vsx/?vsx_local=https://evil.example.com/");
    // endereço ignorado: o vsx abre como sempre, sem pedir conta
    await page.waitForSelector("#repo-list .empty-connect", { state: "attached" });
    const pending = await page.evaluate(() => sessionStorage.getItem("vsx.handoff"));
    assert.equal(pending, null, "endereço fora do GitHub Pages é ignorado");
    assert.equal(await page.isVisible("#modal-handoff"), false);
  } finally {
    await browser.close();
    await site.close();
  }
});
