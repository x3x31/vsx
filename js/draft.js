/**
 * Rascunho: um projeto guardado neste aparelho, para criar, editar e executar
 * HTML, CSS e JavaScript sem conta no GitHub e sem o Codespace.
 */
const KEY = "vsx.draft";

export const DRAFT_NAME = "Meu rascunho";

/** O que o aluno encontra na primeira vez: uma página pequena que já funciona. */
const STARTER = {
  "index.html": `<!DOCTYPE html>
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
  "style.css": `body {
  font-family: sans-serif;
  text-align: center;
  padding: 24px;
}

h1 {
  color: royalblue;
}
`,
  "script.js": `const botao = document.getElementById("botao");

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

export function saveDraft(files, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify({ files: Object.fromEntries(files) }));
  } catch {
    throw new Error("Não há espaço neste aparelho para guardar o rascunho.");
  }
}
