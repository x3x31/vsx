/**
 * O terminal do vsx: um shell de verdade na máquina da ponte (o Codespace do
 * aluno), como o terminal do VS Code. Continua rodando quando o navegador
 * fecha; quem volta recebe o que passou (scrollback) e segue de onde parou.
 *
 * No Linux e no Mac o shell roda num PTY (server/vsx_pty.py, Python da própria
 * máquina): `opencode`, `nano` e afins funcionam. Sem Python (Windows), cai
 * num modo simples por pipes, bom para comandos de linha, não para telas
 * interativas.
 */
import { spawn, spawnSync } from "node:child_process";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PTY_HELPER = path.join(path.dirname(fileURLToPath(import.meta.url)), "vsx_pty.py");
const SCROLLBACK = 256 * 1024;

let pythonCommand;
/** Python com o módulo `pty` (Linux e Mac), ou null. */
function python() {
  if (pythonCommand !== undefined) return pythonCommand;
  pythonCommand = null;
  if (process.platform === "win32") return null;
  for (const command of ["python3", "python"]) {
    const probe = spawnSync(command, ["-c", "import pty, termios"], { stdio: "ignore", timeout: 5000 });
    if (probe.status === 0) {
      pythonCommand = command;
      break;
    }
  }
  return pythonCommand;
}

/** bash; no Windows, o bash do Git, se houver, senão o cmd. */
function shellProgram() {
  if (process.env.VSX_SHELL) return [process.env.VSX_SHELL];
  if (process.platform !== "win32") {
    return fs.existsSync("/bin/bash") ? ["/bin/bash", "-l"] : ["/bin/sh", "-l"];
  }
  const gitBash = [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Programs")]
    .filter(Boolean)
    .map((dir) => path.join(dir, "Git", "bin", "bash.exe"))
    .find((file) => fs.existsSync(file));
  return gitBash ? [gitBash, "-i"] : [process.env.ComSpec || "cmd.exe"];
}

export class ShellSession extends EventEmitter {
  #child = null;
  #scrollback = "";
  #line = ""; // modo por pipes: a linha que o aluno está digitando
  #decoder = null;
  pty = false;
  exitCode = null;

  constructor({ cwd, env, cols = 80, rows = 24 }) {
    super();
    this.cwd = cwd;
    this.env = env;
    this.cols = cols;
    this.rows = rows;
  }

  get running() {
    return Boolean(this.#child) && this.exitCode === null;
  }

  get scrollback() {
    return this.#scrollback;
  }

  start() {
    const program = shellProgram();
    const py = python();
    const env = {
      ...this.env,
      TERM: "xterm-256color",
      COLORTERM: "truecolor",
      VSX_COLS: String(this.cols),
      VSX_ROWS: String(this.rows),
    };
    this.pty = Boolean(py);
    this.#decoder = new TextDecoder();
    this.exitCode = null;
    this.#child = this.pty
      ? spawn(py, ["-I", PTY_HELPER, ...program], { cwd: this.cwd, env, stdio: ["pipe", "pipe", "pipe", "pipe"] })
      : spawn(program[0], program.slice(1), { cwd: this.cwd, env, stdio: ["pipe", "pipe", "pipe"] });

    const onData = (chunk) => {
      let text = this.#decoder.decode(chunk, { stream: true });
      // sem PTY ninguém converte \n em \r\n para o terminal
      if (!this.pty) text = text.replace(/\r?\n/g, "\r\n");
      this.#output(text);
    };
    this.#child.stdout.on("data", onData);
    this.#child.stderr.on("data", onData);
    this.#child.stdin.on("error", () => {});
    this.#child.on("error", (err) => {
      this.#output(`\r\n[vsx] Não foi possível abrir o terminal: ${err.message}\r\n`);
      this.exitCode = 127;
      this.emit("exit", 127);
    });
    this.#child.on("exit", (code) => {
      this.exitCode = code ?? 0;
      this.emit("exit", this.exitCode);
    });
    if (!this.pty) {
      this.#output("[vsx] Terminal simples (sem PTY): comandos de linha funcionam, telas interativas não.\r\n");
    }
  }

  #output(text) {
    this.#scrollback = (this.#scrollback + text).slice(-SCROLLBACK);
    this.emit("data", text);
  }

  write(data) {
    if (!this.running) return;
    if (this.pty) {
      this.#child.stdin.write(data);
      return;
    }
    // modo por pipes: o próprio vsx faz o eco e monta a linha
    for (const char of data) {
      if (char === "\r") {
        this.#output("\r\n");
        this.#child.stdin.write(`${this.#line}\n`);
        this.#line = "";
      } else if (char === "\x7f" || char === "\b") {
        if (this.#line) {
          this.#line = this.#line.slice(0, -1);
          this.#output("\b \b");
        }
      } else if (char === "\x03") {
        this.#line = "";
        this.#output("^C\r\n");
      } else if (char >= " ") {
        this.#line += char;
        this.#output(char);
      }
    }
  }

  resize(cols, rows) {
    if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 2 || rows < 2) return;
    this.cols = cols;
    this.rows = rows;
    if (this.pty && this.running) this.#child.stdio[3].write(`${cols} ${rows}\n`);
  }

  stop() {
    if (!this.#child) return;
    try {
      if (process.platform === "win32") spawn("taskkill", ["/pid", String(this.#child.pid), "/t", "/f"]);
      else this.#child.kill("SIGHUP");
    } catch {
      /* já saiu */
    }
  }
}
