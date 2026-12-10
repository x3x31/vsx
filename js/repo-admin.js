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
  const message = err?.message || "O GitHub recusou o pedido.";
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
        : `Só ${ownerOf()} ou um administrador pode publicar o site. O passo a passo abaixo mostra ` +
          "como publicar pela sua conta do GitHub, com um link para cada página.";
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

/* ------------------------------------------- passo a passo (sem administrar) */

  const link = (href, text) => el("a", { class: "guide-link", href, target: "_blank", rel: "noopener", text });
  const code = (text) => el("code", { text });
  const b = (text) => el("b", { text });

  /**
   * O GitHub só deixa o dono (ou um administrador) publicar o site e mudar quem
   * pode ver. Aqui o vsx explica como fazer pela conta do aluno, com um link
   * para a página certa do GitHub em cada passo.
   */
  function openGuide() {
    const owner = ownerOf();
    const name = current.name || current.fullName.split("/")[1];
    const me = getLogin() || "sua-conta";
    const branch = getRepo()?.branch || current.defaultBranch || "main";
    const original = `https://github.com/${owner}/${name}`;
    const copy = `https://github.com/${me}/${name}`;

    $("guide-intro").textContent =
      `${owner}/${name} é de ${owner}. Pelas regras do GitHub, só o dono (ou um administrador) ` +
      "pode publicar o site e escolher quem pode ver. Escolha um destes caminhos:";

    const paths = [
      el("section", { class: "guide-path recommended" }, [
        el("h3", {}, ["1. Fazer uma cópia na sua conta e publicar", el("small", { text: "mais rápido" })]),
        el("ol", {}, [
          el("li", {}, [
            "Crie a cópia (fork) do repositório na sua conta: na página que abrir, clique em ",
            b("Create fork"),
            ".",
            el("br"),
            link(`${original}/fork`, "Abrir a página de cópia"),
          ]),
          el("li", {}, [
            "Na cópia, abra ",
            b("Settings → Pages"),
            ". Em ",
            b("Build and deployment"),
            ", escolha ",
            b("Deploy from a branch"),
            ", o branch ",
            code(branch),
            " e a pasta ",
            code("/ (root)"),
            " e clique em ",
            b("Save"),
            ".",
            el("br"),
            link(`${copy}/settings/pages`, "Abrir Settings → Pages da cópia"),
          ]),
          el("li", {}, [
            "Espere cerca de um minuto: o site fica em ",
            code(`https://${me.toLowerCase()}.github.io/${name}/`),
            ".",
            el("br"),
            link(`https://${me.toLowerCase()}.github.io/${name}/`, "Abrir o site"),
          ]),
          el("li", {}, [
            "Quem pode ver: em ",
            b("Settings → General"),
            ", lá embaixo em ",
            b("Danger Zone"),
            ", fica ",
            b("Change visibility"),
            ". A cópia de um repositório público não pode ser privada, e no plano gratuito só repositório público tem site.",
            el("br"),
            link(`${copy}/settings`, "Abrir Settings da cópia"),
          ]),
          el("li", {}, [
            "Volte ao vsx e abra a cópia ",
            code(`${me}/${name}`),
            " na lista de repositórios: nela o botão ",
            b("Publicar"),
            " funciona.",
          ]),
        ]),
      ]),
      el("section", { class: "guide-path" }, [
        el("h3", { text: `2. Pedir a ${owner}` }),
        el("ol", {}, [
          el("li", {}, [
            `${owner} pode publicar o original em `,
            b("Settings → Pages"),
            " (como no passo 2 acima).",
            el("br"),
            link(`${original}/settings/pages`, "Settings → Pages do original"),
          ]),
          el("li", {}, [
            "Ou dar à sua conta o papel ",
            b("Admin"),
            " em ",
            b("Settings → Collaborators"),
            ". Depois disso, o vsx publica e muda quem pode ver sozinho.",
            el("br"),
            link(`${original}/settings/access`, "Settings → Collaborators do original"),
          ]),
        ]),
        el("p", { class: "guide-note", text: `Esses links só abrem para ${owner} (ou quem administra).` }),
      ]),
      el("section", { class: "guide-path" }, [
        el("h3", { text: `3. Se a conta ${owner} também é sua` }),
        el("ol", {}, [
          el("li", {}, [
            "Saia do GitHub neste navegador e entre com a conta ",
            code(owner),
            ".",
            el("br"),
            link("https://github.com/logout", "Sair do GitHub"),
          ]),
          el("li", {}, [
            "No vsx, saia da conta (ícone ao lado do seu nome) e clique em ",
            b("Conectar"),
            ": o vsx volta como ",
            code(owner),
            " e o botão ",
            b("Publicar"),
            " funciona.",
          ]),
        ]),
      ]),
    ];
    $("guide-body").replaceChildren(...paths);
    $("btn-guide-account").href = `https://github.com/${me}?tab=repositories`;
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

  return { openNew, open, stopPolling };
}
