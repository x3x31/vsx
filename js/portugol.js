/**
 * Portugol no Executar: entende a escrita do Portugol Studio (`programa { ... }`)
 * e a do VisuAlg (`algoritmo "nome" ... fimalgoritmo`). O código vira JavaScript
 * e roda no worker de js/lang-runtime.js.
 *
 * `portugol` é uma função só, sem depender de nada de fora dela: o texto dela é
 * levado para dentro do worker (Function.prototype.toString).
 */
export function portugol(source, io) {
  class Falha extends Error {}
  const fail = (line, message) => {
    const error = new Falha(message);
    error.line = line;
    throw error;
  };
  const visualg = /^\s*(?:(?:\/\/.*|\{[^}]*\})\s*)*algoritmo\b/i.test(source);

  /* ------------------------------------------------------------- palavras */

  const tokens = [];
  {
    const rule =
      /(\s+)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"?)|('(?:\\.|[^'\\\n])'?)|(\d+(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)|(-->|<-|<=|>=|<>|==|!=|:=|\+\+|--|\+=|-=|\*=|\/=|<<|>>|\.\.|[-+*/%\\^=<>(){}[\],;:.&|~])|([\s\S])/uy;
    let line = 1;
    while (rule.lastIndex < source.length) {
      const from = rule.lastIndex;
      if (visualg && source[from] === "{") {
        const end = source.indexOf("}", from); // comentário do VisuAlg
        rule.lastIndex = end < 0 ? source.length : end + 1;
        line += source.slice(from, rule.lastIndex).split("\n").length - 1;
        continue;
      }
      const [text, space, comment, string, char, number, word, op] = rule.exec(source);
      if (string && (string.length < 2 || !string.endsWith('"'))) fail(line, 'Faltou fechar as aspas (") do texto.');
      if (char && !char.endsWith("'")) fail(line, "Faltou fechar as aspas simples (') do caracter.");
      const unescape = (raw) =>
        visualg ? raw : raw.replace(/\\(.)/g, (_, c) => ({ n: "\n", t: "\t", r: "" })[c] ?? c);
      if (string) tokens.push({ kind: "texto", value: unescape(string.slice(1, -1)), line });
      else if (char) tokens.push({ kind: "caracter", value: unescape(char.slice(1, -1)), line });
      else if (number) tokens.push({ kind: "numero", value: number, line });
      else if (word) tokens.push({ kind: "nome", value: visualg ? word.toLowerCase() : word, line });
      else if (op) tokens.push({ kind: "op", value: op, line });
      else if (!space && !comment) fail(line, `Não entendi o símbolo ${text}`);
      line += text.split("\n").length - 1;
    }
    tokens.push({ kind: "fim", value: "", line });
  }

  let at = 0;
  const tok = () => tokens[at];
  const is = (...values) => ["nome", "op"].includes(tok().kind) && values.includes(tok().value);
  const take = (...values) => (is(...values) ? tokens[at++] : null);
  const shown = () => (tok().kind === "fim" ? "o fim do programa" : `"${tok().value}"`);
  // o que faltou costuma faltar no fim da linha anterior
  const need = (value, hint = "") => {
    if (is(value)) return tokens[at++];
    const line = at && tokens[at - 1].line < tok().line ? tokens[at - 1].line : tok().line;
    return fail(line, `Era esperado "${value}"${hint}, mas encontrei ${shown()}.`);
  };
  const name = (what = "um nome") => {
    if (tok().kind !== "nome") fail(tok().line, `Era esperado ${what}, mas encontrei ${shown()}.`);
    return tokens[at++].value;
  };

  /* ---------------------------------------------------------------- tipos */

  const TYPES = visualg
    ? { inteiro: "inteiro", real: "real", numerico: "real", caractere: "cadeia", caracter: "cadeia", literal: "cadeia", logico: "logico", lógico: "logico" }
    : { inteiro: "inteiro", real: "real", cadeia: "cadeia", caracter: "caracter", logico: "logico", vazio: "vazio" };
  const DEFAULTS = { inteiro: "0", real: "0", cadeia: '""', caracter: '" "', logico: "false" };
  const numeric = (type) => type === "inteiro" || type === "real";
  const describe = (v) => (v.dims ? `${v.dims.length > 1 ? "matriz" : "vetor"} de ${v.type}` : v.type);

  /** Converte `e` para `type` ou explica por que não dá. */
  const fit = (e, type, line, where) => {
    if (e.dims) fail(line, `${where}: use uma posição do vetor, como ${e.label || "v"}[1].`);
    if (e.type === type) return e.js;
    if (type === "real" && e.type === "inteiro") return e.js;
    if (!visualg && type === "inteiro" && e.type === "real") return `Math.trunc(${e.js})`;
    if (type === "cadeia" && e.type === "caracter") return e.js;
    return fail(line, `${where}: era esperado um valor ${type}, mas este é ${e.type}.`);
  };

  /* ------------------------------------------------- nomes que já existem */

  const scopes = [new Map()];
  const functions = new Map();
  const libraries = new Map();
  let counter = 0;
  const find = (id) => [...scopes].reverse().find((scope) => scope.has(id))?.get(id);
  const declare = (id, info, line) => {
    const scope = scopes[scopes.length - 1];
    if (scope.has(id)) fail(line, `"${id}" já foi declarado antes.`);
    const entry = { js: `v${counter++}`, label: id, ...info };
    scope.set(id, entry);
    return entry;
  };

  const R = "real";
  const I = "inteiro";
  const C = "cadeia";
  const B = "logico";
  // nome: [tipos dos parâmetros, tipo do resultado ("=": o do valor), JavaScript]; "v": um vetor
  const BUILTIN = {
    abs: [[R], "=", (a) => `Math.abs(${a})`],
    raizq: [[R], R, (a) => `$.root(${a})`],
    quad: [[R], "=", (a) => `(${a})**2`],
    exp: [[R, R], R, (a, b) => `(${a})**(${b})`],
    int: [[R], I, (a) => `Math.trunc(${a})`],
    pi: [[], R, () => "Math.PI"],
    sen: [[R], R, (a) => `Math.sin(${a})`],
    cos: [[R], R, (a) => `Math.cos(${a})`],
    tan: [[R], R, (a) => `Math.tan(${a})`],
    log: [[R], R, (a) => `Math.log10(${a})`],
    logn: [[R], R, (a) => `Math.log(${a})`],
    grauprad: [[R], R, (a) => `(${a})*Math.PI/180`],
    radpgrau: [[R], R, (a) => `(${a})*180/Math.PI`],
    rand: [[], R, () => "Math.random()"],
    randi: [[I], I, (a) => `Math.floor(Math.random()*(${a}))`],
    compr: [[C], I, (a) => `[...${a}].length`],
    copia: [[C, I, I], C, (a, b, c) => `[...${a}].slice(${b}-1,${b}-1+${c}).join("")`],
    maiusc: [[C], C, (a) => `(${a}).toUpperCase()`],
    minusc: [[C], C, (a) => `(${a}).toLowerCase()`],
    pos: [[C, C], I, (a, b) => `((${b}).indexOf(${a})+1)`],
    asc: [[C], I, (a) => `(${a}).charCodeAt(0)`],
    carac: [[I], C, (a) => `String.fromCharCode(${a})`],
    numpcarac: [[R], C, (a) => `String(${a})`],
    caracpnum: [[C], R, (a) => `$.number(${a})`],
  };
  const LIBRARIES = {
    Matematica: {
      PI: [null, R, () => "Math.PI"],
      potencia: [[R, R], R, (a, b) => `(${a})**(${b})`],
      raiz: [[R, R], R, (a, b) => `$.root(${a},${b})`],
      arredondar: [[R, I], R, (a, b) => `$.round(${a},${b})`],
      valor_absoluto: [[R], R, (a) => `Math.abs(${a})`],
      seno: [[R], R, (a) => `Math.sin(${a})`],
      cosseno: [[R], R, (a) => `Math.cos(${a})`],
      tangente: [[R], R, (a) => `Math.tan(${a})`],
      logaritmo: [[R, R], R, (a, b) => `Math.log(${a})/Math.log(${b})`],
      maior_numero: [[R, R], R, (a, b) => `Math.max(${a},${b})`],
      menor_numero: [[R, R], R, (a, b) => `Math.min(${a},${b})`],
    },
    Util: {
      sorteia: [[I, I], I, (a, b) => `$.random(${a},${b})`],
      aguarde: [[I], "vazio", (a) => `await $.sleep(${a})`],
      tempo_decorrido: [[], I, () => "Math.trunc(performance.now())"],
      numero_elementos: [["v"], I, (a) => `${a}.length`],
      numero_linhas: [["v"], I, (a) => `${a}.length`],
      numero_colunas: [["v"], I, (a) => `${a}[0].length`],
    },
    Texto: {
      numero_caracteres: [[C], I, (a) => `[...${a}].length`],
      caixa_alta: [[C], C, (a) => `(${a}).toUpperCase()`],
      caixa_baixa: [[C], C, (a) => `(${a}).toLowerCase()`],
      substituir: [[C, C, C], C, (a, b, c) => `(${a}).split(${b}).join(${c})`],
      extrair_subtexto: [[C, I, I], C, (a, b, c) => `[...${a}].slice(${b},${c}).join("")`],
      posicao_texto: [[C, C, I], I, (a, b, c) => `(${b}).indexOf(${a},${c})`],
      obter_caracter: [[C, I], "caracter", (a, b) => `$.char(${a},${b})`],
      preencher_a_esquerda: [["caracter", I, C], C, (a, b, c) => `(${c}).padStart(${b},${a})`],
    },
    // os arquivos do projeto: ficam guardados quando o programa termina
    Arquivos: {
      MODO_LEITURA: [null, I, () => "0"],
      MODO_ESCRITA: [null, I, () => "1"],
      MODO_ACRESCENTAR: [null, I, () => "2"],
      abrir_arquivo: [[C, I], I, (a, b) => `$.open(${a},${b})`],
      fechar_arquivo: [[I], "vazio", (a) => `$.close(${a})`],
      fim_arquivo: [[I], B, (a) => `$.ended(${a})`],
      ler_linha: [[I], C, (a) => `$.readLine(${a})`],
      escrever_linha: [[C, I], "vazio", (a, b) => `$.writeLine(${a},${b})`],
      arquivo_existe: [[C], B, (a) => `(io.files.read(${a})!==null)`],
      apagar_arquivo: [[C], "vazio", (a) => `io.files.remove(${a})`],
      criar_pasta: [[C], "vazio", () => "0"], // a pasta nasce com o primeiro arquivo dela
    },
    Tipos: {
      cadeia_para_inteiro: [[C, I], I, (a, b) => `$.parse(${a},${b})`],
      cadeia_para_real: [[C], R, (a) => `$.number(${a})`],
      cadeia_para_caracter: [[C], "caracter", (a) => `$.char(${a},0)`],
      cadeia_e_inteiro: [[C, I], B, (a) => `/^\\s*[-+]?\\d+\\s*$/.test(${a})`],
      cadeia_e_real: [[C], B, (a) => `/^\\s*[-+]?\\d+([.,]\\d+)?\\s*$/.test(${a})`],
      inteiro_para_cadeia: [[I, I], C, (a, b) => `(${a}).toString(${b})`],
      inteiro_para_real: [[I], R, (a) => a],
      real_para_cadeia: [[R], C, (a) => `$.show(${a},"real")`],
      real_para_inteiro: [[R], I, (a) => `Math.trunc(${a})`],
      caracter_para_cadeia: [["caracter"], C, (a) => a],
      caracter_para_inteiro: [["caracter"], I, (a) => `$.parse(${a},10)`],
      logico_para_cadeia: [[B], C, (a) => `$.show(${a},"logico")`],
    },
  };

  /* ---------------------------------------------------------- expressões */

  const LEVELS = visualg
    ? [["ou", "xou"], ["e"], ["=", "<>", "<", ">", "<=", ">="], ["+", "-"], ["*", "/", "\\", "div", "%", "mod"], ["^"]]
    : [["ou"], ["e"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]];
  const COMPARE = { "=": "===", "==": "===", "<>": "!==", "!=": "!==", "<": "<", ">": ">", "<=": "<=", ">=": ">=" };

  const expression = (level = 0) => {
    if (level === LEVELS.length) return unary();
    let a = expression(level + 1);
    for (;;) {
      const op = take(...LEVELS[level]);
      if (!op) return a;
      a = binary(op, a, expression(level + 1));
    }
  };

  const binary = ({ value: op, line }, a, b) => {
    const wrong = (what) =>
      fail(line, `Não dá para usar "${op}" ${what} (aqui: ${describe(a)} e ${describe(b)}).`);
    if (a.dims || b.dims) return wrong("com um vetor inteiro; escolha uma posição");
    if (["e", "ou", "xou"].includes(op)) {
      if (a.type !== B || b.type !== B) wrong("fora de condições");
      return { type: B, js: `(${a.js}${{ e: "&&", ou: "||", xou: "!==" }[op]}${b.js})` };
    }
    const textual = (e) => e.type === C || e.type === "caracter";
    if (COMPARE[op]) {
      const same = (numeric(a.type) && numeric(b.type)) || (textual(a) && textual(b)) || (a.type === b.type && /^(==?|!=|<>)$/.test(op));
      if (!same) wrong("entre tipos diferentes");
      return { type: B, js: `(${a.js}${COMPARE[op]}${b.js})` };
    }
    if (op === "+" && (textual(a) || textual(b))) {
      if (visualg && !(textual(a) && textual(b))) wrong("entre texto e número; use a vírgula no escreva");
      const text = (e) => (textual(e) ? e.js : `$.show(${e.js},"${e.type}")`);
      return { type: C, js: `(${text(a)}+${text(b)})` };
    }
    if (!numeric(a.type) || !numeric(b.type)) wrong("com esses valores");
    const type = a.type === I && b.type === I ? I : R;
    if (op === "\\" || op === "div") return { type: I, js: `$.div(${a.js},${b.js})` };
    if (op === "%" || op === "mod") return { type, js: `$.mod(${a.js},${b.js})` };
    if (op === "/") return visualg || type === R ? { type: R, js: `$.over(${a.js},${b.js})` } : { type: I, js: `$.div(${a.js},${b.js})` };
    if (op === "^" && visualg) return { type, js: `((${a.js})**(${b.js}))` };
    if (["&", "|", "^", "<<", ">>"].includes(op) && type !== I) wrong("com números reais");
    return { type, js: `(${a.js}${op}${b.js})` };
  };

  const unary = () => {
    const op = take("-", "+", "nao", "não", "~");
    if (!op) return primary();
    const e = unary();
    if (["nao", "não"].includes(op.value)) return { type: B, js: `(!${fit(e, B, op.line, '"nao"')})` };
    if (!numeric(e.type) || e.dims) fail(op.line, `Não dá para usar "${op.value}" com ${describe(e)}.`);
    return { type: e.type, js: `(${op.value} ${e.js})` };
  };

  const primary = () => {
    const t = tok();
    if (t.kind === "fim" || (t.kind === "op" && t.value !== "(")) fail(t.line, `Era esperado um valor, mas encontrei ${shown()}.`);
    at++;
    if (t.kind === "numero") return { type: t.value.includes(".") ? R : I, js: String(Number(t.value)) };
    if (t.kind === "texto") return { type: C, js: JSON.stringify(t.value) };
    if (t.kind === "caracter") return { type: "caracter", js: JSON.stringify(t.value) };
    if (t.kind === "op") {
      const e = expression();
      need(")");
      return { ...e, target: null };
    }
    if (t.value === "verdadeiro" || t.value === "falso") return { type: B, js: String(t.value === "verdadeiro") };
    return reference(t);
  };

  const list = (end) => {
    const items = [];
    if (take(end)) return items;
    do items.push(expression());
    while (take(","));
    need(end);
    return items;
  };

  /** Uma função pronta: confere a quantidade e o tipo dos valores. */
  const ready = (id, [params, type, js], line) => {
    if (!params) return { type, js: js() };
    let args = [];
    if (params.length || is("(")) {
      need("(");
      args = list(")");
    }
    if (args.length !== params.length) fail(line, `"${id}" recebe ${params.length} valor(es), mas aqui tem ${args.length}.`);
    const values = args.map((arg, i) => {
      if (params[i] !== "v") return fit(arg, params[i], line, `"${id}"`);
      return arg.dims ? arg.js : fail(line, `"${id}" recebe um vetor.`);
    });
    return { type: type === "=" ? args[0].type : type, js: `(${js(...values)})`, call: true };
  };

  /** Variável, posição de vetor ou chamada de função. */
  const reference = ({ value: id, line }) => {
    if (!visualg && libraries.has(id) && is(".")) {
      at++;
      const member = name("o nome da função");
      const entry = LIBRARIES[libraries.get(id)][member];
      if (!entry) fail(line, `A biblioteca ${libraries.get(id)} não tem "${member}" no vsx.`);
      return ready(`${id}.${member}`, entry, line);
    }
    const variable = find(id);
    if (!variable || is("(")) {
      const f = functions.get(id);
      if (f) return call(id, f, line);
      if (visualg && BUILTIN[id]) return ready(id, BUILTIN[id], line);
      return fail(line, is("(") ? `A função "${id}" não existe.` : `"${id}" não foi declarado.`);
    }
    let js = variable.ref ? `${variable.js}.v` : variable.js;
    let dims = variable.dims;
    if (is("[") && !dims) fail(line, `"${id}" não é um vetor.`);
    while (dims && take("[")) {
      do {
        if (!dims) fail(line, `"${id}" tem posições demais entre colchetes.`);
        const index = fit(expression(), I, line, `A posição de "${id}"`);
        js = `${js}[$.at(${js},${index},${dims[0].start},${JSON.stringify(id)})]`;
        dims = dims.length > 1 ? dims.slice(1) : null;
      } while (take(","));
      need("]");
    }
    return { type: variable.type, js, dims, label: id, target: dims ? null : variable };
  };

  const call = (id, f, line) => {
    const args = take("(") ? list(")") : [];
    if (args.length !== f.params.length) fail(line, `"${id}" recebe ${f.params.length} valor(es), mas aqui tem ${args.length}.`);
    const values = args.map((arg, i) => {
      const param = f.params[i];
      if (param.dims) {
        if (!arg.dims || arg.type !== param.type) fail(line, `"${id}": o valor ${i + 1} deve ser ${describe(param)}.`);
        return arg.js;
      }
      if (!param.ref) return fit(arg, param.type, line, `"${id}", valor ${i + 1}`);
      if (!arg.target || arg.type !== param.type) fail(line, `"${id}": o valor ${i + 1} deve ser uma variável ${param.type}.`);
      return `{get v(){return ${arg.js}},set v(x){${arg.js}=x}}`;
    });
    return { type: f.type, js: `(await ${f.js}(${values.join(",")}))`, call: true };
  };

  /* ------------------------------------------------------------- comandos */

  const mark = (line) => `$.line=${line};`;
  const condition = (what) => {
    const { line } = tok();
    const e = expression();
    if (!visualg && is("=")) fail(tok().line, 'Para comparar, use "==" (dois iguais).');
    return fit(e, B, line, `A condição do "${what}"`);
  };
  const target = () => {
    const t = tok();
    name("uma variável");
    const e = reference(t);
    if (!e.target) fail(t.line, e.dims ? `Escolha uma posição de "${t.value}", como ${t.value}[1].` : `"${t.value}" não é uma variável.`);
    if (e.target.constant) fail(t.line, `"${t.value}" é uma constante e não pode mudar.`);
    return e;
  };
  const read = () => {
    need("(");
    let js = "";
    do {
      const e = target();
      js += `${e.js}=await $.read("${e.type}");`;
    } while (take(","));
    need(")");
    return js;
  };
  const write = (newline = false) => {
    const parts = [];
    if (take("(")) {
      while (!is(")")) {
        const { line } = tok();
        const e = expression();
        if (e.dims) fail(line, `Para mostrar "${e.label}", escolha uma posição, como ${e.label}[1].`);
        if (e.type === "vazio") fail(line, "Esta função não devolve um valor para mostrar.");
        const format = [];
        while (visualg && take(":")) format.push(fit(expression(), I, line, "O tamanho"));
        parts.push(`$.show(${[e.js, `"${e.type}"`, ...format].join(",")})`);
        if (!take(",")) break;
      }
      need(")");
    } else if (!visualg) need("(");
    if (newline) parts.push('"\\n"');
    return `$.write(${parts.join("+") || '""'});`;
  };
  const inScope = (body) => {
    scopes.push(new Map());
    const js = body();
    scopes.pop();
    return js;
  };
  let returns = null; // o tipo que a função atual devolve
  const giveBack = (line) => {
    if (returns === null) fail(line, '"retorne" só funciona dentro de uma função.');
    if (returns === "vazio") return "return;";
    return `return ${fit(expression(), returns, line, '"retorne"')};`;
  };
  const defineFunction = (f, body) =>
    inScope(() => {
      const names = f.params.map((param) => declare(param.id, { type: param.type, dims: param.dims, ref: param.ref }, f.line).js);
      returns = f.type;
      const js = body();
      returns = null;
      const end = f.type === "vazio" ? "" : `$.noReturn(${JSON.stringify(f.id)});`;
      return `async function ${f.js}(${names}){$.enter();try{${js}${end}}finally{$.leave()}}`;
    });

  /* ------------------------------------------------------ Portugol Studio */

  const studio = {
    block() {
      need("{");
      return inScope(() => {
        let js = "";
        while (!is("}")) {
          if (tok().kind === "fim") fail(tok().line, 'Faltou fechar um bloco com "}".');
          js += studio.statement();
        }
        at++;
        return `{${js}}`;
      });
    },
    body() {
      return is("{") ? studio.block() : inScope(() => `{${studio.statement()}}`);
    },
    /** `inteiro a, b = 2, v[3] = {1, 2, 3}` */
    declaration(constant = false) {
      const start = tok().line;
      const type = TYPES[name("um tipo")];
      if (!type || type === "vazio") fail(start, "Era esperado um tipo (inteiro, real, cadeia, caracter ou logico).");
      let js = "";
      do {
        const { line } = tok();
        const id = name("o nome da variável");
        const sizes = [];
        while (take("[")) {
          sizes.push(is("]") ? null : fit(expression(), I, line, `O tamanho de "${id}"`));
          need("]");
        }
        const dims = sizes.length ? sizes.map(() => ({ start: 0 })) : null;
        let value = dims ? null : DEFAULTS[type];
        if (take("=")) value = dims ? studio.literal(type, dims.length) : fit(expression(), type, line, `"${id}"`);
        else if (constant) fail(line, `A constante "${id}" precisa de um valor.`);
        if (dims && sizes.includes(null) && !value) fail(line, `Diga o tamanho de "${id}" entre os colchetes.`);
        const entry = declare(id, { type, dims, constant }, line);
        js += `let ${entry.js}=${dims ? `$.array([${sizes.map((s) => s ?? "null")}],${DEFAULTS[type]},${value})` : value};`;
      } while (take(","));
      return js;
    },
    literal(type, depth) {
      const { line } = need("{", " para começar os valores do vetor");
      const items = [];
      while (!is("}")) {
        items.push(depth > 1 ? studio.literal(type, depth - 1) : fit(expression(), type, line, "O valor do vetor"));
        if (!take(",")) break;
      }
      need("}");
      return `[${items}]`;
    },
    /** Atribuição, incremento ou chamada: o que pode vir solto ou no `para`. */
    simple() {
      const { line, kind, value } = tok();
      if (kind === "nome" && TYPES[value]) return studio.declaration();
      if (kind !== "nome") fail(line, `Era esperado um comando, mas encontrei ${shown()}.`);
      at++;
      const e = reference({ value, line });
      if (e.call) return `${e.js};`;
      if (!e.target) fail(line, `Escolha uma posição de "${value}", como ${value}[1].`);
      if (e.target.constant) fail(line, `"${value}" é uma constante e não pode mudar.`);
      const op = take("=", "++", "--", "+=", "-=", "*=", "/=");
      if (!op) return fail(line, `Falta dizer o que fazer com "${value}".`);
      if (op.value === "=") return `${e.js}=${fit(expression(), e.type, line, `"${e.label}"`)};`;
      const step = op.value[1] === "=" ? expression() : { type: I, js: "1" };
      return `${e.js}=${fit(binary({ value: op.value[0], line }, e, step), e.type, line, `"${e.label}"`)};`;
    },
    statement() {
      const t = tok();
      const { line } = t;
      if (take(";")) return "";
      if (t.kind !== "nome") return studio.simple();
      const commands = {
        const: () => studio.declaration(true),
        se() {
          need("(");
          const test = condition("se");
          need(")");
          const yes = studio.body();
          return `if(${test})${yes}${take("senao", "senão") ? `else ${studio.body()}` : ""}`;
        },
        enquanto() {
          need("(");
          const test = condition("enquanto");
          need(")");
          return `while($.line=${line},${test})${studio.body()}`;
        },
        faca() {
          const body = studio.body();
          need("enquanto");
          need("(");
          const test = condition("enquanto");
          need(")");
          return `do ${body} while(${test});`;
        },
        para() {
          need("(");
          return inScope(() => {
            const first = is(";") ? "" : studio.simple();
            need(";");
            const test = is(";") ? "true" : condition("para");
            need(";");
            const step = is(")") ? "" : studio.simple().slice(0, -1);
            need(")");
            return `{${first}for(;$.line=${line},${test};${step})${studio.body()}}`;
          });
        },
        escolha() {
          need("(");
          const e = expression();
          need(")");
          need("{");
          let js = `switch(${e.js}){`;
          while (!take("}")) {
            const { line: here } = need("caso");
            if (take("contrario", "contrário")) js += "default:";
            else {
              const value = expression();
              if (value.type !== e.type) fail(here, `O "caso" deve ser ${e.type}, como o valor do "escolha".`);
              js += `case ${value.js}:`;
            }
            need(":");
            js += inScope(() => {
              let body = "";
              while (!is("caso", "}")) {
                if (tok().kind === "fim") fail(tok().line, 'Faltou fechar o "escolha" com "}".');
                body += studio.statement();
              }
              return `{${body}}`;
            });
          }
          return `${js}}`;
        },
        pare: () => "break;",
        retorne: () => giveBack(line),
        leia: read,
        escreva: () => write(),
        limpa() {
          need("(");
          need(")");
          return "$.clear();";
        },
        funcao: () => fail(line, 'Uma função não pode ficar dentro de outra. Confira se faltou um "}" antes.'),
      };
      const word = { faça: "faca", função: "funcao" }[t.value] || t.value;
      if (!Object.hasOwn(commands, word)) return mark(line) + studio.simple();
      at++;
      return mark(line) + commands[word]();
    },
    /** A linha `funcao tipo nome(parâmetros)`. */
    header() {
      const type = TYPES[tok().value] ? TYPES[name()] : "vazio";
      const { line } = tok();
      const id = name("o nome da função");
      need("(");
      const params = [];
      while (!is(")")) {
        const kind = TYPES[name("o tipo do parâmetro")];
        if (!kind) fail(line, `"${id}": diga o tipo de cada parâmetro, como inteiro x.`);
        const ref = Boolean(take("&"));
        const param = { type: kind, ref, dims: null, id: name("o nome do parâmetro") };
        const dims = [];
        while (take("[")) {
          if (!is("]")) expression();
          need("]");
          dims.push({ start: 0 });
        }
        if (dims.length) Object.assign(param, { dims, ref: false });
        params.push(param);
        if (!take(",")) break;
      }
      need(")");
      return { id, line, type, params, js: `f${counter++}` };
    },
    program() {
      if (!take("programa")) fail(tok().line, 'O programa começa com "programa {" (Portugol Studio) ou com "algoritmo" (VisuAlg).');
      need("{");
      // primeiro só os nomes das funções: uma pode usar outra que vem depois
      const start = at;
      for (let depth = 1; depth && tok().kind !== "fim"; ) {
        if (depth === 1 && take("funcao", "função")) {
          const f = studio.header();
          if (functions.has(f.id)) fail(f.line, `A função "${f.id}" já existe.`);
          functions.set(f.id, f);
          continue;
        }
        if (is("{")) depth++;
        if (is("}")) depth--;
        at++;
      }
      at = start;
      let js = "";
      while (!is("}")) {
        const { line } = tok();
        if (tok().kind === "fim") fail(line, 'Faltou fechar o programa com "}".');
        if (take("inclua")) {
          need("biblioteca");
          const library = name("o nome da biblioteca");
          if (!LIBRARIES[library]) fail(line, `A biblioteca ${library} não funciona no vsx. Há ${Object.keys(LIBRARIES).join(", ")}.`);
          libraries.set(take("-->") ? name("o apelido da biblioteca") : library, library);
        } else if (take("funcao", "função")) {
          const { id } = studio.header();
          js += defineFunction(functions.get(id), () => studio.block());
        } else if (take("const")) js += mark(line) + studio.declaration(true);
        else if (TYPES[tok().value]) js += mark(line) + studio.declaration();
        else if (!take(";")) fail(line, `Era esperado "funcao" ou uma variável, mas encontrei ${shown()}.`);
      }
      if (!functions.has("inicio")) fail(1, "Falta a função inicio: funcao inicio() { ... }");
      return `${js}await ${functions.get("inicio").js}();`;
    },
  };

  /* -------------------------------------------------------------- VisuAlg */

  const alg = {
    until(...ends) {
      let js = "";
      while (!is(...ends)) {
        if (tok().kind === "fim") fail(tok().line, `Faltou "${ends[0]}".`);
        js += alg.statement();
      }
      return js;
    },
    type() {
      const { line } = tok();
      const word = name("um tipo");
      if (word !== "vetor") {
        return { type: TYPES[word] || fail(line, `O tipo "${word}" não existe. Use inteiro, real, caractere ou logico.`), dims: null };
      }
      need("[");
      const dims = [];
      const bound = () => {
        const minus = take("-") ? -1 : 1;
        const t = tokens[at++];
        const constant = t.kind === "nome" && find(t.value);
        if (t.kind !== "numero" && !constant?.constant) fail(line, "O tamanho do vetor deve ser um número, como vetor[1..10].");
        return constant ? constant.value : minus * Number(t.value);
      };
      do {
        const start = bound();
        need("..");
        dims.push({ start, size: bound() - start + 1 });
      } while (take(","));
      need("]");
      need("de");
      return { ...alg.type(), dims };
    },
    /** `a, b: inteiro` depois de `var`, até outra parte do programa. */
    variables() {
      let js = "";
      while (tok().kind === "nome" && !is("inicio", "início", "var", "const", "funcao", "função", "procedimento")) {
        const ids = [];
        do ids.push({ line: tok().line, id: name("o nome da variável") });
        while (take(","));
        need(":");
        const { type, dims } = alg.type();
        for (const { id, line } of ids) {
          const entry = declare(id, { type, dims }, line);
          js += `let ${entry.js}=${dims ? `$.array([${dims.map((d) => d.size)}],${DEFAULTS[type]},null)` : DEFAULTS[type]};`;
        }
        take(";");
      }
      return js;
    },
    constants() {
      let js = "";
      while (tok().kind === "nome" && !is("inicio", "início", "var", "funcao", "função", "procedimento")) {
        const { line } = tok();
        const id = name();
        need("=");
        const e = expression();
        const entry = declare(id, { type: e.type, dims: null, constant: true, value: Number(e.js) }, line);
        js += `let ${entry.js}=${e.js};`;
        take(";");
      }
      return js;
    },
    header(isFunction) {
      const { line } = tok();
      const id = name("o nome");
      const params = [];
      if (take("(")) {
        while (!is(")")) {
          const ref = Boolean(take("var"));
          const ids = [];
          do ids.push(name("o nome do parâmetro"));
          while (take(","));
          need(":");
          const { type, dims } = alg.type();
          for (const param of ids) params.push({ id: param, type, dims, ref: ref && !dims });
          if (!take(";", ",")) break;
        }
        need(")");
      }
      let type = "vazio";
      if (isFunction) {
        need(":");
        type = alg.type().type;
      }
      return { id, line, type, params, js: `f${counter++}` };
    },
    statement() {
      const t = tok();
      const { line } = t;
      if (take(";")) return "";
      if (t.kind !== "nome") fail(line, `Era esperado um comando, mas encontrei ${shown()}.`);
      // ajustes da janela do VisuAlg: aqui não mudam nada
      const skip = () => {
        while (tok().line === line && tok().kind !== "fim") at++;
        return "";
      };
      const commands = {
        se() {
          const test = condition("se");
          if (!take("entao", "então")) need("entao", ' depois da condição do "se"');
          const yes = alg.until("fimse", "senao", "senão");
          const no = take("senao", "senão") ? `else{${alg.until("fimse")}}` : "";
          at++;
          return `if(${test}){${yes}}${no}`;
        },
        enquanto() {
          const test = condition("enquanto");
          if (!take("faca", "faça")) need("faca", ' depois da condição do "enquanto"');
          const body = alg.until("fimenquanto");
          at++;
          return `while($.line=${line},${test}){${body}}`;
        },
        repita() {
          const body = alg.until("ate", "até", "fimrepita");
          if (take("fimrepita")) return `for(;;){${body}}`;
          at++;
          return `do{${body}}while(!${condition("ate")});`;
        },
        para() {
          const i = target();
          if (i.type !== I) fail(line, 'A variável do "para" deve ser inteira.');
          need("de");
          const from = fit(expression(), I, line, 'O começo do "para"');
          if (!take("ate", "até")) need("ate");
          const to = fit(expression(), I, line, 'O fim do "para"');
          const step = take("passo") ? fit(expression(), I, line, 'O "passo"') : "1";
          if (!take("faca", "faça")) need("faca", ' no fim da linha do "para"');
          const body = alg.until("fimpara");
          at++;
          const n = counter++;
          return `{const e${n}=${to},s${n}=$.step(${step});for(${i.js}=${from};s${n}>0?${i.js}<=e${n}:${i.js}>=e${n};${i.js}+=s${n}){${body}}}`;
        },
        escolha() {
          const value = expression();
          const key = `e${counter++}`;
          let js = `{const ${key}=${value.js};`;
          let first = true;
          while (take("caso")) {
            const tests = [];
            do {
              const a = expression();
              if (take("ate", "até")) tests.push(`(${key}>=${a.js}&&${key}<=${expression().js})`);
              else tests.push(`${key}===${a.js}`);
            } while (take(","));
            js += `${first ? "" : "else "}if(${tests.join("||")}){${alg.until("fimescolha", "caso", "outrocaso")}}`;
            first = false;
          }
          if (take("outrocaso")) js += `${first ? "" : "else"}{${alg.until("fimescolha")}}`;
          need("fimescolha");
          return `${js}}`;
        },
        escreva: () => write(),
        escreval: () => write(true),
        leia: read,
        interrompa: () => "break;",
        retorne: () => giveBack(line),
        limpatela: () => "$.clear();",
        aleatorio: skip,
        cronometro: skip,
        timer: skip,
        eco: skip,
        pausa: skip,
        debug: skip,
      };
      if (Object.hasOwn(commands, t.value) && !find(t.value)) {
        at++;
        return mark(line) + commands[t.value]();
      }
      if (functions.has(t.value)) {
        at++;
        return `${mark(line)}${call(t.value, functions.get(t.value), line).js};`;
      }
      const e = target();
      if (is("=")) fail(line, 'Para guardar um valor, use "<-".');
      if (!take("<-", ":=")) need("<-", ` depois de "${t.value}"`);
      return `${mark(line)}${e.js}=${fit(expression(), e.type, line, `"${e.label}"`)};`;
    },
    program() {
      need("algoritmo");
      if (tok().kind === "texto") at++;
      // primeiro as constantes e os nomes: uma função pode usar outra que vem depois
      const start = at;
      while (tok().kind !== "fim") {
        const isFunction = is("funcao", "função");
        if (isFunction || is("procedimento")) {
          at++;
          const f = alg.header(isFunction);
          if (functions.has(f.id)) fail(f.line, `"${f.id}" já existe.`);
          functions.set(f.id, f);
        } else at++;
      }
      at = start;
      let js = "";
      while (!take("inicio", "início")) {
        const { line } = tok();
        if (take("var")) js += alg.variables();
        else if (take("const")) js += alg.constants();
        else if (is("funcao", "função", "procedimento")) {
          const isFunction = tokens[at++].value !== "procedimento";
          const { id } = alg.header(isFunction);
          js += defineFunction(functions.get(id), () => {
            let body = "";
            while (is("var", "const")) body += tokens[at++].value === "var" ? alg.variables() : alg.constants();
            if (!take("inicio", "início")) need("inicio");
            body += alg.until(isFunction ? "fimfuncao" : "fimprocedimento", "fimfunção");
            at++;
            return body;
          });
        } else fail(line, `Era esperado "var" ou "inicio", mas encontrei ${shown()}.`);
      }
      return js + alg.until("fimalgoritmo");
    },
  };

  /* ------------------------------------------------------------- execução */

  let depth = 0;
  const opened = [];
  const $ = {
    open(name, mode) {
      const text = io.files.read(name);
      if (mode === 0 && text === null) throw new Falha(`O arquivo "${name}" não existe.`);
      const lines = (text ?? "").split(/\r?\n/);
      if (lines[lines.length - 1] === "") lines.pop();
      if (mode === 1) io.files.write(name, "");
      return opened.push({ name, mode, lines, next: 0, text: mode === 2 && text ? text.replace(/([^\n])$/, "$1\n") : "" });
    },
    file(id, reading) {
      const file = opened[id - 1];
      if (!file) throw new Falha("Este arquivo não está aberto.");
      if (reading !== (file.mode === 0)) throw new Falha(`O arquivo "${file.name}" foi aberto para ${file.mode === 0 ? "leitura" : "escrita"}.`);
      return file;
    },
    close: (id) => void (opened[id - 1] = null),
    ended(id) {
      const file = $.file(id, true);
      return file.next >= file.lines.length;
    },
    readLine(id) {
      const file = $.file(id, true);
      return file.lines[file.next++] ?? "";
    },
    writeLine(text, id) {
      const file = $.file(id, false);
      file.text += `${text}\n`;
      io.files.write(file.name, file.text);
    },
    line: 1,
    enter() {
      if (++depth > 2000) throw new Falha("A função chama a si mesma sem parar.");
    },
    leave: () => depth--,
    write: (text) => io.write(text),
    clear: () => io.clear(),
    sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
    noReturn(id) {
      throw new Falha(`A função "${id}" terminou sem um "retorne".`);
    },
    async read(type) {
      const text = await io.ask();
      if (type === "cadeia") return text;
      if (type === "caracter") return text[0] ?? " ";
      if (type === "logico") return /^\s*v/i.test(text);
      const value = $.number(text);
      if (type === "inteiro" && !Number.isInteger(value)) throw new Falha(`Era esperado um número inteiro, mas foi digitado "${text}".`);
      return value;
    },
    number(text) {
      const value = Number(String(text).trim().replace(",", "."));
      if (!String(text).trim() || Number.isNaN(value)) throw new Falha(`Era esperado um número, mas foi digitado "${text}".`);
      return value;
    },
    parse(text, base) {
      const value = parseInt(text, base);
      if (Number.isNaN(value)) throw new Falha(`"${text}" não é um número inteiro.`);
      return value;
    },
    show(value, type, width, digits) {
      let text = String(value);
      if (type === "logico") {
        text = value ? "verdadeiro" : "falso";
        if (visualg) text = text.toUpperCase();
      } else if (typeof value === "number") {
        if (digits !== undefined) text = value.toFixed(digits);
        else if (type === "real" && !visualg && Number.isInteger(value)) text = value.toFixed(1);
      }
      if (width === undefined) return text;
      return typeof value === "number" ? text.padStart(width) : text.padEnd(width).slice(0, width);
    },
    array(sizes, empty, values) {
      const [size, ...rest] = sizes;
      const length = size ?? values.length;
      if (!(length > 0)) throw new Falha("O tamanho do vetor deve ser maior que zero.");
      if (values && values.length > length) throw new Falha(`O vetor tem ${length} posições, mas recebeu ${values.length} valores.`);
      return Array.from({ length }, (_, i) => (rest.length ? $.array(rest, empty, values?.[i]) : (values?.[i] ?? empty)));
    },
    at(array, index, start, id) {
      const i = index - start;
      if (!(i >= 0 && i < array.length)) {
        throw new Falha(`A posição ${index} não existe em "${id}" (vai de ${start} a ${start + array.length - 1}).`);
      }
      return i;
    },
    div: (a, b) => Math.trunc($.over(a, b)),
    mod: (a, b) => ($.over(a, b), a % b),
    over(a, b) {
      if (b === 0) throw new Falha("Divisão por zero.");
      return a / b;
    },
    root(a, n = 2) {
      if (a < 0) throw new Falha("Raiz de número negativo.");
      return n === 2 ? Math.sqrt(a) : a ** (1 / n);
    },
    round: (a, places) => Math.round(a * 10 ** places) / 10 ** places,
    random: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
    step(value) {
      if (value === 0) throw new Falha('O "passo" não pode ser zero.');
      return value;
    },
    char(text, i) {
      if (text[i] === undefined) throw new Falha(`O texto "${text}" não tem a posição ${i}.`);
      return text[i];
    },
  };

  const js = visualg ? alg.program() : studio.program();
  const AsyncFunction = (async () => {}).constructor;
  return new AsyncFunction("$", "io", `"use strict";${js}`)($, io).catch((error) => {
    const known = error instanceof RangeError ? new Falha("A função chama a si mesma sem parar.") : error;
    known.line ??= $.line;
    throw known;
  });
}
