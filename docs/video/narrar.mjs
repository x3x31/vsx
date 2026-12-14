/**
 * Gera a narração (narracao.json) em docs/video/voz/*.wav, com a voz brasileira
 * "faber" do Piper (domínio público, CC0). Roda neste computador, sem internet.
 * "vsx", "GitHub" e "SQL" estão escritos como se fala, para a voz acertar.
 *
 *   npm install --no-save sherpa-onnx-node@1.13.8
 *   baixe e extraia vits-piper-pt_BR-faber-medium.tar.bz2, de
 *   https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models
 *   node docs/video/narrar.mjs <pasta do modelo>
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const model = process.argv[2];
// o sherpa pode estar instalado ao lado do modelo, fora do projeto
const require = createRequire(pathToFileURL(path.join(path.resolve(model), "x.js")));
const sherpa = require("sherpa-onnx-node");
const tts = new sherpa.OfflineTts({
  model: {
    vits: {
      model: path.join(model, "pt_BR-faber-medium.onnx"),
      tokens: path.join(model, "tokens.txt"),
      dataDir: path.join(model, "espeak-ng-data"),
      noiseScale: 0.6,
      noiseScaleW: 0.7,
      lengthScale: 1.17,
    },
    numThreads: 2,
    provider: "cpu",
  },
  maxNumSentences: 1,
});
const out = path.join(HERE, "voz");
fs.mkdirSync(out, { recursive: true });
const seconds = {};
for (const [id, text] of Object.entries(JSON.parse(fs.readFileSync(path.join(HERE, "narracao.json"), "utf8")))) {
  const audio = tts.generate({ text, sid: 0, speed: 1 });
  sherpa.writeWave(path.join(out, `${id}.wav`), { samples: audio.samples, sampleRate: audio.sampleRate });
  seconds[id] = audio.samples.length / audio.sampleRate;
}
fs.writeFileSync(path.join(out, "duracao.json"), JSON.stringify(seconds, null, 1));
console.log(`${Object.keys(seconds).length} falas, ${Object.values(seconds).reduce((a, b) => a + b, 0).toFixed(0)} s`);
