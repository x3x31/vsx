import { bridge } from "./api.js";
import { clear, el, toast } from "./dom.js";

const TOOL_SUMMARIES = {
  read: (input) => input?.path || input?.filePath || "",
  write: (input) => input?.path || input?.filePath || "",
  edit: (input) => input?.path || input?.filePath || "",
  patch: (input) => input?.path || input?.filePath || "",
  bash: (input) => input?.command || "",
  shell: (input) => input?.command || "",
  grep: (input) => input?.pattern || "",
  glob: (input) => input?.pattern || "",
  list: (input) => input?.path || "",
  ls: (input) => input?.path || "",
  webfetch: (input) => input?.url || "",
  todowrite: () => "",
};

/** Primeiras palavras que fazem o terminal rodar a linha como comando. */
const SHELL_WORDS = new Set([
  "bash", "bun", "cat", "cp", "curl", "echo", "git", "ls", "mkdir", "mv", "node", "npm", "npx",
  "opencode", "pip", "pip3", "pnpm", "pwd", "python", "python3", "rm", "sh", "touch", "wget",
  "which", "yarn",
]);

/**
 * Se a linha é um comando de terminal (começa com `$` ou com um comando
 * conhecido, como `curl`, `npm` ou `git`), devolve o comando; senão, null
 * e a linha vai para o OpenCode.
 */
export function shellCommand(text) {
  const line = text.trim();
  if (line.startsWith("$")) return line.slice(1).trim();
  const word = line.split(/\s+/)[0];
  return SHELL_WORDS.has(word) ? line : null;
}

/** Saída de terminal legível: sem cores e com as barras de progresso (\r) resolvidas. */
function plainOutput(raw) {
  return raw
    .replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.slice(line.lastIndexOf("\r") + 1))
    .join("\n");
}

function summarize(name, input = {}, root = "") {
  const fn = TOOL_SUMMARIES[name];
  let value = "";
  if (fn) value = fn(input) || "";
  if (!value) {
    const keys = Object.keys(input);
    return keys.length ? `${name} ${keys.slice(0, 2).join(" ")}` : name;
  }
  if (root && typeof value === "string") {
    value = value.split(root).join("").replace(/^[\\/]/, "").replaceAll("\\", "/");
  }
  return `${name} ${value}`;
}

export class Terminal {
  constructor({
    logNode,
    formNode,
    inputNode,
    targetNode,
    modelSelect,
    agentSelect,
    interruptButton,
    newSessionButton,
    clearButton,
    permissionsNode,
    getSession,
  }) {
    this.logNode = logNode;
    this.formNode = formNode;
    this.inputNode = inputNode;
    this.targetNode = targetNode;
    this.modelSelect = modelSelect;
    this.agentSelect = agentSelect;
    this.interruptButton = interruptButton;
    this.newSessionButton = newSessionButton;
    this.clearButton = clearButton;
    this.permissionsNode = permissionsNode;
    this.getSession = getSession;

    this.session = null;
    this.models = [];
    this.agents = [];
    this.stream = null;
    this.reasoning = null;
    this.busy = false;
    this.permissionTimer = null;

    this.formNode.addEventListener("submit", (event) => {
      event.preventDefault();
      this.send();
    });

    this.inputNode.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        this.send();
      }
    });

    this.inputNode.addEventListener("input", () => {
      this.inputNode.style.height = "auto";
      this.inputNode.style.height = `${Math.min(this.inputNode.scrollHeight, 140)}px`;
    });

    this.interruptButton.addEventListener("click", () => this.interrupt());
    this.newSessionButton.addEventListener("click", () => this.newSession());
    this.clearButton.addEventListener("click", () => this.clear());

    this.modelSelect.addEventListener("change", async () => {
      const option = this.modelSelect.selectedOptions[0];
      if (!option?.value) return;
      const [providerID, ...rest] = option.value.split("/");
      const id = rest.join("/");
      try {
        await bridge.setModel({ id, providerID });
        toast(`Modelo: ${option.textContent}`, "success");
      } catch (err) {
        toast(err.message, "error");
      }
    });

    this.agentSelect.addEventListener("change", async () => {
      const agent = this.agentSelect.value;
      if (!agent) return;
      try {
        await bridge.setAgent(agent);
        toast(`Agente: ${agent}`, "success");
      } catch (err) {
        toast(err.message, "error");
      }
    });
  }

  get sessionId() {
    return this.session?.id || null;
  }

  /** Raiz do espelho local do repositório, usada para encurtar caminhos. */
  get root() {
    return this.getSession()?.path || "";
  }

  /** Abre a sessão do OpenCode; quem enviar antes disso espera por ela. */
  attach() {
    this.ready = this.open();
    return this.ready;
  }

  async open() {
    this.openError = null;
    if (!this.getSession()) {
      // sem repositório ainda dá para rodar comandos (por exemplo, instalar o OpenCode)
      if (bridge.online) {
        this.inputNode.disabled = false;
        this.setBusy(false);
      }
      return;
    }
    await this.detach();
    this.inputNode.disabled = false;
    this.targetNode.textContent = this.getSession()?.fullName || "";

    if (!bridge.online) {
      this.showOffline();
      return;
    }

    try {
      const { session, models, agents } = await bridge.session();
      this.session = session;
      this.models = models || [];
      this.agents = agents || [];
      // logo depois de iniciar, o OpenCode ainda pode estar carregando o catálogo de modelos
      for (let tries = 0; !this.models.length && tries < 3; tries++) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        const again = await bridge.session();
        this.models = again.models || [];
        this.agents = again.agents || this.agents;
      }
      this.renderSelectors();
      await this.renderHistory();
      if (!this.models.length) {
        this.log(
          "system",
          "Nenhum modelo de IA disponível. Clique em “IA”, aqui no terminal, e conecte uma conta.",
        );
      }
      this.pollPermissions();
    } catch (err) {
      this.openError = err.status === 503 ? err.message : `Não foi possível iniciar o OpenCode: ${err.message}`;
      this.log("system", this.openError);
    }
  }

  /** Sem a ponte não há onde executar o OpenCode: explica como ligar. */
  showOffline() {
    this.inputNode.disabled = true;
    this.inputNode.placeholder = "OpenCode desligado — clique em “OpenCode”, no topo";
    this.clear();
    this.log("system", "Você já pode editar os arquivos e fazer commit sem o OpenCode.");
    this.log(
      "system",
      "Para conversar com o OpenCode, clique em “OpenCode: desligado”, no topo, e escolha onde ele vai rodar.",
    );
  }

  async detach() {
    clearInterval(this.permissionTimer);
    this.permissionTimer = null;
    this.session = null;
    this.stream = null;
    this.toolNodes?.clear();
    this.setBusy(false);
  }

  renderSelectors() {
    const currentModel = this.session?.model;
    clear(this.modelSelect);
    this.modelSelect.append(new Option("modelo padrão", ""));
    for (const model of this.models) {
      const providerID = model.providerID || model.canonical;
      if (!providerID) continue;
      const label = model.name ? `${model.name} (${providerID})` : `${providerID}/${model.id}`;
      const option = new Option(label, `${providerID}/${model.id}`);
      if (currentModel && currentModel.id === model.id && currentModel.providerID === providerID) {
        option.selected = true;
      }
      this.modelSelect.append(option);
    }

    const currentAgent = this.session?.agent;
    clear(this.agentSelect);
    this.agentSelect.append(new Option("agente padrão", ""));
    for (const agent of this.agents) {
      if (agent.hidden) continue;
      const option = new Option(agent.name || agent.id, agent.id);
      if (currentAgent === agent.id) option.selected = true;
      this.agentSelect.append(option);
    }
  }

  async renderHistory() {
    if (!this.session) return;
    try {
      const { messages } = await bridge.messages();
      clear(this.logNode);
      this.logNode.append(
        el("div", {
          class: "terminal-hint",
          html:
            "O OpenCode opera apenas dentro do repositório selecionado. Use <kbd>Enter</kbd> para enviar e " +
            "<kbd>Shift</kbd>+<kbd>Enter</kbd> para uma nova linha. Comandos como <kbd>git status</kbd> ou " +
            "<kbd>npm test</kbd> rodam direto; para outros, comece com <kbd>$</kbd>.",
        }),
      );

      const ordered = [...messages].reverse();
      for (const message of ordered) {
        if (message.type === "user") {
          this.log("user", message.text || message.payload?.text || "");
        } else if (message.type === "assistant") {
          for (const part of message.content || []) {
            if (part.type === "text") {
              this.log("assistant", part.text);
            } else if (part.type === "tool") {
              this.logTool(part.name, part.state?.input, part.state?.status);
            }
          }
          if (message.cost) {
            this.logMeta(
              `modelo <b>${message.model?.id || "?"}</b> · tokens <b>${message.tokens?.input || 0}↑ ${message.tokens?.output || 0}↓</b>`,
            );
          }
        }
      }
    } catch (err) {
      this.log("error", `Histórico indisponível: ${err.message}`);
    }
  }

  async send() {
    const text = this.inputNode.value.trim();
    if (!text) return;
    if (!bridge.online) {
      this.showOffline();
      return;
    }
    const command = shellCommand(text);
    if (command !== null) {
      this.inputNode.value = "";
      this.inputNode.style.height = "auto";
      await this.runShell(command);
      return;
    }
    this.inputNode.value = "";
    this.inputNode.style.height = "auto";
    if (!this.session) await this.ready;
    if (!this.session) {
      this.inputNode.value = text;
      this.log("system", this.openError || "Abra um repositório antes de conversar com o OpenCode.");
      return;
    }
    this.log("user", text);

    try {
      await bridge.prompt(text);
      this.setBusy(true);
    } catch (err) {
      this.log("error", err.message);
      this.setBusy(false);
    }
  }

  /** Roda um comando na ponte e mostra a saída enquanto ele roda. */
  async runShell(command) {
    if (!command) return;
    if (this.shellController) {
      toast("Espere o comando anterior terminar (ou interrompa com ■).", "error");
      return;
    }
    const firstNode = this.logNode.childNodes.length;
    this.log("user", `$ ${command}`);
    const output = el("pre", { class: "term-shell" });
    this.logNode.append(output);
    let raw = "";
    this.shellController = new AbortController();
    this.setBusy(true);
    try {
      const result = await bridge.shell(
        command,
        (chunk) => {
          raw = (raw + chunk).slice(-200000);
          output.textContent = plainOutput(raw);
          this.scrollToEnd();
        },
        this.shellController.signal,
      );
      if (result.exit) this.log("error", `O comando terminou com erro (código ${result.exit}).`);
      if (result.opencode?.running && !this.session) {
        if (this.getSession()) {
          // reabrir a sessão redesenha o terminal: a saída do comando continua visível
          const kept = [...this.logNode.childNodes].slice(firstNode);
          await this.attach();
          this.logNode.append(...kept);
          this.log("system", "OpenCode ligado. Já pode conversar com ele aqui.");
        } else {
          this.log("system", "OpenCode ligado. Abra um repositório para conversar com ele.");
        }
      }
    } catch (err) {
      if (err.name === "AbortError") this.log("system", "Comando interrompido.");
      else this.log("error", err.message);
    } finally {
      this.shellController = null;
      this.setBusy(false);
    }
  }

  async interrupt() {
    if (this.shellController) {
      this.shellController.abort();
      return;
    }
    try {
      await bridge.interrupt();
      this.log("system", "Interrompido pelo usuário.");
    } catch (err) {
      this.log("error", err.message);
    } finally {
      this.setBusy(false);
    }
  }

  async newSession() {
    try {
      const { session } = await bridge.newSession(
        this.agentSelect.value || undefined,
        this.modelSelect.value || undefined,
      );
      this.session = session;
      clear(this.logNode);
      this.log("system", "Nova sessão iniciada.");
    } catch (err) {
      this.log("error", err.message);
    }
  }

  clear() {
    clear(this.logNode);
    this.log("system", "Terminal limpo.");
  }

  setBusy(busy) {
    this.busy = busy;
    this.interruptButton.disabled = !busy;
    this.inputNode.placeholder = busy
      ? "processando... (Esc para interromper)"
      : "peça ao OpenCode ou digite um comando, como git status...";
  }

  /* ------------------------------------------------------------- render */

  log(kind, text) {
    const line = el("div", { class: `term-line ${kind}` });
    if (kind === "user") {
      line.append(el("span", { class: "term-sym", text: "❯" }));
      line.append(document.createTextNode(text));
    } else {
      line.textContent = text;
    }
    this.logNode.append(line);
    this.scrollToEnd();
    return line;
  }

  logMeta(text) {
    const line = el("div", { class: "term-meta", html: text });
    this.logNode.append(line);
    this.scrollToEnd();
  }

  logTool(name, input, status) {
    const line = el("div", { class: "term-line tool" });
    line.append(el("span", { text: "● " }));
    line.append(el("span", { class: "tool-title", text: summarize(name, input || {}, this.root) }));
    const marks = { completed: "✓", error: "✗", running: "…" };
    line.append(el("span", { class: "tool-status", text: ` ${marks[status] || ""}` }));
    this.logNode.append(line);
    this.scrollToEnd();
    return line;
  }

  scrollToEnd() {
    this.logNode.scrollTop = this.logNode.scrollHeight;
  }

  /* ------------------------------------------------------------- events */

  handleEvent(event) {
    const data = event.data || {};
    const type = event.type || "";
    const sessionID = data.sessionID;

    if (sessionID && this.session && sessionID !== this.session.id) return;

    switch (type) {
      case "session.text.delta": {
        const key = data.assistantMessageID;
        if (!this.stream || this.stream.key !== key) {
          this.stream = { key, node: el("div", { class: "term-inline term-line assistant" }) };
          this.logNode.append(this.stream.node);
        }
        this.stream.node.append(document.createTextNode(data.delta || ""));
        this.scrollToEnd();
        break;
      }
      case "session.text.ended": {
        if (this.stream) {
          this.stream = null;
          this.logNode.append(el("div", { class: "term-meta", text: " " }));
        }
        break;
      }
      case "session.reasoning.started": {
        this.reasoning = { node: el("div", { class: "term-inline term-line assistant" }) };
        this.logNode.append(this.reasoning.node);
        break;
      }
      case "session.reasoning.delta": {
        if (!this.reasoning) {
          this.reasoning = { node: el("div", { class: "term-inline term-line assistant" }) };
          this.logNode.append(this.reasoning.node);
        }
        this.reasoning.node.append(document.createTextNode(data.delta || ""));
        this.scrollToEnd();
        break;
      }
      case "session.reasoning.ended": {
        this.reasoning = null;
        break;
      }
      case "session.tool.input.started": {
        this.toolNodes = this.toolNodes || new Map();
        const node = this.logTool(data.name, {}, "running");
        this.toolNodes.set(data.id, { node, name: data.name, input: {} });
        break;
      }
      case "session.tool.input.ended": {
        const entry = this.toolNodes?.get(data.id);
        if (!entry) break;
        try {
          entry.input = JSON.parse(data.text || "{}");
        } catch {
          entry.input = { raw: data.text };
        }
        entry.node.replaceChildren(
          el("span", { text: "● " }),
          el("span", { class: "tool-title", text: summarize(entry.name, entry.input, this.root) }),
          el("span", { class: "tool-status", text: " …" }),
        );
        break;
      }
      case "session.tool.called": {
        const entry = this.toolNodes?.get(data.id);
        if (entry) {
          entry.input = data.input || entry.input;
          entry.node.replaceChildren(
            el("span", { text: "● " }),
            el("span", { class: "tool-title", text: summarize(entry.name, entry.input, this.root) }),
            el("span", { class: "tool-status", text: " …" }),
          );
        }
        break;
      }
      case "session.tool.success": {
        const entry = this.toolNodes?.get(data.id);
        if (entry) {
          entry.node.replaceChildren(
            el("span", { text: "● " }),
            el("span", { class: "tool-title", text: summarize(entry.name, entry.input, this.root) }),
            el("span", { class: "tool-status", text: " ✓" }),
          );
          this.toolNodes.delete(data.id);
        }
        break;
      }
      case "session.tool.failed": {
        const entry = this.toolNodes?.get(data.id);
        if (entry) {
          entry.node.replaceChildren(
            el("span", { text: "● " }),
            el("span", { class: "tool-title", text: summarize(entry.name, entry.input, this.root) }),
            el("span", { class: "tool-status", text: " ✗" }),
          );
          this.toolNodes.delete(data.id);
        }
        break;
      }
      case "session.execution.started": {
        this.setBusy(true);
        break;
      }
      case "session.step.failed": {
        // etapa do agente falhou: encerra o ciclo sem deixar o terminal "processando..."
        this.setBusy(false);
        this.stream = null;
        break;
      }
      case "session.execution.interrupted": {
        this.setBusy(false);
        this.stream = null;
        break;
      }
      case "session.execution.succeeded":
      case "session.execution.failed": {
        this.setBusy(false);
        this.stream = null;
        if (data.cost !== undefined) {
          this.logMeta(
            `tokens <b>${data.tokens?.input || 0}↑</b> <b>${data.tokens?.output || 0}↓</b>${
              data.cost ? ` · custo <b>$${data.cost.toFixed(4)}</b>` : ""
            }`,
          );
        }
        this.refreshPermissions();
        break;
      }
      case "session.renamed": {
        if (this.session) this.session.title = data.title;
        break;
      }
      default:
        if (type.includes("permission")) this.refreshPermissions();
        break;
    }
  }

  /* --------------------------------------------------------- permissões */

  pollPermissions() {
    clearInterval(this.permissionTimer);
    this.permissionTimer = setInterval(() => this.refreshPermissions(), 2000);
  }

  async refreshPermissions() {
    if (!this.session) return;
    try {
      const { permissions } = await bridge.permissions();
      this.renderPermissions(permissions || []);
    } catch {
      /* ignore */
    }
  }

  renderPermissions(permissions) {
    clear(this.permissionsNode);
    if (!permissions.length) {
      this.permissionsNode.hidden = true;
      return;
    }

    this.permissionsNode.hidden = false;
    for (const permission of permissions) {
      const request = permission.request || permission;
      const title =
        request.title ||
        request.description ||
        `${request.type || "permissão"}: ${request.pattern || request.path || ""}`;

      const card = el("div", { class: "permission-card" }, [
        el("span", { class: "permission-text", text: `⚠ ${title}` }),
        el("div", { class: "permission-actions" }, [
          el("button", {
            class: "btn btn-primary",
            text: "Permitir",
            onclick: () => this.reply(permission.id || request.id, "once"),
          }),
          el("button", {
            class: "btn",
            text: "Sempre",
            onclick: () => this.reply(permission.id || request.id, "always"),
          }),
          el("button", {
            class: "btn btn-ghost",
            text: "Negar",
            onclick: () => this.reply(permission.id || request.id, "reject"),
          }),
        ]),
      ]);
      this.permissionsNode.append(card);
    }
  }

  async reply(requestID, decision) {
    try {
      await bridge.replyPermission(requestID, decision);
      this.log("system", decision === "reject" ? "Permissão negada." : "Permissão concedida.");
      this.refreshPermissions();
    } catch (err) {
      this.log("error", err.message);
    }
  }
}
