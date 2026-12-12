/**
 * Aba "Terminal": um terminal de verdade (xterm.js, o mesmo do VS Code) ligado
 * a um shell na ponte, ou seja, no Codespace do aluno. Nada roda no aparelho
 * do aluno. É aqui que ele instala e usa o OpenCode, o npm, o git...
 *
 * Conversa com a ponte por WebSocket (/api/terminal). O navegador não manda
 * cabeçalhos num WebSocket, então a primeira mensagem leva o token do GitHub.
 */
import { Terminal } from "../vendor/xterm/xterm.js";
import { FitAddon } from "../vendor/xterm/addon-fit.js";

const THEME = {
  background: "#282a36",
  foreground: "#f8f8f2",
  cursor: "#f8f8f2",
  cursorAccent: "#282a36",
  selectionBackground: "#44475a",
  black: "#21222c",
  red: "#ff5555",
  green: "#50fa7b",
  yellow: "#f1fa8c",
  blue: "#bd93f9",
  magenta: "#ff79c6",
  cyan: "#8be9fd",
  white: "#f8f8f2",
  brightBlack: "#6272a4",
  brightRed: "#ff6e6e",
  brightGreen: "#69ff94",
  brightYellow: "#ffffa5",
  brightBlue: "#d6acff",
  brightMagenta: "#ff92df",
  brightCyan: "#a4ffff",
  brightWhite: "#ffffff",
};

/** Prévia com as cores da escola (js/identity.js): o fundo do terminal acompanha. */
const ESCOLA = {
  ...THEME,
  background: "#161a3a",
  cursorAccent: "#161a3a",
  selectionBackground: "#2e3477",
  black: "#11142e",
  yellow: "#ffe600",
  blue: "#3ec1f0",
  cyan: "#7fd6f5",
  brightBlack: "#7a82c4",
};
const themeNow = () => (document.documentElement.dataset.identity === "escola" ? ESCOLA : THEME);

/** Teclas da barra do celular. */
const KEYS = {
  esc: "\x1b",
  tab: "\t",
  "ctrl-c": "\x03",
  up: "\x1b[A",
  down: "\x1b[B",
  right: "\x1b[C",
  left: "\x1b[D",
};

export class Shell {
  constructor({ screen, offline, keys, getToken }) {
    this.screen = screen;
    this.offline = offline;
    this.getToken = getToken;
    this.url = null;
    this.socket = null;
    this.term = null;
    this.fitAddon = null;
    this.retryTimer = null;
    /** O shell da ponte respondeu (mensagem `ready`). */
    this.ready = false;
    /** Comandos pedidos antes de o terminal ficar pronto. */
    this.queue = [];
    /** Quem espera um texto na saída: { pattern, resolve, timer }. */
    this.waiters = [];
    this.tail = "";
    this.onState = () => {};

    keys.addEventListener("click", (event) => {
      const key = event.target.closest("button")?.dataset.key;
      if (!key) return;
      this.send({ type: "input", data: KEYS[key] });
      this.term?.focus();
    });
    new ResizeObserver(() => this.fit()).observe(screen);
  }

  get connected() {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  /** Cria o xterm na primeira vez que o terminal aparece. */
  #ensureTerminal() {
    if (this.term) return;
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim();
    this.term = new Terminal({
      theme: themeNow(),
      fontFamily: font || "monospace",
      fontSize: 13,
      cursorBlink: true,
      scrollback: 5000,
      allowProposedApi: false,
    });
    this.fitAddon = new FitAddon();
    this.term.loadAddon(this.fitAddon);
    window.addEventListener("vsx-identity", () => {
      if (this.term) this.term.options.theme = themeNow();
    });
    this.term.open(this.screen);
    this.term.onData((data) => this.send({ type: "input", data }));
    this.term.onResize(({ cols, rows }) => this.send({ type: "resize", cols, rows }));
    this.fit();
  }

  fit() {
    if (!this.term || !this.screen.offsetParent) return;
    try {
      this.fitAddon.fit();
    } catch {
      /* painel recolhido */
    }
  }

  focus() {
    this.term?.focus();
  }

  send(payload) {
    if (this.connected) this.socket.send(JSON.stringify(payload));
  }

  /** Liga o terminal à ponte em `url` (http/https). */
  connect(url) {
    // já ligado (ou ligando) a esta ponte: não derruba a conexão nem a fila
    if (this.url === url && this.socket && this.socket.readyState <= WebSocket.OPEN) return;
    const queue = this.queue;
    this.disconnect();
    this.queue = queue;
    this.url = url;
    this.#ensureTerminal();
    this.#open();
  }

  #open() {
    clearTimeout(this.retryTimer);
    if (!this.url) return;
    const socket = new WebSocket(`${this.url.replace(/^http/, "ws")}/api/terminal`);
    this.socket = socket;

    socket.addEventListener("open", () => {
      this.fit();
      socket.send(
        JSON.stringify({ type: "auth", token: this.getToken(), cols: this.term.cols, rows: this.term.rows }),
      );
    });

    socket.addEventListener("message", (event) => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }
      if (message.type === "ready") {
        this.offline.hidden = true;
        this.term.reset();
        if (message.replay) this.term.write(message.replay);
        this.fit();
        this.ready = true;
        this.onState();
        for (const command of this.queue.splice(0)) this.send({ type: "input", data: command });
      } else if (message.type === "output") {
        this.term.write(message.data);
        this.#watch(message.data);
      } else if (message.type === "exit") {
        this.term.write("\r\n\x1b[2m[o terminal foi encerrado; clique em ↻ para abrir outro]\x1b[0m\r\n");
      } else if (message.type === "error") {
        this.term.write(`\r\n\x1b[31m${message.message}\x1b[0m\r\n`);
      }
    });

    socket.addEventListener("close", () => {
      if (this.socket !== socket) return;
      this.socket = null;
      this.ready = false;
      this.onState();
      // a conexão caiu (rede do celular, Codespace reiniciando): tenta de novo
      if (this.url) this.retryTimer = setTimeout(() => this.#open(), 3000);
    });
  }

  /**
   * Digita um comando no terminal, como se o aluno tivesse digitado (ele vê
   * tudo acontecer). Se o terminal ainda não está pronto, espera por ele.
   */
  run(command) {
    const data = `${command}\r`;
    if (this.ready && this.connected) this.send({ type: "input", data });
    else this.queue.push(data);
  }

  /** Espera `pattern` aparecer na saída do terminal (até `timeout` ms). */
  waitFor(pattern, timeout) {
    return new Promise((resolve, reject) => {
      const waiter = { pattern, resolve };
      waiter.timer = setTimeout(() => {
        this.waiters = this.waiters.filter((item) => item !== waiter);
        reject(new Error("O terminal demorou demais para responder."));
      }, timeout);
      this.waiters.push(waiter);
    });
  }

  #watch(data) {
    if (!this.waiters.length) return;
    // guarda só o fim da saída: o texto esperado pode chegar partido em dois
    this.tail = (this.tail + data).slice(-4096);
    for (const waiter of [...this.waiters]) {
      if (!waiter.pattern.test(this.tail)) continue;
      clearTimeout(waiter.timer);
      this.waiters = this.waiters.filter((item) => item !== waiter);
      this.tail = "";
      waiter.resolve();
    }
  }

  disconnect() {
    clearTimeout(this.retryTimer);
    this.queue = [];
    this.ready = false;
    this.url = null;
    const socket = this.socket;
    this.socket = null;
    socket?.close();
    this.offline.hidden = false;
    this.onState();
  }

  /** Encerra o shell atual e abre outro, na pasta do repositório aberto. */
  restart() {
    this.send({ type: "restart" });
    this.term?.focus();
  }
}
