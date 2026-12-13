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
  question: (input) => input?.questions?.[0]?.header || input?.questions?.[0]?.question || "",
};

/** O motivo que o OpenCode manda num evento de falha ou interrupção (se mandar). */
export function errorText(data = {}) {
  const error = data.error ?? data.reason ?? data.message;
  if (!error) return "";
  if (typeof error === "string") return error;
  return error.data?.message || error.message || error.name || "";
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
    formsNode,
    questionModal,
    questionBody,
    permissionsNode,
    endButton,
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
    this.formsNode = formsNode;
    this.questionModal = questionModal || null;
    this.questionBody = questionBody || null;
    /** Perguntas que o aluno deixou para responder depois (não reabrem sozinhas). */
    this.deferredForms = new Set();
    this.questionModal?.addEventListener("keydown", (event) => {
      if (event.key === "Escape") this.deferQuestions();
    });
    this.permissionsNode = permissionsNode;
    this.endButton = endButton;
    this.getSession = getSession;

    /**
     * O histórico acompanha as mensagens novas só enquanto o aluno está no fim
     * dele. Se ele rolou para cima para reler, nada o puxa de volta: aparece um
     * botão flutuante que leva ao fim.
     */
    this.following = true;
    this.logNode.addEventListener("scroll", () => {
      this.following = this.atEnd();
      if (this.following) this.endButton?.classList.remove("has-new");
      this.updateEndButton();
    }, { passive: true });
    this.endButton?.addEventListener("click", () => this.scrollToEnd(true));
    new ResizeObserver(() => {
      if (this.following) this.scrollToEnd();
      else this.updateEndButton();
    }).observe(this.logNode);

    this.session = null;
    this.models = [];
    this.agents = [];
    this.stream = null;
    this.reasoning = null;
    this.busy = false;
    this.permissionTimer = null;
    this.formTimer = null;
    this.lastFormIds = "";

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
      await this.detach(); // a conversa do repositório anterior não vale para o rascunho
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
      this.pollForms();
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
      "Para conversar com o OpenCode, clique em “Codespace: desligado”, no topo, e ligue o Codespace.",
    );
  }

  async detach() {
    clearInterval(this.permissionTimer);
    clearInterval(this.formTimer);
    this.permissionTimer = null;
    this.formTimer = null;
    this.session = null;
    this.stream = null;
    this.toolNodes?.clear();
    this.renderForms([]);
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
            "<kbd>Shift</kbd>+<kbd>Enter</kbd> para uma nova linha. Comandos vão na aba <kbd>Terminal</kbd>.",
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
      // ao abrir a conversa, começa pelo fim
      this.scrollToEnd(true);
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
    this.inputNode.value = "";
    this.inputNode.style.height = "auto";
    if (!this.session) await this.ready;
    if (!this.session) {
      this.inputNode.value = text;
      this.log("system", this.openError || "Abra um repositório antes de conversar com o OpenCode.");
      return;
    }
    this.scrollToEnd(true);
    this.log("user", text);

    try {
      await bridge.prompt(text);
      this.setBusy(true);
    } catch (err) {
      this.log("error", err.message);
      this.setBusy(false);
    }
  }

  async interrupt() {
    // marca que foi o aluno: o aviso de "parou sozinho" não aparece
    this.stopping = true;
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
    // a aba e o prompt mostram que o OpenCode está trabalhando
    this.formNode.classList.toggle("working", busy);
    document.getElementById("tab-chat")?.classList.toggle("working", busy);
    this.inputNode.placeholder = busy
      ? "processando... (Esc para interromper)"
      : "peça ao OpenCode para analisar ou modificar o repositório...";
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

  /** O histórico está rolado até o fim (com uma folga de poucos pixels)? */
  atEnd() {
    const node = this.logNode;
    return node.scrollHeight - node.scrollTop - node.clientHeight < 24;
  }

  /**
   * Leva o histórico ao fim. Sem `force`, só se o aluno já estava no fim: quem
   * rolou para cima continua onde está, e o botão avisa que há mensagem nova.
   */
  scrollToEnd(force = false) {
    if (force || this.following) {
      this.following = true;
      this.logNode.scrollTop = this.logNode.scrollHeight;
      this.endButton?.classList.remove("has-new");
    } else {
      this.endButton?.classList.add("has-new");
    }
    this.updateEndButton();
  }

  /** O botão flutuante aparece quando há histórico abaixo do que está à vista. */
  updateEndButton() {
    const button = this.endButton;
    if (!button) return;
    button.hidden = this.atEnd();
    if (button.hidden) return;
    // fica logo acima do que vem depois do histórico (perguntas, permissões, caixa de texto)
    const view = this.logNode.parentElement.getBoundingClientRect();
    const log = this.logNode.getBoundingClientRect();
    button.style.bottom = `${Math.max(8, view.bottom - log.bottom + 12)}px`;
  }

  /* ------------------------------------------------------------- events */

  handleEvent(event) {
    const data = event.data || {};
    const type = event.type || "";
    const sessionID = data.sessionID;

    if (sessionID && this.session && sessionID !== this.session.id) return;

    // o OpenCode segue trabalhando (por exemplo, tentando de novo depois de uma
    // etapa que falhou): o botão de parar volta a valer
    if (!this.busy && /^session\.(text\.delta|reasoning\.(started|delta)|tool\.(input\.started|called))$/.test(type)) {
      this.setBusy(true);
    }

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
        // e diz o motivo (sem ele, parecia que o botão de parar tinha sido tocado)
        const reason = errorText(data);
        this.log("error", `Uma etapa do OpenCode falhou${reason ? `: ${reason}` : "."}`);
        this.setBusy(false);
        this.stream = null;
        break;
      }
      case "session.execution.interrupted": {
        if (!this.stopping) {
          const reason = errorText(data);
          this.log("system", `O OpenCode parou antes de terminar${reason ? `: ${reason}` : "."} Você não tocou em parar; tente mandar a mensagem de novo.`);
        }
        this.stopping = false;
        this.setBusy(false);
        this.stream = null;
        break;
      }
      case "session.execution.succeeded":
      case "session.execution.failed": {
        if (type.endsWith("failed")) {
          const reason = errorText(data);
          this.log("error", `O OpenCode não conseguiu terminar${reason ? `: ${reason}` : "."}`);
        }
        this.stopping = false;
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
      case "form.created":
      case "form.replied":
      case "form.cancelled": {
        const formSession = data.form?.sessionID || data.sessionID;
        if (formSession && this.session && formSession !== this.session.id) break;
        this.refreshForms();
        break;
      }
      default:
        if (type.includes("permission")) this.refreshPermissions();
        else if (type.includes("form")) this.refreshForms();
        break;
    }
  }

  /* --------------------------------------------------------- perguntas */

  pollForms() {
    clearInterval(this.formTimer);
    this.formTimer = setInterval(() => this.refreshForms(), 2000);
  }

  async refreshForms() {
    if (!this.session) return;
    try {
      const { forms } = await bridge.forms();
      this.renderForms(forms || []);
    } catch {
      /* ignore */
    }
  }

  /**
   * As perguntas abrem numa janela por cima de qualquer aba, com as
   * alternativas grandes. No chat fica só um aviso para reabrir a janela.
   * A janela só é montada de novo quando as perguntas mudam: a consulta a
   * cada 2 s não apaga o que o aluno já escolheu.
   */
  renderForms(forms) {
    const ids = forms.map((form) => form.id).join(",");
    if (ids === this.lastFormIds) return;
    const fresh = forms.some((form) => !this.deferredForms.has(form.id));
    if (ids && fresh) this.log("system", "O OpenCode fez uma pergunta — responda para ele continuar.");
    this.lastFormIds = ids;
    for (const id of [...this.deferredForms]) {
      if (!forms.some((form) => form.id === id)) this.deferredForms.delete(id);
    }

    const target = this.questionBody || this.formsNode;
    clear(target);
    clear(this.formsNode);
    if (!forms.length) {
      this.formsNode.hidden = true;
      if (this.questionModal) this.questionModal.hidden = true;
      return;
    }

    for (const form of forms) this.renderForm(form, target);
    if (!this.questionModal) {
      this.formsNode.hidden = false;
      return;
    }

    // no chat, só o aviso com o botão para abrir a pergunta
    this.formsNode.append(
      el("div", { class: "form-pending" }, [
        el("span", { text: "O OpenCode está esperando a sua resposta." }),
        el("button", {
          class: "btn btn-primary",
          type: "button",
          text: "Ver a pergunta",
          onclick: () => this.showQuestions(),
        }),
      ]),
    );
    this.formsNode.hidden = false;
    if (fresh) this.showQuestions();
  }

  /** Abre a janela da pergunta. */
  showQuestions() {
    if (!this.questionModal) return;
    this.questionModal.hidden = false;
    this.questionBody.scrollTop = 0;
    // o foco vai para a janela (o Tab leva às alternativas e o Esc fecha)
    this.questionModal.querySelector(".question-modal")?.focus({ preventScroll: true });
  }

  /** "Responder depois": fecha a janela; o aviso no chat continua. */
  deferQuestions() {
    for (const id of this.lastFormIds?.split(",") || []) if (id) this.deferredForms.add(id);
    if (this.questionModal) this.questionModal.hidden = true;
  }

  renderForm(form, target = this.formsNode) {
    const fields = (form.fields || []).filter((field) => field && !field.hidden);
    const getters = new Map();

    const card = el("div", { class: "form-card" }, [
      el("div", { class: "form-title", text: form.title || "O OpenCode fez uma pergunta" }),
    ]);

    for (const field of fields) {
      const block = el("div", { class: "form-field" });
      if (field.title) block.append(el("div", { class: "form-question", text: field.title }));
      if (field.description) block.append(el("div", { class: "form-description", text: field.description }));
      block.append(this.formControl(field, getters));
      card.append(block);
    }

    card.append(
      el("div", { class: "form-actions" }, [
        el("button", {
          class: "btn btn-primary",
          text: "Responder",
          type: "button",
          onclick: () => this.submitForm(form, fields, getters),
        }),
        this.questionModal
          ? el("button", {
              class: "btn",
              text: "Responder depois",
              type: "button",
              onclick: () => this.deferQuestions(),
            })
          : null,
        el("button", {
          class: "btn btn-ghost",
          text: "Cancelar pergunta",
          type: "button",
          onclick: () => this.cancelForm(form),
        }),
      ]),
    );

    target.append(card);
  }

  /** Monta o controle de um campo e registra como ler a resposta em `getters`. */
  formControl(field, getters) {
    const key = field.key;
    const type = field.type || "string";
    const hasOptions = Array.isArray(field.options) && field.options.length > 0;

    if (type === "external") {
      getters.set(key, () => undefined);
      return el("a", {
        class: "btn form-external",
        text: field.title || "Abrir",
        href: field.url,
        target: "_blank",
        rel: "noopener noreferrer",
      });
    }

    if (type === "boolean") {
      let value;
      const yes = el("button", { class: "form-option", text: "Sim", type: "button" });
      const no = el("button", { class: "form-option", text: "Não", type: "button" });
      const pick = (next) => {
        value = next;
        yes.classList.toggle("selected", next === true);
        no.classList.toggle("selected", next === false);
      };
      yes.addEventListener("click", () => pick(true));
      no.addEventListener("click", () => pick(false));
      if (field.default === true) pick(true);
      if (field.default === false) pick(false);
      getters.set(key, () => value);
      return el("div", { class: "form-options" }, [yes, no]);
    }

    if (type === "number" || type === "integer") {
      const input = el("input", {
        class: "form-input",
        type: "number",
        step: type === "integer" ? "1" : "any",
        min: field.minimum,
        max: field.maximum,
        value: field.default,
        placeholder: field.placeholder || "",
      });
      getters.set(key, () => {
        const text = input.value.trim();
        if (!text) return undefined;
        const value = Number(text);
        return Number.isFinite(value) ? value : undefined;
      });
      return input;
    }

    if (type === "multiselect") {
      const selected = new Set();
      const row = el("div", { class: "form-options" });
      for (const option of field.options || []) {
        const button = this.optionButton(option);
        button.addEventListener("click", () => {
          if (selected.has(option.value)) selected.delete(option.value);
          else selected.add(option.value);
          button.classList.toggle("selected", selected.has(option.value));
        });
        row.append(button);
      }

      let customInput = null;
      if (field.custom) {
        customInput = el("input", {
          class: "form-input form-custom",
          type: "text",
          placeholder: "Outra resposta (opcional)",
        });
      }

      getters.set(key, () => {
        const answer = [...selected];
        const custom = customInput?.value.trim();
        if (custom) answer.push(custom);
        return answer.length ? answer : undefined;
      });

      const wrapper = el("div", { class: "form-control" }, [row, customInput]);
      return wrapper;
    }

    // string: com opções vira uma escolha única; sem opções, texto livre
    if (hasOptions) {
      let selected;
      let customInput = null;
      const row = el("div", { class: "form-options" });
      for (const option of field.options) {
        const button = this.optionButton(option);
        button.addEventListener("click", () => {
          selected = option.value;
          for (const other of row.children) other.classList.toggle("selected", other === button);
          if (customInput) customInput.value = "";
        });
        row.append(button);
      }

      if (field.custom) {
        customInput = el("input", {
          class: "form-input form-custom",
          type: "text",
          placeholder: "Outra resposta…",
        });
        customInput.addEventListener("input", () => {
          if (!customInput.value.trim()) return;
          selected = undefined;
          for (const other of row.children) other.classList.remove("selected");
        });
      }

      getters.set(key, () => {
        const custom = customInput?.value.trim();
        return custom || selected;
      });

      return el("div", { class: "form-control" }, [row, customInput]);
    }

    const input = el("input", {
      class: "form-input",
      type: field.format === "email" ? "email" : field.format === "uri" ? "url" : "text",
      placeholder: field.placeholder || "",
      value: field.default,
    });
    getters.set(key, () => input.value.trim() || undefined);
    return input;
  }

  /** Alternativa com o texto e, embaixo, a explicação (visível também no celular). */
  optionButton(option) {
    const label = option.label || option.value;
    return el("button", { class: "form-option", type: "button", title: option.description || "" }, [
      el("span", { class: "form-option-label", text: label }),
      option.description && option.description !== label
        ? el("span", { class: "form-option-description", text: option.description })
        : null,
    ]);
  }

  async submitForm(form, fields, getters) {
    const answer = {};
    for (const field of fields) {
      const value = getters.get(field.key)?.();
      const empty = value === undefined || value === "" || (Array.isArray(value) && !value.length);
      if (empty) {
        if (field.required) {
          toast(`Responda: ${field.title || field.key}`, "error");
          return;
        }
        continue;
      }
      answer[field.key] = value;
    }

    try {
      await bridge.replyForm(form.id, answer);
      this.log("system", "Resposta enviada ao OpenCode.");
      this.refreshForms();
    } catch (err) {
      this.log("error", err.message);
    }
  }

  async cancelForm(form) {
    try {
      await bridge.cancelForm(form.id, "Pergunta cancelada pelo usuário");
      this.log("system", "Pergunta cancelada.");
      this.refreshForms();
    } catch (err) {
      this.log("error", err.message);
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
