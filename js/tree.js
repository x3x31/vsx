import { clear, el, repoMark } from "./dom.js";
import { fileIcon } from "./icons.js";

/** Ícone do tipo do arquivo, o mesmo do tema Seti usado pelo VS Code. */
function fileIconNode(name) {
  const [char, color, extra] = fileIcon(name);
  const icon = el("span", { class: `tree-icon seti-icon${extra ? ` ${extra}` : ""}`, "aria-hidden": "true", text: char });
  icon.style.color = color;
  return icon;
}

/** Pasta fechada/aberta (codicon), como na árvore do VS Code. */
function folderIconNode(open) {
  return el("span", {
    class: `tree-icon codicon ${open ? "codicon-folder-opened" : "codicon-folder"}`,
    "aria-hidden": "true",
  });
}

/** Chevron de pasta recolhida/aberta (codicon), como no VS Code. */
function caretNode(isDir, open) {
  if (!isDir) return el("span", { class: "tree-caret", "aria-hidden": "true" });
  return el("span", {
    class: `tree-caret codicon ${open ? "codicon-chevron-down" : "codicon-chevron-right"}`,
    "aria-hidden": "true",
  });
}

function buildTree(files, folders) {
  const root = { name: "", path: "", dir: true, children: new Map() };

  for (const file of files) {
    const parts = file.path.split("/").filter(Boolean);
    let node = root;
    parts.forEach((name, index) => {
      const isFile = index === parts.length - 1;
      const childPath = parts.slice(0, index + 1).join("/");
      if (!node.children.has(name)) {
        node.children.set(name, {
          name,
          path: childPath,
          dir: !isFile,
          tracked: file.tracked,
          children: new Map(),
        });
      }
      node = node.children.get(name);
    });
  }
  for (const folder of folders) {
    let node = root;
    const parts = folder.split("/");
    parts.forEach((name, index) => {
      if (!node.children.has(name)) {
        node.children.set(name, { name, path: parts.slice(0, index + 1).join("/"), dir: true, children: new Map() });
      }
      node = node.children.get(name);
    });
  }
  return root;
}

export class FileTree {
  constructor({ container, emptyNode, onOpen, onNewFile }) {
    this.container = container;
    this.emptyNode = emptyNode;
    this.onOpen = onOpen;
    this.onNewFile = onNewFile;
    /** O nome do projeto aberto, na primeira linha; `null` sem projeto. */
    this.root = null;
    /** O ícone da raiz: { local } ou { private } (dom.js repoMark). */
    this.rootMark = {};
    /** O que o ＋ da raiz faz, quando não é criar um arquivo nela. */
    this.rootAdd = "";
    this.files = [];
    this.folders = [];
    this.selected = null;
    /** O último item tocado ou aberto: a pasta do primeiro nível que o contém fica amarela. */
    this.focus = null;
    this.dirty = new Set();
    // Pastas começam recolhidas: só aparece expandida a que estiver aqui.
    this.expanded = new Set();
  }

  /** `folders` só vem do projeto Local: as pastas criadas, que podem estar vazias. */
  setFiles(files, folders = []) {
    this.files = files || [];
    this.folders = folders;
    // Descarta pastas que deixaram de existir, mantendo o que estava aberto.
    const dirs = new Set();
    const parents = this.files.map((file) => file.path.split("/").filter(Boolean).slice(0, -1));
    for (const parts of [...parents, ...folders.map((path) => path.split("/"))]) {
      let current = "";
      for (const part of parts) {
        current = current ? `${current}/${part}` : part;
        dirs.add(current);
      }
    }
    for (const path of this.expanded) {
      if (!dirs.has(path)) this.expanded.delete(path);
    }
    this.render();
  }

  setSelected(path) {
    this.selected = path;
    if (path) this.focus = path;
    if (path) this.reveal(path);
    this.render();
  }

  setDirty(paths) {
    this.dirty = new Set(paths || []);
    this.render();
  }

  /** Mostra a pasta aberta, com as que estão em volta dela. */
  openFolder(path) {
    this.focus = `${path}/`;
    this.reveal(`${path}/`);
    this.render();
  }

  reveal(path) {
    const parts = path.split("/");
    parts.pop();
    let current = "";
    for (const part of parts) {
      current = current ? `${current}/${part}` : part;
      this.expanded.add(current);
    }
  }

  /** A pasta do primeiro nível onde está o item em foco (ou ele mesmo, se for uma delas). */
  currentTop() {
    const focus = this.focus || "";
    return focus.includes("/") ? focus.split("/")[0] : null;
  }

  render() {
    clear(this.container);
    this.top = this.currentTop();

    if (this.root) this.container.append(this.rootNode());

    if (!this.files.length && !this.folders.length) {
      this.container.append(this.emptyNode);
      return;
    }

    const root = buildTree(this.files, this.folders);
    this.renderNode(root, this.root ? 1 : 0, this.container);
  }

  /** Todas as pastas: as dos arquivos e as criadas vazias. */
  allFolders() {
    const found = new Set(this.folders);
    for (const path of [...this.files.map((file) => file.path), ...this.folders]) {
      const parts = path.split("/");
      for (let i = 1; i < parts.length; i++) found.add(parts.slice(0, i).join("/"));
    }
    return [...found];
  }

  /** O ＋ de uma pasta (ou da raiz, `""`): cria um arquivo nela. */
  addButton(folder, name, label = `Criar arquivo em ${name}`) {
    const add = el("button", { class: "icon-btn tree-add", title: label, "aria-label": label, text: "＋" });
    add.addEventListener("click", (event) => {
      event.stopPropagation();
      this.onNewFile(folder);
    });
    return add;
  }

  rootNode() {
    return el("div", { class: "tree-row tree-root", title: this.root, role: "treeitem" }, [
      repoMark(this.rootMark),
      el("span", { class: "tree-root-name", text: this.root }),
      this.addButton("", this.root, this.rootAdd || undefined),
    ]);
  }

  renderNode(node, depth, parent) {
    const entries = [...node.children.values()].sort((a, b) => {
      if (a.dir !== b.dir) return a.dir ? -1 : 1;
      return a.name.localeCompare(b.name, "pt-BR", { numeric: true });
    });

    for (const entry of entries) {
      const isOpen = entry.dir && this.expanded.has(entry.path);
      const isSelected = this.selected === entry.path;

      const row = el(
        "div",
        {
          class: [
            "tree-row",
            entry.dir ? "tree-folder" : "tree-file",
            isSelected ? "selected" : "",
            entry.dir && entry.path === this.top ? "current" : "",
            entry.path.includes("/") ? "nested" : "",
            this.dirty.has(entry.path) ? "dirty" : "",
          ]
            .filter(Boolean)
            .join(" "),
          style: `padding-left:${6 + depth * 12}px`,
          title: entry.path,
          role: "treeitem",
          dataset: { path: entry.path, kind: entry.dir ? "folder" : "file" },
          "aria-expanded": entry.dir ? String(isOpen) : undefined,
        },
        [
          caretNode(entry.dir, isOpen),
          entry.dir ? folderIconNode(isOpen) : fileIconNode(entry.name),
          el("span", { class: "tree-name", text: entry.name }),
        ],
      );

      if (entry.dir) row.append(this.addButton(entry.path, entry.path));

      const children = el("div", {
        class: `tree-children${entry.dir && !isOpen ? " collapsed" : ""}`,
        role: "group",
      });

      row.addEventListener("click", (event) => {
        event.stopPropagation();
        if (entry.dir) {
          this.focus = `${entry.path}/`;
          if (this.expanded.has(entry.path)) this.expanded.delete(entry.path);
          else this.expanded.add(entry.path);
          this.render();
        } else {
          this.onOpen(entry.path, event);
        }
      });

      parent.append(row);
      if (entry.dir) {
        this.renderNode(entry, depth + 1, children);
        parent.append(children);
      }
    }
  }
}
