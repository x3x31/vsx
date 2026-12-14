/**
 * Gera a narração (narracao.json) em docs/video/voz/*.wav, com uma voz
 * masculina do Supertonic 3 em português. Roda neste computador, sem internet.
 *
 *   npm install --no-save sherpa-onnx-node@1.13.8
 *   baixe e extraia sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2, de
 *   https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models
 *   node docs/video/narrar.mjs <pasta do modelo> [voz]
 *
 * "vsx" e "GitHub" estão escritos como se fala, para a voz acertar.
 * Vozes masculinas: 5 a 9 (as femininas são de 0 a 4).
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const model = path.resolve(process.argv[2]);
const sid = Number(process.argv[3] ?? 5);
// o sherpa pode estar instalado ao lado do modelo, fora do projeto
const sherpa = createRequire(pathToFileURL(path.join(model, "x.js")))("sherpa-onnx-node");
const file = (name) => path.join(model, name);
const tts = new sherpa.OfflineTts({
  model: {
    supertonic: {
      durationPredictor: file("duration_predictor.int8.onnx"),
      textEncoder: file("text_encoder.int8.onnx"),
      vectorEstimator: file("vector_estimator.int8.onnx"),
      vocoder: file("vocoder.int8.onnx"),
      ttsJson: file("tts.json"),
      unicodeIndexer: file("unicode_indexer.bin"),
      voiceStyle: file("voice.bin"),
    },
    numThreads: 2,
    provider: "cpu",
  },
  maxNumSentences: 1,
});
const out = path.join(HERE, "voz");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
const seconds = {};
for (const [id, text] of Object.entries(JSON.parse(fs.readFileSync(path.join(HERE, "narracao.json"), "utf8")))) {
  const generationConfig = new sherpa.GenerationConfig({ sid, speed: 1.15, numSteps: 16, extra: { lang: "pt" } });
  const audio = tts.generate({ text, generationConfig });
  sherpa.writeWave(path.join(out, `${id}.wav`), { samples: audio.samples, sampleRate: audio.sampleRate });
  seconds[id] = audio.samples.length / audio.sampleRate;
}
fs.writeFileSync(path.join(out, "duracao.json"), JSON.stringify(seconds, null, 1));
console.log(`${Object.keys(seconds).length} falas, ${Object.values(seconds).reduce((a, b) => a + b, 0).toFixed(0)} s`);
