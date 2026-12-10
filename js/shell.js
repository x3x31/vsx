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
      theme: THEME,
      fontFamily: font || "monospace",
      fontSize: 13,
      cursorBlink: true,
      scrollback: 5000,
      allowProposedApi: false,
    });
    this.fitAddon = new FitAddon();
    this.term.loadAddon(this.fitAddon);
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
    this.disconnect();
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
      } else if (message.type === "output") {
        this.term.write(message.data);
      } else if (message.type === "exit") {
        this.term.write("\r\n\x1b[2m[o terminal foi encerrado; clique em ↻ para abrir outro]\x1b[0m\r\n");
      } else if (message.type === "error") {
        this.term.write(`\r\n\x1b[31m${message.message}\x1b[0m\r\n`);
      }
    });

    socket.addEventListener("close", () => {
      if (this.socket !== socket) return;
      this.socket = null;
      // a conexão caiu (rede do celular, Codespace reiniciando): tenta de novo
      if (this.url) this.retryTimer = setTimeout(() => this.#open(), 3000);
    });
  }

  disconnect() {
    clearTimeout(this.retryTimer);
    this.url = null;
    const socket = this.socket;
    this.socket = null;
    socket?.close();
    this.offline.hidden = false;
  }

  /** Encerra o shell atual e abre outro, na pasta do repositório aberto. */
  restart() {
    this.send({ type: "restart" });
    this.term?.focus();
  }
}
