/**
 * Repositórios: criar um novo, escolher quem pode ver (público ou privado) e
 * publicar o site no GitHub Pages, com o link para abrir, copiar e
 * compartilhar. Tudo pela API do GitHub, com o token do próprio aluno.
 */
import { github } from "./api.js";
import { ask } from "./dialog.js";
import { el, toast } from "./dom.js";

const $ = (id) => document.getElementById(id);

/** Só o que o GitHub aceita num nome de repositório; espaço vira hífen. */
export function repoSlug(text) {
  return text
    .trim()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^A-Za-z0-9._-]/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 100);
}

function friendly(err) {
  const message = err?.original || err?.message || "O GitHub recusou o pedido.";
  if (/name already exists/i.test(message)) return "Você já tem um repositório com esse nome.";
  if (/current plan|does not support GitHub Pages|upgrade|Pages.*private/i.test(message)) {
    return "No plano gratuito do GitHub, só repositórios públicos podem ter site no GitHub Pages. Torne o repositório público para publicar.";
  }
  if (err?.status === 403) return "Sua conta não tem permissão para isso neste repositório.";
  return message;
}

/**
 * `getRepo()` devolve o repositório aberto, `findRepo(fullName)` o item da lista
 * (com `private`, `permissions` e `hasPages`), `hasIndex()` diz se há um
 * index.html na raiz, `busy(task, button)` mostra o carregamento,
 * `onCreated(repo)` abre o repositório novo e `onChanged(repo)` atualiza a lista.
 */
export function setupRepoAdmin({ getRepo, findRepo, hasIndex, busy, onCreated, onChanged, getLogin = () => null }) {
  let pollTimer = null;
  let current = null;

  /* ---------------------------------------------------------- novo repositório */

  const visibilityHint = (isPrivate) =>
    isPrivate
      ? "Privado: só você e quem você convidar veem o código. No plano gratuito não dá para publicar o site."
      : "Público: qualquer pessoa vê o código e você pode publicar o site no GitHub Pages.";

  const showNewError = (message) => {
    $("new-repo-error").textContent = message || "";
    $("new-repo-error").hidden = !message;
  };

  function openNew() {
    $("new-repo-form").reset();
    showNewError("");
    $("new-repo-hint").textContent = "Use letras, números, hífen ou ponto. Espaços viram hífen.";
    $("new-repo-visibility-hint").textContent = visibilityHint(false);
    $("modal-new-repo").hidden = false;
    $("new-repo-name").focus();
  }

  $("new-repo-name").addEventListener("input", () => {
    const typed = $("new-repo-name").value;
    const slug = repoSlug(typed);
    $("new-repo-hint").textContent =
      typed && slug !== typed.trim()
        ? `Vai se chamar: ${slug || "(nome inválido)"}`
        : "Use letras, números, hífen ou ponto. Espaços viram hífen.";
  });

  for (const input of document.querySelectorAll('input[name="new-repo-visibility"]')) {
    input.addEventListener("change", () => {
      $("new-repo-visibility-hint").textContent = visibilityHint(input.value === "private" && input.checked);
    });
  }

  $("new-repo-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = repoSlug($("new-repo-name").value);
    if (!name) return showNewError("Escreva um nome para o repositório.");
    showNewError("");
    const isPrivate = document.querySelector('input[name="new-repo-visibility"]:checked')?.value === "private";
    try {
      const repo = await busy(
        github.createRepo({ name, description: $("new-repo-description").value.trim(), isPrivate }),
        $("btn-new-repo-create"),
      );
      $("modal-new-repo").hidden = true;
      toast(`Repositório ${repo.fullName} criado`, "success");
      await onCreated(repo);
    } catch (err) {
      showNewError(friendly(err));
    }
  });

  $("btn-new-repo-cancel").addEventListener("click", () => ($("modal-new-repo").hidden = true));

  /* ------------------------------------------------- site e visibilidade */

  const showError = (message) => {
    $("repo-error").textContent = message || "";
    $("repo-error").hidden = !message;
  };

  const stopPolling = () => {
    clearTimeout(pollTimer);
    pollTimer = null;
  };

  function setStatus(text, working = false) {
    $("pages-status").hidden = !text;
    $("pages-status").classList.toggle("idle", !working);
    $("pages-status-text").textContent = text || "";
  }

  function renderVisibility() {
    const admin = current.permissions?.admin;
    for (const input of document.querySelectorAll('input[name="repo-visibility"]')) {
      input.checked = (input.value === "private") === current.private;
      input.disabled = !admin;
    }
    $("repo-visibility-hint").textContent = admin
      ? current.private
        ? "Privado: só você e quem você convidar veem o código."
        : "Público: qualquer pessoa vê o código."
      : `Hoje ele é ${current.private ? "privado" : "público"}. Este repositório é de ${ownerOf()}: ` +
        "a sua conta é colaboradora (pode editar e enviar commits), mas o GitHub só deixa o dono " +
        "ou um administrador mudar quem pode ver.";
  }

  /** O dono do repositório aberto (a conta ou organização antes da barra). */
  const ownerOf = () => current.owner || current.fullName.split("/")[0];

  function renderSite(site) {
    const admin = current.permissions?.admin;
    const branch = getRepo()?.branch || current.defaultBranch;
    $("pages-link").hidden = !site;
    if (site) {
      $("pages-url").textContent = site.url;
      $("pages-url").href = site.url;
      $("btn-pages-open").href = site.url;
    }
    const publishedHere = site && site.branch === branch;
    $("btn-pages-publish").hidden = !admin || publishedHere;
    $("btn-pages-publish").textContent = site ? `Publicar o branch ${branch}` : "Publicar no GitHub Pages";
    $("btn-pages-unpublish").hidden = !admin || !site;
    $("btn-pages-share").hidden = !site || !navigator.share;
    // sem administrar o repositório: o passo a passo explica como fazer pelo GitHub
    $("btn-pages-guide").hidden = admin;

    let hint;
    if (!admin) {
      hint = site
        ? `O site está no ar (link abaixo). Só ${ownerOf()} ou um administrador pode tirá-lo do ar ou trocar o branch.`
        : `Só ${ownerOf()} ou um administrador pode publicar o site. Mostre a ${ownerOf()} o passo ` +
          "a passo abaixo: ele ensina a tornar o repositório público e a publicar o site no GitHub Pages.";
    }
    else if (site) hint = `O site mostra o branch ${site.branch}. Cada Commit & Push atualiza o site sozinho.`;
    else {
      hint = `Publica o branch ${branch} (pasta raiz) num endereço público.`;
      if (!hasIndex()) hint += " Crie um index.html na raiz: é a página que abre primeiro.";
      if (current.private) hint += " No plano gratuito, o repositório precisa ser público.";
    }
    $("pages-hint").textContent = hint;
    current.hasPages = Boolean(site);
    $("btn-repo-settings").classList.toggle("published", Boolean(site));
  }

  /** Acompanha a publicação até o site ficar no ar (ou dar erro). */
  function watchBuild(fullName, started = Date.now()) {
    stopPolling();
    pollTimer = setTimeout(async () => {
      if (current?.fullName !== fullName || $("modal-repo").hidden) return;
      try {
        const build = await github.latestPagesBuild(fullName);
        if (build?.status === "built") {
          setStatus("No ar. Se ainda aparecer a página antiga, recarregue em alguns segundos.");
          return;
        }
        if (build?.status === "errored") {
          setStatus("");
          showError(`A publicação falhou: ${build.error || "confira os arquivos do repositório."}`);
          return;
        }
      } catch {
        /* tenta de novo */
      }
      if (Date.now() - started > 5 * 60 * 1000) {
        setStatus("Ainda publicando. Pode fechar: o site entra no ar sozinho.");
        return;
      }
      watchBuild(fullName, started);
    }, 4000);
  }

  async function loadSite(watch = false) {
    setStatus("Verificando o site…", true);
    try {
      const site = await busy(github.getPages(current.fullName));
      renderSite(site);
      if (site && (watch || site.status !== "built")) {
        setStatus("Publicando… o site entra no ar em cerca de um minuto.", true);
        watchBuild(current.fullName);
      } else {
        setStatus(site ? "No ar." : "");
      }
    } catch (err) {
      setStatus("");
      showError(friendly(err));
    }
  }

  async function open() {
    const repo = getRepo();
    if (!repo) {
      toast("Abra um repositório primeiro", "error");
      return;
    }
    stopPolling();
    showError("");
    current = { ...repo, ...(findRepo(repo.fullName) || {}) };
    $("repo-modal-title").textContent = current.fullName;
    $("btn-repo-github").href = current.htmlUrl || `https://github.com/${current.fullName}`;
    renderVisibility();
    renderSite(null);
    $("btn-pages-publish").hidden = true;
    $("modal-repo").hidden = false;
    await loadSite();
  }

  for (const input of document.querySelectorAll('input[name="repo-visibility"]')) {
    input.addEventListener("change", async () => {
      if (!input.checked || !current) return;
      const isPrivate = input.value === "private";
      const ok = await ask(
        isPrivate
          ? {
              title: "Tornar privado",
              text:
                "Só você e quem você convidar vão ver o código. " +
                "No plano gratuito, o site no GitHub Pages sai do ar.",
              confirmLabel: "Tornar privado",
            }
          : {
              title: "Tornar público",
              text: "Qualquer pessoa poderá ver o código deste repositório.",
              confirmLabel: "Tornar público",
            },
      );
      if (!ok) return renderVisibility();
      showError("");
      try {
        const updated = await busy(github.setVisibility(current.fullName, isPrivate));
        current = { ...current, private: updated.private };
        onChanged?.(current);
        toast(updated.private ? "Agora o repositório é privado" : "Agora o repositório é público", "success");
      } catch (err) {
        showError(friendly(err));
      }
      renderVisibility();
      await loadSite();
    });
  }

  $("btn-pages-publish").addEventListener("click", async () => {
    showError("");
    const branch = getRepo()?.branch || current.defaultBranch;
    try {
      const site = await busy(github.enablePages(current.fullName, branch), $("btn-pages-publish"));
      renderSite(site);
      onChanged?.(current);
      setStatus("Publicando… o site entra no ar em cerca de um minuto.", true);
      watchBuild(current.fullName);
    } catch (err) {
      showError(friendly(err));
    }
  });

  $("btn-pages-unpublish").addEventListener("click", async () => {
    const ok = await ask({
      title: "Tirar o site do ar",
      text: "O link deixa de funcionar. O código continua no repositório.",
      confirmLabel: "Tirar do ar",
      danger: true,
    });
    if (!ok) return;
    showError("");
    stopPolling();
    try {
      await busy(github.disablePages(current.fullName), $("btn-pages-unpublish"));
      renderSite(null);
      onChanged?.(current);
      setStatus("");
      toast("Site tirado do ar");
    } catch (err) {
      showError(friendly(err));
    }
  });

  $("btn-pages-copy").addEventListener("click", async () => {
    const url = $("pages-url").href;
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copiado", "success");
    } catch {
      await ask({
        title: "Copie o link",
        text: "O navegador não deixou copiar sozinho. Selecione o link abaixo e copie.",
        input: { value: url, readonly: true },
        confirmLabel: "Fechar",
        cancelLabel: null,
      });
    }
  });

  $("btn-pages-share").addEventListener("click", () => {
    navigator
      .share({ title: current.name || current.fullName, url: $("pages-url").href })
      .catch(() => {});
  });

  /* ------------------------------------------------- renomear e remover */

  /** Renomeia no GitHub. Devolve o repositório com o nome novo, ou null. */
  async function rename(repo) {
    const typed = await ask({
      title: "Renomear repositório",
      text:
        `O nome muda no GitHub.${repo.hasPages ? " O endereço do site também muda, e o link antigo para de funcionar." : ""}` +
        " Espaços viram hífen.",
      input: { label: "Nome novo", value: repo.name },
      confirmLabel: "Renomear",
    });
    if (typed === null) return null;
    const name = repoSlug(typed);
    if (!name) toast("Escreva um nome com letras ou números", "error");
    if (!name || name === repo.name) return null;
    try {
      return await busy(github.renameRepo(repo.fullName, name));
    } catch (err) {
      toast(friendly(err), "error");
      return null;
    }
  }

  /**
   * Apaga no GitHub, depois de o aluno escrever o nome do repositório. Apagar é
   * uma permissão à parte, que o vsx só pede a quem usa isto: `authorize()`.
   */
  async function remove(repo, authorize) {
    if (github.scopes !== null && !/\bdelete_repo\b/.test(github.scopes)) {
      await authorize(repo);
      return false;
    }
    const ok = await ask({
      title: "Apagar repositório",
      text:
        `${repo.fullName} será apagado do GitHub com todos os arquivos, o histórico e o site, se houver. ` +
        `Não dá para desfazer. Para confirmar, escreva ${repo.name}`,
      input: { label: "Nome do repositório", placeholder: repo.name, mustBe: repo.name },
      confirmLabel: "Apagar para sempre",
      danger: true,
    });
    if (!ok) return false;
    try {
      await busy(github.deleteRepo(repo.fullName));
      return true;
    } catch (err) {
      toast(friendly(err), "error");
      return false;
    }
  }

/* ------------------------------------------- passo a passo (sem administrar) */

  const link = (href, text) => el("a", { class: "guide-link", href, target: "_blank", rel: "noopener", text });
  const code = (text) => el("code", { text });
  const b = (text) => el("b", { text });

  /**
   * O GitHub só deixa o dono (ou um administrador) publicar o site e mudar quem
   * pode ver. O passo a passo ensina o dono a tornar o repositório público e a
   * hospedar o site no GitHub Pages, com um link para cada página do GitHub.
   */
  function openGuide() {
    const owner = ownerOf();
    const name = current.name || current.fullName.split("/")[1];
    const branch = getRepo()?.branch || current.defaultBranch || "main";
    const repoUrl = `https://github.com/${owner}/${name}`;
    const siteUrl = `https://${owner.toLowerCase()}.github.io/${name}/`;

    $("guide-title").textContent = `Para ${owner}: tornar público e publicar o site`;
    $("guide-intro").textContent =
      `Este passo a passo é para quem é dono de ${owner}/${name} (ou administra o repositório). ` +
      "Ele mostra como deixar o repositório público e como hospedar o site no GitHub Pages. " +
      "Cada passo tem um link para a página certa do GitHub.";

    const publicSteps = current.private
      ? [
          el("li", {}, [
            "Entre no GitHub com a conta ",
            code(owner),
            ".",
            el("br"),
            link("https://github.com/login", "Entrar no GitHub"),
          ]),
          el("li", {}, [
            "Abra ",
            b("Settings"),
            " do repositório (a aba com a engrenagem).",
            el("br"),
            link(`${repoUrl}/settings`, "Abrir Settings do repositório"),
          ]),
          el("li", {}, [
            "Desça até o fim, em ",
            b("Danger Zone"),
            ", e clique em ",
            b("Change visibility"),
            " → ",
            b("Change to public"),
            ".",
          ]),
          el("li", {}, [
            "Confirme digitando ",
            code(`${owner}/${name}`),
            " quando o GitHub pedir. Pronto: qualquer pessoa passa a ver o código.",
          ]),
        ]
      : [
          el("li", {}, [
            "Ele já é público: pode ir direto para a parte 2. Para conferir, veja o selo ",
            b("Public"),
            " ao lado do nome do repositório.",
            el("br"),
            link(repoUrl, "Abrir o repositório"),
          ]),
        ];

    const pagesSteps = [
      el("li", {}, [
        "Confira se há um ",
        code("index.html"),
        " na raiz do branch ",
        code(branch),
        ": é a página que abre primeiro.",
        hasIndex() ? "" : " Hoje ele não existe: crie antes de publicar.",
        el("br"),
        link(`${repoUrl}/tree/${encodeURIComponent(branch)}`, "Abrir os arquivos do branch"),
      ]),
      el("li", {}, [
        "Abra ",
        b("Settings → Pages"),
        ".",
        el("br"),
        link(`${repoUrl}/settings/pages`, "Abrir Settings → Pages"),
      ]),
      el("li", {}, [
        "Em ",
        b("Build and deployment"),
        ", no campo ",
        b("Source"),
        ", escolha ",
        b("Deploy from a branch"),
        ". Em ",
        b("Branch"),
        ", escolha ",
        code(branch),
        " e a pasta ",
        code("/ (root)"),
        " e clique em ",
        b("Save"),
        ".",
      ]),
      el("li", {}, [
        "Espere cerca de um minuto. O endereço aparece no topo da página Pages:",
        el("br"),
        code(siteUrl),
        el("br"),
        link(siteUrl, "Abrir o site"),
      ]),
      el("li", {}, [
        "Cada novo commit no branch ",
        code(branch),
        " atualiza o site sozinho. O andamento de cada publicação aparece em ",
        b("Actions"),
        ".",
        el("br"),
        link(`${repoUrl}/actions`, "Abrir Actions"),
      ]),
    ];

    $("guide-body").replaceChildren(
      el("section", { class: "guide-path" }, [
        el("h3", { text: "1. Tornar o repositório público" }),
        el("ol", {}, publicSteps),
      ]),
      el("section", { class: "guide-path recommended" }, [
        el("h3", { text: "2. Hospedar o site no GitHub Pages" }),
        el("ol", {}, pagesSteps),
        el("p", {
          class: "guide-note",
          text: "No plano gratuito do GitHub, o site só funciona com o repositório público.",
        }),
      ]),
    );
    $("btn-guide-account").textContent = `Abrir a conta de ${owner} no GitHub`;
    $("btn-guide-account").href = `https://github.com/${owner}`;
    $("modal-repo").hidden = true;
    $("modal-guide").hidden = false;
    $("modal-guide").querySelector(".modal").scrollTop = 0;
  }

  $("btn-pages-guide").addEventListener("click", openGuide);
  $("btn-guide-back").addEventListener("click", () => {
    $("modal-guide").hidden = true;
    $("modal-repo").hidden = false;
  });

  $("btn-repo-close").addEventListener("click", () => {
    stopPolling();
    $("modal-repo").hidden = true;
  });

  return { openNew, open, rename, remove, stopPolling };
}
