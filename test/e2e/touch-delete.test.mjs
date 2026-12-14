/**
 * Apagar no teclado do Android: a tecla chega sem nome (código 229) e quem
 * apaga é o navegador. O texto inteiro precisa sair, linha por linha, com
 * toques separados ou com a tecla segurada.
 *
 *   node --test test/e2e/touch-delete.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeCodespace, launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

const ANDROID =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
const TEXT = "ab\n\n  cd\nef";

test("Android: o apagar passa do começo da linha para a linha de cima", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({
      serviceWorkers: "block",
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      userAgent: ANDROID,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await fakeCodespace(page, { on: false, ai: null });
    await page.goto(site.url);
    await skipSteps(page);
    await page.click("#file-tree >> text=index.html");
    await page.waitForFunction(() => document.querySelector(".CodeMirror-focused"));
    const cdp = await context.newCDPSession(page);

    const value = () => page.evaluate(() => document.querySelector(".CodeMirror").CodeMirror.getValue());
    const start = async (text, line, ch) => {
      await page.evaluate(
        ([t, l, c]) => {
          const { CodeMirror: cm } = document.querySelector(".CodeMirror");
          cm.setValue(t);
          cm.setCursor(l, c);
          cm.focus();
        },
        [text, line, ch],
      );
      await page.waitForTimeout(150);
    };
    const backspace = async () => {
      const key = { windowsVirtualKeyCode: 229, key: "Unidentified" };
      await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...key, commands: ["deleteBackward"] });
      await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", ...key });
    };

    // com e sem o aviso antes de apagar (beforeinput), que nem todo teclado dá
    for (const silent of [false, true]) {
      if (silent) {
        await page.evaluate(() => window.addEventListener("beforeinput", (e) => e.stopImmediatePropagation(), true));
      }
      for (const wait of [150, 0]) {
        await start(TEXT, 3, 2);
        for (let left = TEXT.length - 1; left >= 0; left--) {
          await backspace();
          if (!wait) continue;
          await page.waitForTimeout(wait);
          assert.equal(await value(), TEXT.slice(0, left), `um caractere por toque (silent=${silent})`);
        }
        await page.waitForTimeout(150);
        assert.equal(await value(), "", `tudo apagado (silent=${silent}, espera=${wait})`);
      }

      // no meio do texto: junta com a de cima e o resto da linha vai junto
      await start("um\ndois\ntres", 1, 0);
      await backspace();
      await page.waitForTimeout(150);
      assert.equal(await value(), "umdois\ntres");
      await backspace();
      await page.waitForTimeout(150);
      assert.equal(await value(), "udois\ntres");
    }

    // palavra digitada com sugestão do teclado (composição), apagada em seguida
    await start("um\n", 1, 0);
    await cdp.send("Input.imeSetComposition", { text: "oi", selectionStart: 2, selectionEnd: 2 });
    await cdp.send("Input.imeSetComposition", { text: "o", selectionStart: 1, selectionEnd: 1 });
    await cdp.send("Input.imeSetComposition", { text: "", selectionStart: 0, selectionEnd: 0 });
    await backspace();
    await page.waitForTimeout(150);
    assert.equal(await value(), "um");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("celular: o teclado sobe e desce, o dedo rola, e o editor não se solta da faixa do rodapé", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const size = { width: 390, height: 780 };
    const context = await browser.newContext({ serviceWorkers: "block", viewport: size, isMobile: true, hasTouch: true, userAgent: ANDROID });
    const page = await context.newPage();
    await fakeCodespace(page, { on: false, ai: null });
    await page.goto(site.url);
    await skipSteps(page);
    await page.click("#file-tree >> text=index.html");
    await page.waitForFunction(() => document.querySelector(".CodeMirror-focused"));
    const cdp = await context.newCDPSession(page);
    const gap = () =>
      page.evaluate(() => {
        const bar = document.getElementById("dock-bottom");
        const floor = bar.hidden ? innerHeight : bar.getBoundingClientRect().top;
        return Math.round(floor - document.getElementById("editor-area").getBoundingClientRect().bottom);
      });
    const drag = async (from, to) => {
      const gaps = [];
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: from }] });
      await page.waitForTimeout(500);
      for (let i = 1; i <= 10; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200, y: from + ((to - from) * i) / 10 }] });
        await page.waitForTimeout(16);
        gaps.push(await gap());
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(300);
      return Math.max(...gaps, await gap());
    };
    // a página não é mais alta que a parte visível, mesmo com a barra de endereço à vista
    assert.equal(
      await page.evaluate(() => getComputedStyle(document.querySelector(".app")).minHeight),
      await page.evaluate(() => document.documentElement.style.getPropertyValue("--vvh")),
    );
    for (let round = 0; round < 2; round++) {
      await page.touchscreen.tap(200, 400);
      await page.setViewportSize({ width: 390, height: 430 });
      await page.waitForTimeout(400);
      assert.ok((await drag(380, 180)) <= 1, "com o teclado aberto");
      await page.setViewportSize(size);
      await page.waitForTimeout(700);
      assert.ok(await page.evaluate(() => document.getElementById("panel-files").classList.contains("docked")), "o teclado não desdobra Arquivos");
      assert.ok(Math.abs(await gap()) <= 1, "sem o teclado, colado na faixa");
      assert.ok((await drag(620, 220)) <= 1, "segurar e rolar");
    }
    // com o dedo, a aba Arquivos ainda volta
    await drag(250, 650);
    assert.ok(await page.isVisible("#panel-files"));
    assert.ok((await drag(650, 150)) <= 1);
  } finally {
    await browser.close();
    await site.close();
  }
});
