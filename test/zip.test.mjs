/**
 * O .zip das pastas (js/zip.js): abre com o zlib do Node e devolve os mesmos
 * arquivos, com nomes acentuados e conteúdo binário.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import { crc32, zip } from "../js/zip.js";

/** Lê o índice do fim do .zip e devolve { nome: bytes }. */
function unzip(buffer) {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const end = buffer.length - 22;
  assert.equal(view.getUint32(end, true), 0x06054b50, "fim do zip");
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const files = {};
  for (let i = 0; i < count; i++) {
    assert.equal(view.getUint32(at, true), 0x02014b50, "entrada do índice");
    const method = view.getUint16(at + 10, true);
    const crc = view.getUint32(at + 16, true);
    const packed = view.getUint32(at + 20, true);
    const nameLength = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const name = buffer.subarray(at + 46, at + 46 + nameLength).toString("utf8");
    assert.equal(view.getUint32(local, true), 0x04034b50, "cabeçalho local");
    const start = local + 30 + view.getUint16(local + 26, true);
    const data = buffer.subarray(start, start + packed);
    const bytes = method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data);
    assert.equal(crc32(bytes), crc, `crc de ${name}`);
    files[name] = bytes;
    at += 46 + nameLength;
  }
  return files;
}

test("crc32 confere com o valor conhecido", () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
});

test("zip: texto comprimido, binário, acentos e arquivo vazio", async () => {
  const text = "<h1>Olá, turma!</h1>\n".repeat(50);
  const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 1, 2, 255]);
  const blob = await zip([
    { name: "projeto/index.html", bytes: new TextEncoder().encode(text) },
    { name: "projeto/imagens/ícone.png", bytes: png },
    { name: "projeto/vazio.txt", bytes: new Uint8Array() },
  ]);
  assert.equal(blob.type, "application/zip");
  const files = unzip(Buffer.from(await blob.arrayBuffer()));
  assert.deepEqual(Object.keys(files), ["projeto/index.html", "projeto/imagens/ícone.png", "projeto/vazio.txt"]);
  assert.equal(files["projeto/index.html"].toString("utf8"), text);
  assert.deepEqual([...files["projeto/imagens/ícone.png"]], [...png]);
  assert.equal(files["projeto/vazio.txt"].length, 0);
  // o texto repetido foi comprimido
  assert.ok(blob.size < text.length);
});
