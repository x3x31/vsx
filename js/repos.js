import { workspace } from "./api.js";
import { clear, el, relativeTime } from "./dom.js";
import { stopOffline } from "./net.js";

export class RepoPanel {
  constructor({ listNode, searchNode, reloadNode, onSelect }) {
    this.listNode = listNode;
    this.searchNode = searchNode;
    this.reloadNode = reloadNode;
    this.onSelect = onSelect;
    this.repos = [];
    this.active = null;
    this.filter = "";

    searchNode.addEventListener("input", () => {
      this.filter = searchNode.value.trim().toLowerCase();
      this.render();
    });

    // O filtro sempre começa vazio. O navegador (preenchimento automático ou a
    // restauração da página) escrevia nele ao abrir e a lista aparecia vazia.
    // Ele não digita tecla: se o aluno já começou a digitar, nada é apagado.
    let typed = false;
    searchNode.addEventListener("keydown", () => (typed = true));
    const reset = () => {
      if (typed || !searchNode.value) return;
      searchNode.value = "";
      this.filter = "";
      // antes de a lista carregar, o aviso que está ali ("Conecte ao GitHub") fica
      if (this.repos.length) this.render();
    };
    reset();
    window.addEventListener("pageshow", () => {
      typed = false;
      reset();
    });
    for (const delay of [300, 1000, 2500]) setTimeout(reset, delay);

    reloadNode.addEventListener("click", () => stopOffline() || this.load());
  }

  async load() {
    this.listNode.style.opacity = "0.5";
    try {
      const repos = await workspace.listRepos();
      this.repos = repos;
      this.render();
    } catch (err) {
      this.listNode.replaceChildren(
        el("div", { class: "empty-state", text: err.message || "Não foi possível carregar os repositórios" }),
      );
    } finally {
      this.listNode.style.opacity = "1";
    }
  }

  /** Saiu da conta: a lista e o filtro esvaziam. */
  clear() {
    this.repos = [];
    this.searchNode.value = "";
    this.filter = "";
    this.render();
  }

  setActive(fullName) {
    this.active = fullName;
    this.render();
  }

  render() {
    clear(this.listNode);

    const filtered = this.repos.filter((repo) => {
      if (!this.filter) return true;
      return (
        repo.fullName.toLowerCase().includes(this.filter) ||
        (repo.description || "").toLowerCase().includes(this.filter)
      );
    });

    if (!filtered.length) {
      this.listNode.append(
        el("div", {
          class: "empty-state",
          text: this.repos.length ? "Nenhum repositório encontrado" : "Nenhum repositório disponível",
        }),
      );
      return;
    }

    for (const repo of filtered) {
      const item = el(
        "div",
        {
          class: `repo-item${repo.fullName === this.active ? " active" : ""}`,
          title: repo.description || repo.fullName,
          dataset: { repo: repo.fullName },
          onclick: () => this.onSelect(repo),
        },
        [
          el("span", { class: "repo-icon", text: repo.private ? "🔒" : "📦" }),
          el("span", { class: "repo-meta" }, [
            el("span", { class: "repo-full" }, [
              el("span", { class: "owner", text: `${repo.owner}/` }),
              repo.name,
            ]),
            el("span", {
              class: "repo-sub",
              text: [
                repo.description || "sem descrição",
                repo.permissions.push ? "pode escrever" : "somente leitura",
                relativeTime(repo.updatedAt),
              ]
                .filter(Boolean)
                .join(" · "),
            }),
          ]),
          repo.permissions.push ? null : el("span", { class: "repo-lock", text: "🔒" }),
        ],
      );
      this.listNode.append(item);
    }
  }
}
