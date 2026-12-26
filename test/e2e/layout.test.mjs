/**
 * Layout responsivo: no celular a página vira uma coluna (barra lateral →
 * editor → terminal), a barra superior fica grudada no topo e qualquer painel
 * pode ser recolhido. No desktop a barra lateral continua ao lado do editor.
 *
 *   npm run test:e2e
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeCodespace, launchBrowser, skipSteps, startStaticServer } from "../helpers.mjs";

/** O Codespace ligado: o painel do terminal pode abrir. Passa pelos passos. */
const pronto = async (page) => {
  await page.waitForFunction(() => document.getElementById("menu-codespace-title").textContent === "Desligar o Codespace");
  await skipSteps(page);
};

const caixa = (page, seletor) =>
  page.evaluate((sel) => {
    const node = document.querySelector(sel);
    const r = node.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
  }, seletor);

test("celular: editor e terminal descem para baixo da barra lateral", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    await fakeCodespace(page);
    await page.goto(site.url);
    await pronto(page);

    // tudo empilhado, um painel abaixo do outro
    const repos = await caixa(page, "#panel-repos");
    const arquivos = await caixa(page, "#panel-files");
    const editor = await caixa(page, "#editor-area");
    const terminal = await caixa(page, "#terminal");
    assert.ok(arquivos.bottom <= editor.top + 2, "o editor fica abaixo da barra lateral");
    assert.ok(editor.bottom <= terminal.top + 2, "o terminal fica abaixo do editor");
    assert.ok(repos.bottom <= arquivos.top + 2, "os arquivos ficam abaixo dos repositórios");

    // a página rola (nada fica fixo na tela)
    const altura = await page.evaluate(() => ({
      pagina: document.body.scrollHeight,
      tela: document.documentElement.clientHeight,
    }));
    assert.ok(altura.pagina > altura.tela + 100, "a página precisa rolar");

    // a barra superior continua no topo depois da rolagem
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(200);
    const topo = await caixa(page, ".titlebar");
    assert.ok(Math.abs(topo.top) < 2, "a barra superior fica grudada no topo");

    // os painéis rolam com a página
    const posicoes = await page.evaluate(() =>
      ["sidebar", "editor-area", "terminal"].map((id) => ({
        id,
        position: getComputedStyle(document.getElementById(id)).position,
      })),
    );
    for (const item of posicoes) {
      assert.notEqual(item.position, "fixed", `${item.id} não pode ficar fixo na tela`);
      assert.notEqual(item.position, "sticky", `${item.id} não pode grudar na tela`);
    }
  } finally {
    await browser.close();
    await site.close();
  }
});

test("painéis expansíveis: recolher, abrir e guardar o estado", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 1440, height: 900 } });
    await fakeCodespace(page);
    await page.goto(site.url);
    await pronto(page);

    // no desktop a barra lateral fica ao lado do editor
    const lateral = await caixa(page, "#sidebar");
    const painel = await caixa(page, ".panel-main");
    assert.ok(painel.left >= lateral.right - 1, "a barra lateral fica à esquerda");

    // recolher a barra lateral devolve o espaço ao editor
    const antes = painel.width;
    await page.click("#btn-toggle-sidebar");
    await page.waitForTimeout(200);
    // recolhida, sobra um trilho estreito com os atalhos dos painéis
    assert.ok((await caixa(page, "#sidebar")).width <= 50, "a barra lateral vira um trilho");
    assert.equal(await page.locator("#panel-repos").isVisible(), false, "os painéis somem");
    assert.ok(await page.locator("#sidebar-rail").isVisible(), "o trilho fica à vista");
    const depois = (await caixa(page, ".panel-main")).width;
    assert.ok(depois > antes + 200, "o editor cresce");
    assert.equal(
      await page.getAttribute("#btn-toggle-sidebar", "aria-pressed"),
      "true",
      "o botão avisa que o painel está recolhido",
    );
    await page.click("#btn-toggle-sidebar");
    await page.waitForTimeout(200);

    // recolher o terminal deixa só o cabeçalho
    await page.click("#btn-toggle-terminal");
    await page.waitForTimeout(200);
    assert.ok((await caixa(page, "#terminal")).height < 60, "o terminal encolhe até o cabeçalho");
    assert.equal(
      (await caixa(page, "#shell-view")).height,
      0,
      "a tela do terminal some",
    );
    assert.equal(
      await page.locator("#splitter-terminal").isVisible(),
      false,
      "a divisória do terminal some com ele",
    );
    await page.click("#btn-toggle-terminal");
    await page.waitForTimeout(200);

    // recolher o editor deixa só a barra de abas
    await page.click("#btn-toggle-editor");
    await page.waitForTimeout(200);
    assert.equal((await caixa(page, "#editor-host")).height, 0, "o editor some");
    assert.ok((await caixa(page, "#editor-area")).height < 80, "sobra a barra de abas");
    await page.click("#btn-toggle-editor");
    await page.waitForTimeout(200);

    // o estado fica guardado e volta no recarregamento
    await page.click("#btn-toggle-sidebar");
    await page.waitForTimeout(200);
    const guardado = await page.evaluate(() => localStorage.getItem("vsx.layout"));
    assert.match(guardado, /"collapsed"/, "o estado dos painéis é guardado");
    await page.reload();
    await pronto(page);
    assert.ok(await page.locator("#sidebar-rail").isVisible(), "a barra lateral continua recolhida");

    // um toque no trilho abre a barra lateral de novo
    await page.click('#sidebar-rail [data-open="panel-files"]');
    await page.waitForTimeout(200);
    assert.ok(await page.locator("#panel-files").isVisible(), "o trilho abre a barra lateral");
  } finally {
    await browser.close();
    await site.close();
  }
});

test("celular: barra superior fixa, nada passa da largura da tela e o Salvar avisa", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await fakeCodespace(page);
    await page.goto(site.url);
    await pronto(page);

    // a aba OpenCode (seletores de modelo e agente) cabe na tela
    await page.click("#tab-chat");
    await page.waitForTimeout(200);
    const largura = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(largura <= 390, `a página não pode passar da tela (${largura}px)`);
    const acoes = await caixa(page, "#chat-actions");
    assert.ok(acoes.right <= 390, "as ações do OpenCode ficam dentro da tela");

    // a barra superior é fixa: continua no topo depois de rolar até o fim
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".titlebar")).position), "fixed");
    assert.ok(Math.abs((await caixa(page, ".titlebar")).top) < 2, "a barra superior fica no topo");

    // o botão Salvar fica laranja quando há alteração para salvar
    await page.evaluate(() => {
      document.getElementById("btn-save").classList.add("dirty");
    });
    await page.waitForTimeout(300); // a cor muda com uma transição curta
    const cor = await page.evaluate(() => getComputedStyle(document.getElementById("btn-save")).borderColor);
    assert.equal(cor, "rgb(255, 184, 108)", "o Salvar muda de cor");

    // recolher a barra lateral deixa a faixa com os atalhos
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click("#btn-toggle-sidebar");
    await page.waitForTimeout(200);
    // no celular os painéis recolhidos viram botões na faixa da barra superior
    assert.ok(await page.locator("#dock").isVisible(), "sobra a faixa com os atalhos");
    assert.equal(await page.locator("#sidebar").isVisible(), false, "os painéis saem da página");
    await page.tap('#dock [data-open="panel-files"]');
    await page.waitForTimeout(200);
    assert.ok(await page.locator("#panel-files").isVisible(), "um toque na faixa abre os arquivos");
    assert.equal(await page.locator("#panel-repos").isVisible(), false, "os repositórios continuam dobrados");
  } finally {
    await browser.close();
    await site.close();
  }
});

test("celular: divisórias com botão de arrastar, faixa fixa no rodapé e botão para o fim da conversa", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({
      serviceWorkers: "block",
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await fakeCodespace(page);
    await page.goto(site.url);
    await pronto(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);

    // cada divisória tem um botão de segurar e arrastar
    for (const id of ["splitter-repos", "splitter-sidebar", "splitter-terminal"]) {
      assert.ok(await page.locator(`#${id}`).isVisible(), `#${id} aparece no celular`);
      const grip = await caixa(page, `#${id} .grip`);
      assert.ok(grip.width >= 40 && grip.height >= 10, `#${id} tem o botão de arrastar`);
    }

    // arrastar a divisória (com o dedo) muda a altura do painel acima dela
    const antes = await caixa(page, "#panel-repos");
    const divisoria = await caixa(page, "#splitter-repos");
    const x = divisoria.left + divisoria.width / 2;
    const y = divisoria.top + divisoria.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 120, { steps: 6 });
    await page.mouse.up();
    const depois = await caixa(page, "#panel-repos");
    assert.ok(Math.abs(depois.height - antes.height - 120) < 12, `a lista cresceu 120px (${antes.height} → ${depois.height})`);
    const salvo = await page.evaluate(() => JSON.parse(localStorage.getItem("vsx.layout")).mobile.repos);
    assert.ok(Math.abs(salvo - depois.height) < 2, "a altura fica guardada");

    // no topo, o que está abaixo da tela aparece na faixa fixa do rodapé
    await page.waitForSelector("#dock-bottom:not([hidden])");
    const faixa = await caixa(page, "#dock-bottom");
    assert.ok(Math.abs(faixa.bottom - 844) < 2, "a faixa fica presa no rodapé");
    const visiveis = () =>
      page.$$eval("#dock-bottom .dock-btn:not([hidden]) span", (nodes) => nodes.map((n) => n.textContent));
    assert.deepEqual(await visiveis(), ["Editor", "Terminal", "OpenCode"]);

    // um toque leva ao painel; o OpenCode abre a aba certa
    await page.click("#dock-bottom [data-tab=tab-chat]");
    await page.waitForTimeout(300);
    assert.ok(await page.isVisible("#chat-view"), "a aba OpenCode ficou à vista");
    const terminal = await caixa(page, "#terminal");
    const topo = await caixa(page, ".titlebar");
    assert.ok(Math.abs(terminal.top - topo.bottom) < 4, "o terminal fica logo abaixo da barra superior");
    assert.equal(await page.isVisible("#dock-bottom"), false, "sem nada abaixo, a faixa some");

    // histórico longo: rolado para cima, aparece o botão de ir ao fim
    await page.evaluate(() => {
      const log = document.getElementById("terminal-log");
      for (let i = 0; i < 80; i++) {
        const line = document.createElement("div");
        line.className = "term-line assistant";
        line.textContent = `mensagem ${i}`;
        log.append(line);
      }
      log.scrollTop = 0;
      log.dispatchEvent(new Event("scroll"));
    });
    await page.waitForSelector("#btn-chat-end:not([hidden])");
    await page.click("#btn-chat-end");
    await page.waitForSelector("#btn-chat-end", { state: "hidden" });
    const noFim = await page.evaluate(() => {
      const log = document.getElementById("terminal-log");
      return log.scrollHeight - log.scrollTop - log.clientHeight < 24;
    });
    assert.ok(noFim, "o botão leva o histórico até o fim");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await site.close();
  }
});

test("Codespace desligado: o terminal fica recolhido e só abre a janela de ligar; OpenCode só se escolhido", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    for (const phone of [true, false]) {
      const context = await browser.newContext({
        serviceWorkers: "block",
        viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
        isMobile: phone,
        hasTouch: phone,
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await fakeCodespace(page, { on: false, ai: null });
      await page.goto(site.url);
      await skipSteps(page);

      // só a aba Terminal, recolhida embaixo da tela
      const aba = phone ? "#dock-bottom [data-tab=tab-shell]" : "#tab-shell";
      const abaChat = phone ? "#dock-bottom [data-tab=tab-chat]" : "#tab-chat";
      await page.waitForSelector(aba);
      assert.ok(Math.abs((await caixa(page, phone ? "#dock-bottom" : "#terminal")).bottom - (phone ? 844 : 800)) < 40);
      assert.ok(await page.isHidden(abaChat), "a aba OpenCode não aparece");
      assert.ok(await page.isHidden("#shell-view"));

      if (phone) {
        // com um arquivo aberto (e em foco) a faixa continua; com o teclado, sai da frente
        await page.click("#file-tree >> text=index.html");
        await page.waitForFunction(() => document.querySelector(".CodeMirror-focused"));
        assert.ok(await page.isVisible(aba), "a aba Terminal continua à mão com o arquivo aberto");

        // o + da sanfona (Executar e os outros) flutua no corpo do editor, na parte que está na tela
        for (const top of [650, 500, 300, 160]) {
          await page.evaluate((y) => window.scrollBy(0, document.getElementById("editor-area").getBoundingClientRect().top - y), top);
          await page.waitForTimeout(250);
          const vao = await page.evaluate(() => {
            const box = document.getElementById("btn-float-toggle").getBoundingClientRect();
            // o que se toca naquele ponto é o botão mesmo, e não a faixa por cima dele
            const alvo = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            return {
              editor: document.getElementById("editor-area").getBoundingClientRect().top,
              baixo: document.getElementById("dock-bottom").getBoundingClientRect().top - box.bottom,
              direita: innerWidth - box.right,
              tocavel: Boolean(alvo?.closest("#btn-float-toggle")),
            };
          });
          assert.ok(vao.baixo > 4 && vao.baixo < 30 && vao.direita < 30 && vao.tocavel, JSON.stringify({ top, ...vao }));
        }

        // arrastar a divisória com o cursor de texto no editor: ela acompanha o
        // dedo, e a página não rola
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);
        await page.evaluate(() => {
          document.querySelector(".CodeMirror").CodeMirror.focus();
          window.scrollBy(0, document.getElementById("splitter-sidebar").getBoundingClientRect().top - 500);
        });
        await page.waitForTimeout(300);
        const grip = await caixa(page, "#splitter-sidebar");
        const rolagem = await page.evaluate(() => scrollY);
        await page.mouse.move(195, grip.top + grip.height / 2);
        await page.mouse.down();
        for (const y of [470, 420, 360, 300, 380, 520, 560]) {
          await page.mouse.move(195, y);
          await page.waitForTimeout(50);
          assert.ok(Math.abs(((b) => b.top + b.height / 2)(await caixa(page, "#splitter-sidebar")) - y) < 3, `a divisória fica sob o dedo (${y})`);
          assert.equal(await page.evaluate(() => scrollY), rolagem, "a página não rola");
        }
        await page.mouse.up();

        // sem divisória embaixo: o editor vai até a faixa, mesmo com uma altura arrastada antes
        assert.ok(await page.isHidden("#splitter-terminal"), "não há divisória com o Codespace desligado");
        await page.evaluate(() => {
          document.getElementById("editor-area").style.setProperty("--m-h", "300px");
          window.scrollTo(0, document.body.scrollHeight);
        });
        await page.waitForFunction(() => {
          const editor = document.getElementById("editor-area").getBoundingClientRect();
          return Math.abs(editor.bottom - document.getElementById("dock-bottom").getBoundingClientRect().top) < 2;
        });
        await page.evaluate(() => document.getElementById("editor-area").style.removeProperty("--m-h"));
        await page.setViewportSize({ width: 390, height: 480 });
        await page.waitForSelector("#dock-bottom", { state: "hidden" });
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForSelector(aba);
      }

      // tocar na aba (ou na seta de expandir) abre a janela de ligar, e o painel não expande
      for (const alvo of phone ? [aba] : [aba, "#btn-toggle-terminal"]) {
        await page.click(alvo);
        await page.waitForSelector("#modal-opencode:not([hidden])");
        await page.click("#btn-opencode-close");
        assert.ok(await page.isHidden("#shell-view"), "o painel continua recolhido");
      }

      // liga só com o terminal: o painel abre, sem a aba OpenCode
      const ligar = async (ia) => {
        await page.click("#btn-user");
        await page.click("#btn-menu-codespace");
        assert.ok(await page.isVisible('input[value="none"]'), "Sem IA fica à vista, sem abrir a lista");
        await page.evaluate(() => (document.getElementById("ai-more").open = true));
        await page.check(`input[name="ai-tool"][value="${ia}"]`);
        await page.click("#btn-opencode-codespace");
        await page.waitForSelector("#modal-opencode", { state: "hidden", timeout: 20000 });
      };
      await ligar("none");
      await page.waitForSelector("#shell-view:not([hidden])");
      assert.ok(await page.isVisible("#tab-shell"));
      assert.ok(await page.isHidden("#tab-chat"), "sem o OpenCode escolhido, a aba não aparece");

      // escolhendo o OpenCode, a aba aparece; a escolha vale na próxima abertura
      // (ligado, o item do menu desliga; depois liga de novo com a IA)
      await page.click("#btn-user");
      await page.click("#btn-menu-codespace");
      await page.waitForFunction(() => document.getElementById("menu-codespace-title").textContent === "Ligar o Codespace");
      await ligar("opencode");
      await page.waitForSelector("#tab-chat:not([hidden])");
      await page.reload();
      await pronto(page);
      assert.ok(await page.isVisible("#tab-chat"));

      // desligar recolhe de novo e esconde a aba
      // pelo menu da conta, ligado, o item desliga direto
      await page.click("#btn-user");
      await page.click("#btn-menu-codespace");
      await page.waitForFunction(() => document.getElementById("tab-chat").hidden);
      assert.ok(await page.isHidden("#shell-view"));
      assert.deepEqual(errors, []);
      await context.close();
    }
  } finally {
    await browser.close();
    await site.close();
  }
});

test("celular: tocar no nome de um painel amplia o painel entre as barras de cima e de baixo", async () => {
  const site = await startStaticServer();
  const browser = await launchBrowser();
  try {
    for (const on of [false, true]) {
      const context = await browser.newContext({
        serviceWorkers: "block",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await fakeCodespace(page, { on });
      await page.goto(site.url);
      if (on) await pronto(page);
      else await skipSteps(page);

      const ampliado = (id) =>
        page.waitForFunction(
          (panel) => {
            const box = document.getElementById(panel).getBoundingClientRect();
            const top = document.getElementById("titlebar").getBoundingClientRect().bottom;
            const dock = document.getElementById("dock-bottom");
            const keys = document.body.classList.contains("keys-on") ? document.getElementById("shell-keys").offsetHeight : 0;
            const bottom = dock.hidden ? innerHeight - keys : dock.getBoundingClientRect().top;
            return Math.abs(box.top - top) < 3 && Math.abs(box.bottom - bottom) < 3;
          },
          id,
          { timeout: 5000 },
        );

      // da lista de repositórios para os arquivos, pela faixa de baixo
      await page.tap('[data-fill="panel-repos"]');
      await ampliado("panel-repos");
      await page.tap('#dock-bottom [data-goto="panel-files"]');
      await ampliado("panel-files");

      // pelo título de cada painel
      assert.equal((await page.textContent("#editor-area .panel-name")).trim(), "Editor", "o editor tem nome, como os outros");
      for (const id of ["panel-repos", "panel-files", "editor-area"]) {
        await page.evaluate((panel) => {
          document.querySelector('#dock [data-open="panel-repos"]:not([hidden])') && window.scrollTo(0, 0);
          document.getElementById(panel).scrollIntoView({ block: "center" });
        }, id);
        await page.waitForTimeout(200);
        const alvo = page.locator(`[data-fill="${id}"]`);
        if (await alvo.isVisible()) await alvo.tap();
        else await page.tap(`#dock [data-open="${id}"]`);
        await ampliado(id);
      }

      // outro toque no título devolve o tamanho de antes
      await page.waitForTimeout(200);
      await page.tap('[data-fill="editor-area"]');
      assert.equal(await page.locator(".full").count(), 0, "o segundo toque desfaz");

      // pelos nomes nas faixas
      await page.tap('#dock [data-open="panel-files"]');
      await ampliado("panel-files");
      await page.tap('#dock-bottom [data-goto="editor-area"]');
      await ampliado("editor-area");
      if (on) {
        await page.tap('#dock-bottom [data-tab="tab-shell"]');
        await ampliado("terminal");
      }
      assert.deepEqual(errors, []);
      await context.close();
    }
  } finally {
    await browser.close();
    await site.close();
  }
});
