/**
 * Executa o exemplo de uma aula fora do navegador, do mesmo jeito que o vsx,
 * e devolve o que aparece na tela. As respostas digitadas vêm marcadas ⟦assim⟧.
 */
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const load = (file) => import(pathToFileURL(resolve(root, file)).href);

export async function runExample({ lang, files, open, answers = [] }) {
  const queue = [...answers];
  let out = "";
  if (lang === "portugol") {
    const { portugol } = await load("js/portugol.js");
    // os outros arquivos da aula ficam na mesma pasta, como no vsx
    const disk = new Map(Object.entries(files));
    const io = {
      write: (text) => (out += text),
      clear: () => (out = ""),
      ask: async () => {
        if (!queue.length) throw new Error("O programa pediu mais respostas do que as da aula (entradas).");
        const answer = queue.shift();
        out += `⟦${answer}⟧\n`;
        return answer;
      },
      files: { read: (name) => disk.get(name) ?? null, write: (name, text) => disk.set(name, text), remove: (name) => disk.delete(name) },
    };
    // o sorteio fica sempre igual (o meio da faixa), para a saída e os testes não mudarem
    const random = Math.random;
    Math.random = () => 0.5;
    try {
      await portugol(files[open], io);
    } catch (err) {
      out += `⟪${err.line ? `Erro na linha ${err.line}: ` : ""}${err.message}⟫\n`;
      return { out, error: err };
    } finally {
      Math.random = random;
    }
    if (queue.length) throw new Error(`Sobraram respostas: ${queue.join(", ")}`);
    return { out };
  }
  return null; // as outras linguagens entram com as próximas disciplinas
}
