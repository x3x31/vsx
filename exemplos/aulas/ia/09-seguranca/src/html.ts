// troca os caracteres especiais do
// HTML pelas suas "entidades"
type Tabela = Record<string, string>;
const trocas: Tabela = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapar(texto: string) {
  return texto.replace(
    /[&<>"']/g,
    (c) => trocas[c],
  );
}
