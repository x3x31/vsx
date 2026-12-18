/**
 * A abertura: splash, vídeo, splash de novo e o vsx, que carrega por baixo.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { launchBrowser, startStaticServer } from "../helpers.mjs";

const shown = (page) => page.isVisible("#intro");
const loaded = (page) => page.waitForSelector("#modal-connect:not([hidden])", { state: "attached" });

test("splash, vídeo, splash e o vsx, que carrega embaixo", async () => {
  const site = await startStaticServer(undefined, { intro: true });
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
    const page = await context.newPage();
    const errors = [];
    // o que está por cima a cada quadro, na ordem em que apareceu
    await page.addInitScript(() => {
      window.stages = [];
      const look = () => {
        const [splash, intro] = ["splash", "intro"].map((id) => document.getElementById(id));
        if (splash && intro) {
          const layer = (node) => (getComputedStyle(node).display === "none" ? -1 : Number(getComputedStyle(node).zIndex));
          const top = Math.max(layer(splash), layer(intro));
          const now = top < 0 ? "vsx" : top === layer(splash) ? "splash" : "intro";
          if (window.stages.at(-1) !== now) window.stages.push(now);
        }
        requestAnimationFrame(look);
      };
      look();
    });
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto(site.url, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.getElementById("intro-video").currentTime > 0.3);

    // o vsx ficou pronto por baixo, com o vídeo ainda tocando
    await loaded(page);
    assert.ok(await shown(page));
    assert.ok(await page.evaluate(() => document.getElementById("modal-connect").inert));

    // o navegador só deixou tocar sem som: um toque liga
    if (await page.isVisible("#btn-intro-sound")) {
      await page.tap("#btn-intro-sound");
      assert.equal(await page.evaluate(() => document.getElementById("intro-video").muted), false);
    }

    await page.evaluate(() => document.getElementById("intro-video").dispatchEvent(new Event("ended")));
    assert.equal(await shown(page), false);
    await page.waitForSelector("#splash", { state: "hidden" });
    assert.deepEqual(await page.evaluate(() => window.stages), ["splash", "intro", "splash", "vsx"]);
    await page.tap("#btn-connect-cancel");
    assert.ok(await page.isHidden("#modal-connect"));

    // recarregar não repete
    await page.reload();
    await loaded(page);
    assert.equal(await shown(page), false);
    assert.deepEqual(errors, []);

    // numa abertura nova, Pular e o voltar do celular fecham só o vídeo
    for (const leave of [(p) => p.tap("#btn-intro-skip"), (p) => p.goBack().catch(() => {})]) {
      const other = await context.newPage();
      await other.goto(site.url);
      await loaded(other);
      await other.waitForFunction(() => document.getElementById("intro-video").currentTime > 0.3);
      assert.ok(await shown(other));
      await leave(other);
      await other.waitForSelector("#intro", { state: "hidden" });
      await other.waitForTimeout(700);
      assert.ok(await other.isVisible("#modal-connect"));
      await other.close();
    }
  } finally {
    await browser.close();
    await site.close();
  }
});

test("sem o vídeo, o vsx abre direto", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block" });
    await page.goto(site.url);
    await page.waitForSelector("#intro", { state: "hidden" });
    await page.waitForSelector("#splash", { state: "hidden" });
    await page.click("#btn-connect-cancel");
  } finally {
    await browser.close();
    await site.close();
  }
});
