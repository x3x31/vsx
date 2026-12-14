/**
 * Arquivos que não são texto (um banco de dados criado por um programa), no
 * mesmo lugar dos textos do projeto: em base64, depois de uma marca que nenhum
 * texto tem.
 */
const MARK = "\u0000vsx-base64,";

export const isPacked = (content) => typeof content === "string" && content.startsWith(MARK);

/** O conteúdo em base64, como o GitHub recebe. */
export const packedBase64 = (content) => content.slice(MARK.length);

/** Bytes para guardar: texto, se for um texto; senão, a marca e o base64. */
export function pack(bytes) {
  if (typeof bytes === "string") return bytes;
  if (!bytes.includes(0)) {
    try {
      return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    } catch {
      /* não é texto */
    }
  }
  return MARK + toBase64(bytes);
}

export function toBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

export const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

/** O contrário de `pack`: os textos ficam como estão. */
export const unpack = (content) => (isPacked(content) ? fromBase64(packedBase64(content)) : content);
