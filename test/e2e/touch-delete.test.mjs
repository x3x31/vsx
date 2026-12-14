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
