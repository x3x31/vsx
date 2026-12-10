/**
 * Fork sem configuração: o vsx descobre o próprio endereço e repositório, a
 * ponte aceita a página do fork e o vsx original só entrega o login ao vsx
 * local e a forks no GitHub Pages.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONFIG, detectSite, isLoginApp } from "../js/config.js";
import { handoffAllowed, handoffKind } from "../js/auth.js";
import { siteFor } from "../server/config.js";

test("detectSite: endereço do GitHub Pages vira site e repositório", () => {
  assert.deepEqual(detectSite("https://Aluna.github.io/vsx/"), {
    appUrl: "https://aluna.github.io/vsx/",
    repo: "aluna/vsx",
  });
  assert.deepEqual(detectSite("https://bob.github.io/meu-vsx/index.html?x=1#y"), {
    appUrl: "https://bob.github.io/meu-vsx/",
    repo: "bob/meu-vsx",
  });
  assert.deepEqual(detectSite("https://ana.github.io/"), {
    appUrl: "https://ana.github.io/",
    repo: "ana/ana.github.io",
  });
  assert.equal(detectSite("http://127.0.0.1:4173/"), null);
  assert.equal(detectSite("https://exemplo.com.br/vsx/"), null);
  assert.equal(detectSite("http://bob.github.io/vsx/"), null);
});

test("fora do GitHub Pages vale o vsx original", () => {
  assert.equal(CONFIG.appUrl, CONFIG.loginApp);
  assert.equal(CONFIG.codespaceRepo, "x3x31/vsx");
  assert.ok(isLoginApp());
});

test("siteFor: a ponte do Codespace de um fork aceita a página do fork", () => {
  assert.equal(siteFor("Bob/meu-vsx"), "https://bob.github.io/meu-vsx/");
  assert.equal(siteFor("ana/ana.github.io"), "https://ana.github.io/");
  assert.equal(siteFor(""), null);
  assert.equal(siteFor("sem-barra"), null);
});

test("o login só vai para o vsx local e para forks no GitHub Pages", () => {
  assert.ok(handoffAllowed("http://127.0.0.1:4173"));
  assert.ok(handoffAllowed("http://localhost:8080"));
  assert.ok(handoffAllowed("https://bob.github.io/vsx/"));
  assert.ok(handoffAllowed("https://ana.github.io/"));
  assert.equal(handoffKind("http://127.0.0.1:4173"), "local");
  assert.equal(handoffKind("https://bob.github.io/vsx/"), "site");

  assert.equal(handoffAllowed("https://x3x31.github.io/vsx/"), false, "não para si mesmo");
  assert.equal(handoffAllowed("https://evil.example.com/"), false);
  assert.equal(handoffAllowed("https://bob.github.io.evil.com/vsx/"), false);
  assert.equal(handoffAllowed("https://bob.github.io/vsx/../x"), false);
  assert.equal(handoffAllowed("https://bob.github.io/a/b/"), false);
  assert.equal(handoffAllowed("http://bob.github.io/vsx/"), false);
  assert.equal(handoffAllowed("javascript:alert(1)"), false);
  assert.equal(handoffAllowed(null), false);
});
