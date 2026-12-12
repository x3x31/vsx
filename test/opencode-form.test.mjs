/**
 * Perguntas do OpenCode (a ferramenta `question`) chegam como "forms"
 * pendentes. O teste roda um OpenCode falso para conferir a ponte de
 * verdade (listar, responder e cancelar) e confere a ligação com a
 * interface (rotas, cliente e cartões de pergunta no chat).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { ROOT } from "./helpers.mjs";
import { OpenCode } from "../server/opencode.js";

const read = (file) => fsp.readFile(path.join(ROOT, file), "utf8");

const FAKE_OPENCODE = `#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";

const args = process.argv.slice(2);
const port = Number(args[args.indexOf("--port") + 1]);
const record = process.env.FAKE_OPENCODE_RECORD;
const forms = [
  {
    id: "frm_test",
    sessionID: "ses_test",
    title: "Questions",
    metadata: { kind: "question", tool: { messageID: "msg_1", id: "call_1" } },
    fields: [
      {
        key: "q0",
        title: "Escolha uma opção",
        description: "Qual caminho devo seguir?",
        type: "string",
        options: [
          { value: "A", label: "A", description: "primeira" },
          { value: "B", label: "B", description: "segunda" },
        ],
        custom: true,
      },
      {
        key: "q1",
        title: "Quais itens?",
        type: "multiselect",
        options: [
          { value: "X", label: "X" },
          { value: "Y", label: "Y" },
        ],
        custom: true,
      },
    ],
  },
];

const save = (entry) => fs.appendFileSync(record, JSON.stringify(entry) + "\\n");
const body = (req) =>
  new Promise((resolve) => {
    let text = "";
    req.on("data", (chunk) => (text += chunk));
    req.on("end", () => resolve(text ? JSON.parse(text) : null));
  });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:" + port);
  const json = (status, payload) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(payload));
  };

  if (req.method === "GET" && url.pathname === "/api/session/ses_test/form") {
    json(200, { data: forms });
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/session/ses_test/form/frm_test/reply") {
    save({ type: "reply", body: await body(req) });
    res.writeHead(204).end();
    return;
  }
  if (req.method === "DELETE" && url.pathname === "/api/session/ses_test/form/frm_test") {
    save({ type: "cancel", search: url.search });
    res.writeHead(204).end();
    return;
  }
  json(404, { message: "rota não simulada: " + req.method + " " + url.pathname });
});

server.listen(port, "127.0.0.1", () => {
  console.log("server password senha-de-teste");
});
`;

test("lista, responde e cancela perguntas pendentes do OpenCode", async (t) => {
  if (process.platform === "win32") {
    t.skip("o executável falso usa shebang; nos testes Linux/macOS é suficiente");
    return;
  }

  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "vsx-form-"));
  const bin = path.join(dir, "opencode");
  const record = path.join(dir, "record.jsonl");
  await fsp.writeFile(bin, FAKE_OPENCODE, { mode: 0o755 });

  const previousBin = process.env.VSX_OPENCODE_BIN;
  const previousRecord = process.env.FAKE_OPENCODE_RECORD;
  process.env.VSX_OPENCODE_BIN = bin;
  process.env.FAKE_OPENCODE_RECORD = record;

  const opencode = new OpenCode();
  try {
    await opencode.start();

    const forms = await opencode.forms("ses_test");
    assert.equal(forms.length, 1);
    assert.equal(forms[0].id, "frm_test");
    assert.equal(forms[0].metadata.kind, "question");
    assert.deepEqual(
      forms[0].fields.map((field) => [field.key, field.type]),
      [
        ["q0", "string"],
        ["q1", "multiselect"],
      ],
    );

    await opencode.replyForm("ses_test", "frm_test", { q0: "A", q1: ["X", "Y"] });
    await opencode.cancelForm("ses_test", "frm_test", "não quero responder");

    const entries = (await fsp.readFile(record, "utf8"))
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
    assert.deepEqual(entries[0], {
      type: "reply",
      body: { answer: { q0: "A", q1: ["X", "Y"] } },
    });
    assert.equal(entries[1].type, "cancel");
    assert.equal(
      new URLSearchParams(entries[1].search).get("message"),
      "não quero responder",
    );
  } finally {
    opencode.stop();
    if (previousBin === undefined) delete process.env.VSX_OPENCODE_BIN;
    else process.env.VSX_OPENCODE_BIN = previousBin;
    if (previousRecord === undefined) delete process.env.FAKE_OPENCODE_RECORD;
    else process.env.FAKE_OPENCODE_RECORD = previousRecord;
    await fsp.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
});

test("a ponte e a interface ligam as perguntas do OpenCode", async () => {
  const server = await read("server/index.js");
  assert.match(server, /"GET \/api\/opencode\/form"/);
  assert.match(server, /"POST \/api\/opencode\/form"/);
  assert.match(server, /opencode\.replyForm\(session\.id, formID, answer\)/);
  assert.match(server, /opencode\.cancelForm\(session\.id, formID, message\)/);

  const bridge = await read("js/bridge.js");
  assert.match(bridge, /forms\(\) \{\s*return this\.request\("GET", "\/api\/opencode\/form"\);/);
  assert.match(bridge, /replyForm\(formID, answer\)/);
  assert.match(bridge, /cancelForm\(formID, message\)/);

  const terminal = await read("js/terminal.js");
  assert.match(terminal, /pollForms\(\)/);
  assert.match(terminal, /refreshForms\(\)/);
  assert.match(terminal, /renderForm\(form, target\)/);
  assert.match(terminal, /case "form\.created":/);
  assert.match(terminal, /case "form\.replied":/);
  assert.match(terminal, /case "form\.cancelled":/);
  assert.match(terminal, /formControl\(field, getters\)/);
  assert.match(terminal, /type === "multiselect"/);
  assert.match(terminal, /field\.custom/);
  assert.match(terminal, /bridge\.replyForm\(form\.id, answer\)/);

  const page = await read("index.html");
  assert.match(page, /id="terminal-forms"/);
  // a pergunta abre numa janela por cima de qualquer aba
  assert.match(page, /class="modal-backdrop" id="modal-question"/);
  assert.match(page, /id="question-body"/);
  assert.match(terminal, /showQuestions\(\)/);
  assert.match(terminal, /Responder depois/);
  // a consulta a cada 2 s não remonta a janela (não apaga a escolha)
  assert.match(terminal, /if \(ids === this\.lastFormIds\) return;/);
  // parar sem o aluno tocar no botão: o chat diz o motivo
  assert.match(terminal, /this\.stopping = true;/);
  assert.match(terminal, /O OpenCode parou antes de terminar/);
  assert.match(terminal, /Uma etapa do OpenCode falhou/);
  // a explicação da alternativa aparece também no celular
  assert.match(terminal, /form-option-description/);

  const main = await read("js/main.js");
  assert.match(main, /formsNode: \$\("terminal-forms"\)/);
  assert.match(main, /questionModal: \$\("modal-question"\)/);

  const css = await read("css/app.css");
  assert.match(css, /\.terminal-forms/);
  assert.match(css, /\.form-option\.selected/);
});
