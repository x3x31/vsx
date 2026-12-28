// divide cada documento em trechos,
// um por seção (##), com a fonte
import { documentos }
  from "./documentos.ts";
import { vetor, type Vetor }
  from "./vetor.ts";

export type Trecho = {
  fonte: string; // arquivo#seção
  texto: string;
  vetor: Vetor;
};

export function indexar() {
  const indice: Trecho[] = [];
  for (const doc of documentos) {
    const arq = doc.arquivo;
    const linhas =
      doc.texto.split("\n");
    // "# Provas" → "Provas"
    const titulo = linhas[0].slice(2);
    // de 2 em 2: a seção e o seu texto
    for (let i = 1; i < linhas.length;
      i += 2) {
      const secao = linhas[i].slice(3);
      const corpo = linhas[i + 1];
      // o título vai junto: contexto
      const texto = `${titulo} › ` +
        `${secao}: ${corpo}`;
      indice.push({
        fonte: `${arq}#${secao}`,
        texto,
        vetor: vetor(texto),
      });
    }
  }
  return indice;
}
