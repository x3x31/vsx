/**
 * O editor expandido e as telas abaixo da barra superior.
 *
 * Editor expandido: o botão flutuante (logo acima do Executar) cobre os outros
 * painéis e deixa só a primeira linha da barra superior; o Commit & Push passa
 * para a pilha de botões, onde o Salvar sempre está. Sem o GitHub conectado, o
 * celular fica sem a segunda linha da barra (Local e os botões). Alteração não
 * salva põe no + o pontinho do Salvar, que pulsa ao aparecer. O cursor continua à vista quando o teclado sobe.
 * A página não dá zoom; no Editor, expandido ou não, a pinça e o Ctrl+roda mudam
 * só o tamanho do código. O botão e o voltar do celular devolvem o tamanho.
 *
 * Commit & Push pergunta antes de salvar. O menu da conta abre por cima das
 * telas abaixo da barra (Linguagens, Exemplos e Manual).
 *
 *   node --test test/e2e/expand.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import pw from "playwright";
import { launchBrowser, openFloat, skipSteps, startStaticServer } from "../helpers.mjs";

test("editor expandido: só a barra superior; zoom só no código, expandido ou não", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(site.url);
    await skipSteps(page);

    // sem o GitHub, a barra fica só com a primeira linha
    for (const id of ["#repo-bar", "#btn-save", "#btn-commit"]) assert.ok(await page.isHidden(id), id);
    // sem arquivo aberto, nada a expandir
    assert.ok(await page.isHidden("#btn-float-toggle"));
    await page.locator("#file-tree .tree-name", { hasText: "index.html" }).first().evaluate((el) => el.click());
    // fora do expandido também: a sanfona começa fechada, só com o +
    await page.waitForSelector("#btn-float-toggle");
    for (const id of ["#btn-float-undo", "#btn-expand", "#btn-run"]) assert.ok(await page.isHidden(id), id);

    const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#editor-host .CodeMirror")).fontSize));
    const scale = () => page.evaluate(() => window.visualViewport.scale);
    const cdp = await context.newCDPSession(page);
    const pinch = async (x, y, from, to) => {
      const points = (d) => [{ x: x - d, y, id: 0 }, { x: x + d, y, id: 1 }];
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points(from) });
      for (let i = 1; i <= 8; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: points(from + ((to - from) * i) / 8) });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };

    // fora do expandido, a pinça no código também muda só a letra; a página não
    const box = await page.locator("#editor-host").boundingBox();
    await pinch(195, box.y + box.height / 2, 40, 80);
    await page.waitForFunction(() => parseFloat(getComputedStyle(document.querySelector("#editor-host .CodeMirror")).fontSize) > 20);
    assert.equal(await scale(), 1);
    // fora do código (na barra superior), a pinça não muda nada
    const grown = await size();
    await pinch(195, 24, 40, 80);
    assert.equal(await size(), grown);
    assert.equal(await scale(), 1);
    // e volta à letra normal para o resto do teste
    await pinch(195, box.y + box.height / 2, 80, 40);
    await page.waitForFunction(() => parseFloat(getComputedStyle(document.querySelector("#editor-host .CodeMirror")).fontSize) <= 13.5);

    await openFloat(page);
    await page.waitForTimeout(400);
    // aberta: Desfazer, Salvar, expandir e Executar, sem o Commit & Push
    for (const id of ["#btn-float-undo", "#btn-float-save", "#btn-expand", "#btn-run"]) assert.ok(await page.isVisible(id), id);
    assert.ok(await page.isHidden("#btn-float-commit"));
    // fechar a sanfona pelo toque não deixa o botão com cara de selecionado
    await page.tap("#btn-float-toggle");
    await page.waitForTimeout(300);
    assert.notEqual(await page.evaluate(() => document.activeElement?.id), "btn-float-toggle");
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById("btn-float-toggle")).backgroundColor), "rgb(255, 230, 0)");
    await openFloat(page);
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
    // a linha do projeto, do Salvar e do Publicar sai; Salvar e Commit & Push ficam na pilha
    for (const id of ["#repo-bar", "#btn-save", "#btn-repo-settings", "#btn-commit"]) assert.ok(await page.isHidden(id), id);
    // a sanfona começa fechada: só o +, maior que os outros
    for (const id of ["#btn-float-undo", "#btn-float-save", "#btn-float-commit", "#btn-expand", "#btn-run"]) assert.ok(await page.isHidden(id), id);
    assert.ok(await page.isVisible("#btn-float-toggle"));
    assert.equal((await page.locator("#btn-float-toggle").boundingBox()).width, 56);
    await page.tap("#btn-float-toggle");
    await page.waitForTimeout(900); // o efeito de abrir (o botão mais longe sai por último)
    assert.equal(await page.getAttribute("#btn-float-toggle", "aria-expanded"), "true");
    // o Executar, só com o ícone, logo acima do x
    assert.equal((await page.locator("#btn-run").boundingBox()).width, 44);
    const stack = [];
    // sem o GitHub conectado, o enviar (Commit & Push) não aparece
    assert.ok(await page.isHidden("#btn-float-commit"), "sem enviar sem o GitHub");
    for (const id of ["#btn-float-undo", "#btn-float-save", "#btn-expand", "#btn-run", "#btn-float-toggle"]) stack.push(await page.locator(id).boundingBox());
    for (let i = 1; i < stack.length; i++) assert.ok(stack[i - 1].y + stack[i - 1].height <= stack[i].y, `pilha ${i}`);

    // Desfazer volta a última edição; editar põe o pontinho no +, que pulsa
    assert.ok(await page.isDisabled("#btn-float-undo"));
    assert.ok(await page.isHidden("#float-dot"));
    await page.evaluate(() => document.querySelector("#editor-host .CodeMirror").CodeMirror.replaceRange("x", { line: 0, ch: 0 }));
    assert.ok(await page.isEnabled("#btn-float-undo"));
    assert.ok(await page.isEnabled("#btn-float-save"));
    assert.ok(await page.evaluate(() => document.getElementById("float-dot").getAnimations().length > 0), "pulso");
    // aberta, o pontinho fica no Salvar, não no +
    assert.ok(await page.isHidden("#float-dot"));
    assert.ok(await page.evaluate(() => document.getElementById("btn-float-save").classList.contains("dirty")));
    // fechando, o pontinho volta voando do Salvar e chega ao + antes de os botões sumirem
    const flying = () =>
      page.evaluate(() => ({
        stack: document.getElementById("float-stack").classList.contains("dot-flying"),
        moves: document.getElementById("float-dot").getAnimations().some((a) => a.effect.getKeyframes().some((k) => k.transform?.startsWith("translate("))),
      }));
    await page.tap("#btn-float-toggle");
    assert.deepEqual(await flying(), { stack: true, moves: true });
    await page.waitForFunction(() => !document.getElementById("float-stack").classList.contains("dot-flying"));
    assert.ok(await page.evaluate(() => document.getElementById("float-stack").classList.contains("closing")), "chegou antes de a sanfona terminar de fechar");
    await page.waitForTimeout(300);
    assert.ok(await page.isVisible("#float-dot"));
    // abrindo, ele sai do + e vai até o Salvar
    await page.tap("#btn-float-toggle");
    assert.deepEqual(await flying(), { stack: true, moves: true });
    await page.waitForTimeout(900);
    assert.ok(await page.isHidden("#float-dot"));
    await page.tap("#btn-float-undo");
    assert.ok(await page.evaluate(() => document.querySelector("#editor-host .CodeMirror").CodeMirror.getLine(0).startsWith("<!DOCTYPE")));
    assert.ok(await page.isDisabled("#btn-float-undo"));
    // o Salvar da pilha salva e o pontinho some
    await page.tap("#btn-float-save");
    await page.waitForSelector("#float-dot", { state: "hidden" });

    // a pinça no código expandido aumenta só a letra (e os números das linhas)
    await pinch(195, area.y + area.height / 2, 40, 120);
    // o Chrome junta os movimentos: espera o último chegar
    await page.waitForFunction(() => parseFloat(getComputedStyle(document.querySelector("#editor-host .CodeMirror")).fontSize) >= 32);
    const bigger = await size();
    assert.equal(await scale(), 1);
    const gutter = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".CodeMirror-linenumber")).fontSize));
    assert.equal(gutter, bigger);

    // o voltar do celular devolve o tamanho; a letra escolhida continua
    await page.goBack().catch(() => {});
    await page.waitForFunction(() => !document.documentElement.classList.contains("editor-max"));
    assert.equal(await size(), bigger);
    assert.ok(await page.isHidden("#modal-dialog").catch(() => true));

    // de novo expandido, a letra escolhida continua; a sanfona volta fechada
    await openFloat(page);
    await page.tap("#btn-expand");
    assert.equal(await size(), bigger);
    assert.ok(await page.isHidden("#btn-expand"));
    // fora do expandido, o expandir fica logo acima do Executar; o Salvar continua na pilha
    await page.tap("#btn-float-toggle");
    await page.tap("#btn-expand");
    assert.equal(await page.getAttribute("#btn-expand", "aria-pressed"), "false");
    assert.ok(await page.isHidden("#btn-save"));
    await openFloat(page);
    await page.waitForTimeout(400);
    const [expand, run] = [await page.locator("#btn-expand").boundingBox(), await page.locator("#btn-run").boundingBox()];
    assert.ok(expand.y + expand.height <= run.y && Math.abs(expand.x + expand.width - (run.x + run.width)) <= 1, "sobre o Executar");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("no computador: Ctrl+roda muda o código, expandido ou não", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 1280, height: 800 } });
    await page.goto(site.url);
    await skipSteps(page);
    await page.locator("#file-tree .tree-name", { hasText: "index.html" }).first().evaluate((el) => el.click());
    await openFloat(page);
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
    await page.evaluate(() => document.getElementById("btn-expand").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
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
        // no celular só fica a linha principal da barra, sem o espaço das outras
        if (viewport.width < 800) assert.ok(bar.height <= 52, `barra com ${bar.height}px`);
        const box = await page.locator(`${screen} .modal`).boundingBox();
        assert.ok(box.y >= bar.y + bar.height - 1, `${screen} ${viewport.width}: ${box.y} < ${bar.y + bar.height}`);
        // a barra continua à vista, sem nada por cima
        assert.ok(await page.evaluate(() => document.elementFromPoint(innerWidth - 30, 20)?.closest("#titlebar") !== null), screen);
        // o menu da conta abre por cima da tela
        await page.click("#btn-user");
        const entry = await page.locator("#btn-examples").boundingBox();
        assert.ok(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("#user-menu") !== null, [entry.x + 20, entry.y + entry.height / 2]), `menu sobre ${screen}`);
        await page.click("#btn-user");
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

test("Commit & Push pergunta antes de salvar, e fechar um arquivo não salvo pede confirmação", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    await page.goto(site.url);
    await skipSteps(page);
    await page.locator("#file-tree .tree-name", { hasText: "index.html" }).first().evaluate((el) => el.click());
    await page.waitForSelector(".tab.active");
    await page.evaluate(() => document.querySelector("#editor-host .CodeMirror").CodeMirror.replaceRange("<!-- novo -->\n", { line: 0, ch: 0 }));
    const dirty = () => page.evaluate(() => document.querySelector(".tab.active").classList.contains("dirty"));
    assert.ok(await dirty());

    await page.locator("#btn-commit").evaluate((b) => b.click()); // no celular sem GitHub a linha dele some
    await page.waitForSelector("#modal-dialog:not([hidden])");
    assert.equal(await page.textContent("#dialog-title"), "Salvar antes de enviar?");
    await page.click("#btn-dialog-cancel");
    await page.waitForSelector("#modal-dialog", { state: "hidden" });
    assert.ok(await dirty(), "cancelar não salva");

    // confirmando, salva e segue (sem conta, pede para conectar)
    await page.locator("#btn-commit").evaluate((b) => b.click()); // no celular sem GitHub a linha dele some
    await page.click("#btn-dialog-ok");
    await page.waitForSelector("#modal-connect:not([hidden])");
    assert.equal(await dirty(), false);
    await page.click("#btn-connect-cancel");

    // fechar um arquivo não salvo pede confirmação
    await page.evaluate(() => document.querySelector("#editor-host .CodeMirror").CodeMirror.replaceRange("<!-- outro -->\n", { line: 0, ch: 0 }));
    await page.click(".tab.active .tab-close");
    await page.waitForSelector("#modal-dialog:not([hidden])");
    assert.equal(await page.textContent("#dialog-title"), "Fechar sem salvar?");
    await page.click("#btn-dialog-cancel");
    assert.equal(await page.locator(".tab").count(), 1, "cancelar mantém o arquivo aberto");
    await page.click(".tab.active .tab-close");
    await page.click("#btn-dialog-ok");
    await page.waitForFunction(() => !document.querySelector(".tab"));
    // sem nenhum arquivo aberto, nada para salvar
    assert.ok(await page.isDisabled("#btn-save"), "o Salvar desabilita depois de fechar sem salvar");
  } finally {
    await browser.close();
    await site.close();
  }
});

test("editor expandido: com o teclado, o cursor continua à vista e com foco", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    for (const zoom of [13, 24, 32]) {
      const context = await browser.newContext({ ...pw.devices["Pixel 5"], serviceWorkers: "block" });
      await context.addInitScript((z) => localStorage.setItem("vsx.codeSize", String(z)), zoom);
      const page = await context.newPage();
      await page.goto(site.url);
      await skipSteps(page);
      await page.locator("#file-tree .tree-name", { hasText: "index.html" }).first().evaluate((el) => el.click());
      await openFloat(page);
      await page.tap("#btn-expand");
      await page.waitForTimeout(400);
      // toca na última linha do código, à esquerda (longe da pilha de botões)
      await page.evaluate(() => document.querySelector("#editor-host .CodeMirror").CodeMirror.scrollTo(null, 1e6));
      await page.waitForTimeout(200);
      const y = await page.evaluate(() => {
        const cm = document.querySelector("#editor-host .CodeMirror").CodeMirror;
        return Math.round(cm.charCoords({ line: cm.lastLine(), ch: 0 }, "window").top + 4);
      });
      await page.touchscreen.tap(70, y);
      await page.waitForTimeout(300);
      const cm = () =>
        page.evaluate(() => {
          const editor = document.querySelector("#editor-host .CodeMirror").CodeMirror;
          return { focus: editor.hasFocus(), bottom: editor.cursorCoords(false, "window").bottom, height: innerHeight };
        });
      assert.ok((await cm()).focus, `foco antes, letra ${zoom}`);
      // o teclado sobe: a tela encolhe
      const size = page.viewportSize();
      await page.setViewportSize({ width: size.width, height: size.height - 320 });
      await page.waitForTimeout(600);
      const after = await cm();
      assert.ok(after.focus, `foco depois, letra ${zoom}`);
      assert.ok(after.bottom <= after.height, `cursor à vista, letra ${zoom}: ${after.bottom} > ${after.height}`);
      await context.close();
    }
  } finally {
    await browser.close();
    await site.close();
  }
});
