/**
 * QR Code do endereço do vsx, com a logo no centro, para o manual (passo 1).
 * Usa correção de erro alta (H): a logo cobre menos de 10% dos módulos e o
 * código continua legível. O script lê o QR de volta e só grava se ele abrir
 * o endereço certo.
 *
 *   node docs/manual/qr.mjs      (grava docs/manual/img/qr-vsx.svg)
 */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { launchBrowser } from "../../test/helpers.mjs";

const URL_VSX = "https://x3x31.github.io/vsx/";
const OUT = fileURLToPath(new URL("./img/qr-vsx.svg", import.meta.url));
const NAVY = "#11142e";
const QUIET = 4; // margem branca exigida pelo padrão, em módulos

const qr = QRCode.create(URL_VSX, { errorCorrectionLevel: "H" });
const n = qr.modules.size;
const size = n + QUIET * 2;

// quadrado central, sem módulos por baixo, para a logo
let hole = Math.round(n * 0.27);
if (hole % 2 !== n % 2) hole += 1;
const start = (n - hole) / 2;
const inHole = (x, y) => x >= start && x < start + hole && y >= start && y < start + hole;

let path = "";
for (let y = 0; y < n; y++) {
  for (let x = 0; x < n; x++) {
    if (qr.modules.get(y, x) && !inHole(x, y)) path += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
  }
}

// a logo do vsx (viewBox 118 136 280 240) dentro de um quadrado azul-marinho
const box = hole - 1;
const bx = start + QUIET + 0.5;
const pad = box * 0.16;
const lw = box - pad * 2;
const lh = (lw * 240) / 280;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">
  <title>QR Code para ${URL_VSX}</title>
  <rect width="${size}" height="${size}" fill="#fff" />
  <path d="${path}" fill="${NAVY}" />
  <rect x="${bx}" y="${bx}" width="${box}" height="${box}" rx="${box * 0.22}" fill="${NAVY}" shape-rendering="geometricPrecision" />
  <svg x="${bx + pad}" y="${bx + (box - lh) / 2}" width="${lw}" height="${lh}" viewBox="118 136 280 240" shape-rendering="geometricPrecision">
    <path d="M150 168l104 88-104 88" fill="none" stroke="#ffe600" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="282" y="312" width="104" height="44" rx="12" fill="#e8202a" />
  </svg>
</svg>
`;

// confere: desenha o QR em vários tamanhos e lê de volta
const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  for (const px of [180, 360, 720]) {
    const data = await page.evaluate(
      async ({ svg, px }) => {
        const img = new Image();
        img.src = "data:image/svg+xml;base64," + btoa(svg);
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = px;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, px, px);
        return Array.from(ctx.getImageData(0, 0, px, px).data);
      },
      { svg, px },
    );
    const read = jsQR(Uint8ClampedArray.from(data), px, px);
    if (read?.data !== URL_VSX) throw new Error(`QR ilegível em ${px}px: ${read?.data ?? "nada lido"}`);
    console.log(`lido em ${px}px: ${read.data}`);
  }
} finally {
  await browser.close();
}

fs.writeFileSync(OUT, svg);
console.log(`versão ${qr.version}, ${n}x${n} módulos, logo em ${hole}x${hole} (${((hole * hole * 100) / (n * n)).toFixed(1)}%)`);
console.log(OUT);
