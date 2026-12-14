/**
 * Local (o rascunho): um projeto guardado neste aparelho, para criar, editar e executar
 * HTML, CSS e JavaScript sem conta no GitHub e sem o Codespace.
 *
 * Na raiz só há pastas, uma por projeto (Projeto1, Projeto2…); os arquivos
 * ficam dentro delas.
 */
const KEY = "vsx.draft";

export const DRAFT_NAME = "Local";

/** O que o aluno encontra na primeira vez: uma página pequena que já funciona. */
const STARTER = {
  "Projeto1/index.html": `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Minha página</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <h1>Olá, mundo!</h1>
  <p>Mude este texto e toque em Executar.</p>
  <button id="botao">Toque aqui</button>
  <script src="script.js"></script>
</body>
</html>
`,
  "Projeto1/style.css": `body {
  font-family: sans-serif;
  text-align: center;
  padding: 24px;
}

h1 {
  color: royalblue;
}
`,
  "Projeto1/script.js": `const botao = document.getElementById("botao");

botao.addEventListener("click", () => {
  botao.textContent = "Funcionou!";
});
`,
};

/** Os arquivos do rascunho: Map de caminho para texto. */
export function loadDraft(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY));
    if (saved?.files && typeof saved.files === "object") return new Map(Object.entries(saved.files));
  } catch {
    /* nada guardado, ou ilegível: começa do exemplo */
  }
  return new Map(Object.entries(STARTER));
}

/** As pastas criadas pelo aluno: uma pasta vazia não aparece em nenhum caminho de arquivo. */
export function loadDraftFolders(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(KEY));
    if (Array.isArray(saved?.folders)) return new Set(saved.folders.filter((path) => typeof path === "string"));
  } catch {
    /* nada guardado, ou ilegível */
  }
  return new Set();
}

/** O nome sugerido para o próximo projeto: um a mais que o maior ProjetoN que existe. */
export function nextProject(paths) {
  const numbers = [...paths].map((path) => Number(/^projeto(\d+)$/i.exec(path.split("/")[0])?.[1] || 0));
  return `Projeto${Math.max(0, ...numbers) + 1}`;
}

/**
 * Até a 2.17 havia arquivos soltos na raiz. Tudo o que existe vai junto para um
 * projeto novo: assim as páginas continuam achando as imagens e o CSS delas.
 */
export function intoProject(files, folders) {
  if (![...files.keys()].some((path) => !path.includes("/"))) return null;
  const name = nextProject([...files.keys(), ...folders]);
  return {
    files: new Map([...files].map(([path, content]) => [`${name}/${path}`, content])),
    folders: new Set([...folders].map((path) => `${name}/${path}`)),
  };
}

export function saveDraft(files, folders = new Set(), storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify({ files: Object.fromEntries(files), folders: [...folders] }));
  } catch {
    throw new Error("Não há espaço neste aparelho para guardar os arquivos.");
  }
}
