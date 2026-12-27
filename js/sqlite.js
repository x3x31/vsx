/**
 * O banco de dados SQLite aberto na tela do banco (js/database-screen.js).
 *
 * O SQLite (sql.js) é a mesma linguagem "SQL" da tela Linguagens e roda num
 * worker: a tela não trava e uma consulta sem fim pode ser interrompida.
 */
import { install, isMissing, LANGUAGES, loadFiles } from "./languages.js";

export const isDatabasePath = (path) => /\.(db|sqlite|sqlite3)$/i.test(path || "");

/** Quantos registros de um SELECT vão para a tela; os outros são só contados. */
export const MAX_ROWS = 500;

/**
 * O lado do worker. É um texto montado a partir desta função: aqui dentro só
 * vale o que está nela. Os testes a usam direto, com outro `post`.
 */
export function engine(scope, post) {
  const SKIP = /^(?:\s+|--[^\n]*|\/\*[\s\S]*?\*\/)*/;
  const quote = (name) => `"${String(name).replace(/"/g, '""')}"`;
  let SQL = null;
  let db = null;
  /** Mudou e ainda não foi entregue ao projeto (transação aberta). */
  let unsaved = false;

  const all = (sql) => {
    const statement = db.prepare(sql);
    const rows = [];
    try {
      while (statement.step()) rows.push(statement.getAsObject());
    } finally {
      statement.free();
    }
    return rows;
  };
  const one = (sql) => Object.values(all(sql)[0] || {})[0];
  /** Muda quando os dados, as tabelas ou a versão gravada no arquivo mudam. */
  const mark = () => [one("SELECT total_changes()"), one("PRAGMA schema_version"), one("PRAGMA user_version"), one("PRAGMA application_id")].join();

  const inTransaction = () => {
    try {
      db.run("BEGIN");
    } catch {
      return true;
    }
    db.run("ROLLBACK");
    return false;
  };

  function schema() {
    const attempt = (read, fallback) => {
      try {
        return read();
      } catch {
        return fallback; // tabela virtual de um módulo que não existe aqui
      }
    };
    const items = all("SELECT type, name, tbl_name AS parent, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite\\_%' ESCAPE '\\' ORDER BY name COLLATE NOCASE");
    return items
      .filter((item) => item.type === "table" || item.type === "view")
      .map(({ type, name, sql }) => {
        const links = attempt(() => all(`PRAGMA foreign_key_list(${quote(name)})`), []);
        // UNIQUE de uma coluna só; a chave primária já tem o ícone dela
        const unique = attempt(
          () =>
            all(`PRAGMA index_list(${quote(name)})`)
              .filter((index) => index.unique && index.origin !== "pk" && !index.partial)
              .map((index) => all(`PRAGMA index_info(${quote(index.name)})`))
              .filter((columns) => columns.length === 1)
              .map(([column]) => column.name),
          [],
        );
        return {
          type,
          name,
          // contar uma view é executar a consulta dela
          count: type === "table" ? attempt(() => one(`SELECT count(*) FROM ${quote(name)}`), null) : null,
          columns: attempt(() => all(`PRAGMA table_xinfo(${quote(name)})`), []).map((column, _, list) => {
            const link = links.find((item) => item.from === column.name);
            // INTEGER PRIMARY KEY (uma coluna só, tabela com rowid): o banco numera sozinho;
            // com AUTOINCREMENT, além disso, nunca reusa o número de um registro apagado
            const numbered =
              type === "table" && column.pk > 0 && list.filter((item) => item.pk > 0).length === 1 && /^integer$/i.test(column.type) && !/\bwithout\s+rowid\b/i.test(sql || "");
            return {
              name: column.name,
              type: column.type,
              key: column.pk > 0,
              required: Boolean(column.notnull),
              unique: unique.includes(column.name),
              initial: column.dflt_value,
              generated: column.hidden === 2 || column.hidden === 3,
              auto: numbered ? (/\bautoincrement\b/i.test(sql || "") ? "autoincrement" : "rowid") : null,
              link: link ? { table: link.table, column: link.to || "", remove: link.on_delete, update: link.on_update } : null,
            };
          }),
          others: items.filter((item) => item.parent === name && (item.type === "index" || item.type === "trigger")).map((item) => ({ type: item.type, name: item.name })),
        };
      });
  }

  function open({ bytes }) {
    db?.close();
    db = null;
    unsaved = false;
    let data = bytes?.length ? new Uint8Array(bytes) : undefined;
    // gravado no modo WAL, o arquivo pede um vizinho (-wal) que não existe aqui
    if (data?.[18] === 2 && data[19] === 2) data[18] = data[19] = 1;
    db = new SQL.Database(data);
    one("SELECT count(*) FROM sqlite_master"); // é aqui que um arquivo inválido é recusado
    return { tables: schema() };
  }

  /** Executa tudo, um comando de cada vez, até o fim ou até o primeiro erro. */
  function run({ code, limit }) {
    const started = Date.now();
    const before = mark();
    const results = [];
    let error = null;
    let from = 0;
    const statements = db.iterateStatements(code);
    for (;;) {
      const at = from + SKIP.exec(code.slice(from))[0].length;
      const line = code.slice(0, at).split("\n").length;
      try {
        const step = statements.next();
        if (step.done) break;
        const statement = step.value;
        const text = statement.getSQL().replace(SKIP, "");
        const columns = statement.getColumnNames();
        const rows = [];
        let total = 0;
        while (statement.step()) {
          total++;
          if (rows.length < limit) rows.push(statement.get(null, { useBigInt: true }));
        }
        const words = text.replace(/;\s*$/, "").split(/\s+/);
        const writes = /^(INSERT|UPDATE|DELETE|REPLACE)$/i.test(words[0]) || (/^WITH$/i.test(words[0]) && !columns.length);
        results.push({
          line,
          command: (/^(CREATE|DROP|ALTER)$/i.test(words[0]) ? words.slice(0, 2) : words.slice(0, 1)).join(" ").toUpperCase(),
          text: text.length > 300 ? `${text.slice(0, 300)}…` : text,
          affected: writes ? db.getRowsModified() : null,
          columns: columns.length ? columns : null,
          rows,
          total,
        });
      } catch (err) {
        error = { message: err.message, line };
        break;
      }
      from = code.length - statements.getRemainingSQL().length;
    }
    const ms = Date.now() - started;
    if (mark() !== before) unsaved = true;
    const transaction = inTransaction();
    let bytes = null;
    if (unsaved && !transaction) {
      bytes = db.export();
      unsaved = false;
    }
    return { results, error, ms, transaction, unsaved, bytes, tables: schema() };
  }

  const actions = {
    async start({ files }) {
      (0, eval)(`${new TextDecoder().decode(files["sql-wasm.js"])};globalThis.initSqlJs = initSqlJs;`);
      SQL = await scope.initSqlJs({ wasmBinary: files["sql-wasm.wasm"] });
    },
    open,
    run,
  };

  return async ({ id, action, data }) => {
    try {
      const value = await actions[action](data);
      post({ id, value });
    } catch (err) {
      post({ id, error: err.message || String(err) });
    }
  };
}

const RULES = [
  [/^no such table: (.+)/, (m) => `A tabela ${m[1]} não existe neste banco.`],
  [/^no such column: (.+)/, (m) => `A coluna ${m[1]} não existe. Se for um texto, escreva entre aspas simples.`],
  [/^table (.+) has no column named (.+)/, (m) => `A tabela ${m[1]} não tem a coluna ${m[2]}.`],
  [/^(?:table|view|index|trigger) (.+) already exists|^there is already (?:a table|an index) named (.+)/, (m) => `${m[1] || m[2]} já existe neste banco.`],
  [/^near "(.+)": syntax error/s, (m) => (m[1] === "." ? "Comandos com ponto no começo são do programa sqlite3. Aqui, use só comandos SQL." : `O SQL não foi entendido perto de "${m[1]}".`)],
  [/^incomplete input/, () => "O comando está incompleto. Confira os parênteses, as aspas e o ponto e vírgula."],
  [/^unrecognized token: "?(.+?)"?$/s, (m) => `O SQL não foi entendido em ${m[1]}. Confira se as aspas foram fechadas.`],
  [/^UNIQUE constraint failed: (.+)/, (m) => `Valor repetido: ${m[1]} não aceita dois iguais.`],
  [/^NOT NULL constraint failed: (.+)/, (m) => `${m[1]} é obrigatório e ficou sem valor.`],
  [/^CHECK constraint failed: (.+)/s, (m) => `O valor não respeita a regra da tabela: ${m[1]}.`],
  [/^FOREIGN KEY constraint failed/, () => "O registro aponta para outro que não existe, ou há registros que dependem dele."],
  [/^table (.+) has (\d+) columns? but (\d+) values? (?:was|were) supplied/, (m) => `A tabela ${m[1]} tem ${m[2]} colunas, mas o comando informou ${m[3]} valores.`],
  [/^(\d+) values for (\d+) columns/, (m) => `O comando informou ${m[1]} valores para ${m[2]} colunas.`],
  [/^datatype mismatch/, () => "O tipo do valor não combina com a coluna."],
  [/^ambiguous column name: (.+)/, (m) => `A coluna ${m[1]} existe em mais de uma tabela. Escreva tabela.${m[1].split(".").pop()}.`],
  [/^no such function: (.+)/, (m) => `A função ${m[1]} não existe no SQLite.`],
  [/not a database|malformed/, () => "Este arquivo não é um banco SQLite, ou está danificado."],
];

/** O que cada tipo declarado guarda, pelas regras do SQLite (e os nomes mais usados). */
const KINDS = [
  [/BOOL/i, "boolean", "verdadeiro ou falso"],
  [/DATE|TIME/i, "date", "data ou hora"],
  [/JSON/i, "json", "texto em JSON"],
  [/INT/i, "integer", "número inteiro"],
  [/CHAR|CLOB|TEXT|STRING|UUID/i, "text", "texto"],
  [/BLOB/i, "blob", "dados binários"],
  [/REAL|FLOA|DOUB/i, "real", "número com casas decimais"],
  [/./, "numeric", "número"],
];
export function columnKind(type) {
  const found = KINDS.find(([rule]) => rule.test(type || ""));
  return found ? { kind: found[1], label: found[2] } : { kind: "any", label: "qualquer valor" };
}

/** O erro do SQLite em português; `null` quando não há tradução. */
export function explain(message) {
  for (const [rule, text] of RULES) {
    const found = rule.exec(message);
    if (found) return text(found);
  }
  return null;
}

/** Um banco aberto. Depois de `close` ou `stop`, o worker não existe mais. */
export class SqliteFile {
  constructor() {
    this.worker = null;
    this.waiting = new Map();
    this.next = 1;
  }

  /** Abre o arquivo; na primeira vez neste aparelho, baixa o SQLite. */
  async open(bytes) {
    const lang = LANGUAGES.find((item) => item.id === "sql");
    if (isMissing(lang)) await install(lang);
    const files = await loadFiles(lang);
    const source = `const reply = (${engine})(self, (data) => self.postMessage(data, data.value?.bytes ? [data.value.bytes.buffer] : []));
self.onmessage = (event) => reply(event.data);`;
    const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    this.worker = worker;
    worker.onmessage = ({ data }) => {
      const wait = this.waiting.get(data.id);
      this.waiting.delete(data.id);
      if (data.error) wait?.reject(new Error(data.error));
      else wait?.resolve(data.value);
    };
    worker.onerror = (event) => this.end(new Error(event.message || "O SQLite parou de responder."));
    await this.ask("start", { files });
    return this.ask("open", { bytes });
  }

  run(code) {
    return this.ask("run", { code, limit: MAX_ROWS });
  }

  ask(action, data) {
    return new Promise((resolve, reject) => {
      if (!this.worker) return reject(new Error("O banco não está aberto."));
      const id = this.next++;
      this.waiting.set(id, { resolve, reject });
      this.worker.postMessage({ id, action, data });
    });
  }

  /** Encerra o worker, com o que estiver executando. */
  end(reason) {
    this.worker?.terminate();
    this.worker = null;
    const waiting = [...this.waiting.values()];
    this.waiting.clear();
    for (const wait of waiting) wait.reject(reason);
  }

  close() {
    const reason = new Error("O banco foi fechado.");
    reason.closed = true;
    this.end(reason);
  }
}
