/**
 * A abertura com música e o editor expandido.
 *
 * Abertura: a splash aparece com a música; com o vsx carregado, a música baixa
 * e para. Recarregar não repete.
 *
 * Editor expandido: o botão flutuante cobre os outros painéis e deixa a barra
 * superior. A página não dá zoom; com o editor expandido, a pinça e o Ctrl+roda
 * mudam só o tamanho do código. O botão e o voltar do celular devolvem o tamanho.
 *
 *   node --test test/e2e/expand.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

test("abertura: a splash com a música, que baixa e para quando o vsx carrega", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser({ args: ["--autoplay-policy=no-user-gesture-required"] });
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.addInitScript(() => {
      // nos testes a abertura fica de fora: aqui ela é o assunto
      Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false });
      window.audios = [];
      const Original = window.Audio;
      window.Audio = function (src) {
        const audio = new Original(src);
        window.audios.push(audio);
        return audio;
      };
    });
    await page.goto(site.url);
    await page.waitForFunction(() => window.audios.length === 1 && window.audios[0].currentTime > 0);
    assert.match(await page.evaluate(() => window.audios[0].src), /\/audio\/abertura\.m4a$/);

    await skipSteps(page);
    // carregou: em menos de 2 s a música baixou até parar
    await page.waitForFunction(() => window.audios[0].paused, null, { timeout: 4000 });
    assert.ok(await page.evaluate(() => window.audios[0].volume < 0.05));

    await page.reload();
    await skipSteps(page);
    assert.equal(await page.evaluate(() => window.audios.length), 0, "recarregar não repete");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("editor expandido: só a barra superior; zoom só no código", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(site.url);
    await skipSteps(page);

    // sem arquivo aberto, nada a expandir
    assert.ok(await page.isHidden("#btn-expand"));
    await page.locator("#file-tree .tree-name", { hasText: "index.html" }).first().evaluate((el) => el.click());
    await page.waitForSelector("#btn-expand");

    const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#editor-host .CodeMirror")).fontSize));
    const scale = () => page.evaluate(() => window.visualViewport.scale);
    const cdp = await context.newCDPSession(page);
    const pinch = async (x, y, from, to) => {
      const points = (d) => [{ x: x - d, y, id: 0 }, { x: x + d, y, id: 1 }];
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points(from) });
      for (let i = 1; i <= 8; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: points(from + ((to - from) * i) / 8) });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };

    // fora do expandido, a pinça não muda nada
    const box = await page.locator("#editor-host").boundingBox();
    await pinch(195, box.y + box.height / 2, 40, 120);
    assert.equal(await size(), 13);
    assert.equal(await scale(), 1);

    await page.tap("#btn-expand");
    assert.ok(await page.evaluate(() => document.documentElement.classList.contains("editor-max")));
    assert.equal(await page.getAttribute("#btn-expand", "aria-pressed"), "true");
    // o editor vai da barra superior até o fim da tela; a barra continua à vista
    const area = await page.locator("#editor-area").boundingBox();
    const bar = await page.locator("#titlebar").boundingBox();
    assert.ok(Math.abs(area.y - (bar.y + bar.height)) <= 1, `${area.y} x ${bar.y + bar.height}`);
    assert.ok(Math.abs(area.y + area.height - 844) <= 1, `${area.y + area.height}`);
    assert.ok(await page.isVisible("#btn-user"));
    assert.equal(await page.evaluate(() => document.elementFromPoint(195, 800).closest("#editor-area") !== null), true);

    // a pinça no código expandido aumenta só a letra (e os números das linhas)
    await pinch(195, area.y + area.height / 2, 40, 120);
    // o Chrome junta os movimentos: espera o último chegar
    await page.waitForFunction(() => parseFloat(getComputedStyle(document.querySelector("#editor-host .CodeMirror")).fontSize) >= 32);
    const bigger = await size();
    assert.equal(await scale(), 1);
    const gutter = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".CodeMirror-linenumber")).fontSize));
    assert.equal(gutter, bigger);

    // o voltar do celular devolve o tamanho; o código volta à letra normal
    await page.goBack().catch(() => {});
    await page.waitForFunction(() => !document.documentElement.classList.contains("editor-max"));
    assert.equal(await size(), 13);
    assert.ok(await page.isHidden("#modal-dialog").catch(() => true));

    // de novo expandido, a letra escolhida continua
    await page.tap("#btn-expand");
    assert.equal(await size(), bigger);
    await page.tap("#btn-expand");
    assert.equal(await page.getAttribute("#btn-expand", "aria-pressed"), "false");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("no computador: Ctrl+roda só muda o código expandido", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 1280, height: 800 } });
    await page.goto(site.url);
    await skipSteps(page);
    await page.locator("#file-tree .tree-name", { hasText: "index.html" }).first().evaluate((el) => el.click());
    await page.click("#btn-expand");
    const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#editor-host .CodeMirror")).fontSize));
    const area = await page.locator("#editor-area").boundingBox();
    assert.ok(area.width >= 1279, "cobre a barra lateral");

    await page.mouse.move(640, 400);
    await page.keyboard.down("Control");
    await page.mouse.wheel(0, -100);
    await page.keyboard.up("Control");
    await page.waitForFunction(() => parseFloat(getComputedStyle(document.querySelector("#editor-host .CodeMirror")).fontSize) > 13);
    await page.keyboard.press("Control+0");
    assert.equal(await size(), 13);

    // Esc no botão (o mesmo do voltar) devolve o tamanho
    await page.focus("#btn-expand");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains("editor-max")), false);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("Linguagens, Exemplos e Manual abrem abaixo da barra superior", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      const page = await browser.newPage({ serviceWorkers: "block", viewport });
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await page.goto(site.url);
      await skipSteps(page);
      for (const [item, screen] of [["#btn-languages", "#modal-languages"], ["#btn-examples", "#modal-examples"], ["#btn-manual", "#modal-manual"]]) {
        await page.click("#btn-user");
        await page.click(item);
        await page.waitForSelector(screen);
        const bar = await page.locator("#titlebar").boundingBox();
        const box = await page.locator(`${screen} .modal`).boundingBox();
        assert.ok(box.y >= bar.y + bar.height - 1, `${screen} ${viewport.width}: ${box.y} < ${bar.y + bar.height}`);
        // a barra continua à vista, sem nada por cima
        assert.ok(await page.evaluate(() => document.elementFromPoint(innerWidth - 30, 20)?.closest("#titlebar") !== null), screen);
        await page.keyboard.press("Escape");
        await page.waitForSelector(screen, { state: "hidden" });
      }
      // o manual veio dentro do vsx, sem abrir outra aba
      assert.equal(page.context().pages().length, 1);
      assert.match(await page.frameLocator("#manual-frame").locator("h1").first().textContent(), /\S/);
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
    await site.close();
  }
});
