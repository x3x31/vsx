/** Tela do banco de dados: o motor SQLite, os erros em português e os scripts guardados. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { columnKind, engine, explain, isDatabasePath } from "../js/sqlite.js";
import { ROOT } from "./helpers.mjs";

// o sql.js escolhe o modo do Node e usa require e __dirname
globalThis.require ??= createRequire(import.meta.url);
globalThis.__dirname ??= ROOT;

async function database(bytes) {
  const read = (name) => fs.readFileSync(path.join(ROOT, "vendor/langs", name));
  let last = null;
  const ask = engine(globalThis, (data) => (last = data));
  const call = async (action, data) => {
    await ask({ id: 1, action, data });
    if (last.error) throw new Error(last.error);
    return last.value;
  };
  await call("start", { files: { "sql-wasm.js": read("sql-wasm.js"), "sql-wasm.wasm": read("sql-wasm.wasm") } });
  const opened = await call("open", { bytes });
  return { opened, run: (code, limit = 500) => call("run", { code, limit }), open: (data) => call("open", { bytes: data }) };
}

test("só .db, .sqlite e .sqlite3 abrem na tela do banco", () => {
  assert.ok(isDatabasePath("a/escola.DB") && isDatabasePath("x.sqlite") && isDatabasePath("x.sqlite3"));
  assert.ok(!isDatabasePath("x.sql") && !isDatabasePath("db") && !isDatabasePath(null));
});

test("executa, conta as linhas, devolve o arquivo e descreve as tabelas", async () => {
  const db = await database(new Uint8Array());
  assert.deepEqual(db.opened.tables, []);
  const first = await db.run(`CREATE TABLE turmas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE);
CREATE TABLE alunos (id INTEGER PRIMARY KEY, nota REAL DEFAULT 5, turma INTEGER REFERENCES turmas(id) ON DELETE CASCADE);
INSERT INTO turmas (nome) VALUES ('A'), ('B');
CREATE VIEW v AS SELECT * FROM turmas;
UPDATE turmas SET nome = 'C' WHERE id = 99;
INSERT INTO alunos (turma) VALUES (9007199254740993) RETURNING turma;`);
  assert.equal(first.error, null);
  assert.deepEqual(first.results.map((item) => [item.command, item.affected, item.line]), [
    ["CREATE TABLE", null, 1], ["CREATE TABLE", null, 2], ["INSERT", 2, 3], ["CREATE VIEW", null, 4], ["UPDATE", 0, 5], ["INSERT", 1, 6],
  ]);
  assert.deepEqual(first.results[5].rows, [[9007199254740993n]]); // inteiro grande, sem arredondar
  assert.ok(first.bytes.length);

  const [alunos, turmas, view] = first.tables;
  assert.equal(view.type, "view");
  assert.equal(turmas.count, 2);
  assert.deepEqual(turmas.columns.map((item) => [item.name, item.key, item.required, item.unique]), [["id", true, false, false], ["nome", false, true, true]]);
  assert.equal(alunos.columns[1].initial, "5");
  assert.deepEqual(alunos.columns[2].link, { table: "turmas", column: "id", remove: "CASCADE", update: "NO ACTION" });

  // o arquivo devolvido abre de novo com os mesmos dados
  const again = await db.open(first.bytes);
  assert.deepEqual(again.tables, first.tables);
  // só consultar não muda o arquivo
  const query = await db.run("SELECT * FROM turmas; -- fim", 1);
  assert.equal(query.bytes, null);
  assert.deepEqual([query.results[0].rows.length, query.results[0].total], [1, 2]);
});

test("erro: para no comando, diz a linha e guarda o que veio antes", async () => {
  const db = await database();
  const out = await db.run("CREATE TABLE a (x);\nINSERT INTO a VALUES (1);\n\n-- aqui\nINSERT INTO b VALUES (1);\nDROP TABLE a;");
  assert.deepEqual(out.error, { message: "no such table: b", line: 5 });
  assert.equal(out.results.length, 2);
  assert.ok(out.bytes);
  assert.equal(out.tables[0].count, 1);
  assert.deepEqual((await db.run("-- nada\n")).results, []);
});

test("transação aberta: só guarda depois do COMMIT", async () => {
  const db = await database();
  const open = await db.run("CREATE TABLE a (x); BEGIN; INSERT INTO a VALUES (1);");
  assert.deepEqual([open.transaction, open.unsaved, open.bytes], [true, true, null]);
  const done = await db.run("COMMIT;");
  assert.deepEqual([done.transaction, done.unsaved], [false, false]);
  assert.equal((await db.open(done.bytes)).tables[0].count, 1);
});

test("arquivo que não é um banco é recusado; o do modo WAL abre", async () => {
  await assert.rejects(database(new Uint8Array(5000).fill(7)), /not a database/);
  const db = await database();
  const { bytes } = await db.run("CREATE TABLE a (x); INSERT INTO a VALUES (1);");
  bytes[18] = bytes[19] = 2;
  assert.equal((await db.open(bytes)).tables[0].count, 1);
});

test("erros em português e tipos de campo", async () => {
  const db = await database();
  await db.run("CREATE TABLE a (x NOT NULL UNIQUE, y CHECK (y > 0)); INSERT INTO a VALUES (1, 1);");
  const why = async (sql) => explain((await db.run(sql)).error.message);
  assert.match(await why("SELECT * FROM z"), /A tabela z não existe/);
  assert.match(await why("SELECT k FROM a"), /A coluna k não existe/);
  assert.match(await why("SELEC 1"), /perto de "SELEC"/);
  assert.match(await why(".tables"), /programa sqlite3/);
  assert.match(await why("SELECT (1"), /incompleto/);
  assert.match(await why("INSERT INTO a VALUES (1, 1)"), /Valor repetido: a\.x/);
  assert.match(await why("INSERT INTO a (y) VALUES (1)"), /a\.x é obrigatório/);
  assert.match(await why("INSERT INTO a VALUES (2, -1)"), /regra da tabela/);
  assert.match(await why("INSERT INTO a VALUES (2)"), /tem 2 colunas, mas o comando informou 1/);
  assert.match(await why("CREATE TABLE a (x)"), /^a já existe/);
  assert.equal(explain("outra coisa"), null);
  const kinds = { "VARCHAR(80)": "text", INTEGER: "integer", "DECIMAL(5,2)": "numeric", DOUBLE: "real", DATETIME: "date", BOOLEAN: "boolean", BLOB: "blob", "": "any" };
  for (const [type, kind] of Object.entries(kinds)) assert.equal(columnKind(type).kind, kind, type);
});

test("arquivo de banco SQLite tem o ícone próprio (camadas com a pena)", async () => {
  const { fileIcon } = await import("../js/icons.js");
  for (const name of ["escola.db", "notas.sqlite", "dados.SQLITE3"]) assert.equal(fileIcon(name)[2], "icon-sqlite", name);
  // o .sql (texto com comandos) continua com o ícone do Seti
  assert.equal(fileIcon("consultas.sql")[2], undefined);
});
