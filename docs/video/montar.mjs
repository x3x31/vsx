/**
 * Junta os quadros e as falas em docs/vsx-demonstracao.mp4 (H.264 + AAC), com o
 * WebCodecs do Chrome: não precisa de ffmpeg.
 *
 *   npm install --no-save mp4-muxer
 *   node docs/video/montar.mjs [saida.mp4]
 */
import fs from "node:fs";
import { launchBrowser, startStaticServer } from "../../test/helpers.mjs";

const out = process.argv[2] || "docs/vsx-demonstracao.mp4";
const list = JSON.parse(fs.readFileSync("docs/video/frames/list.json", "utf8"));
const speech = JSON.parse(fs.readFileSync("docs/video/frames/falas.json", "utf8"));
const server = await startStaticServer();
const browser = await launchBrowser();
const page = await browser.newPage();
await page.goto(`${server.url}/docs/video/stage.html`);
const chunks = [];
await page.exposeFunction("save", (text) => void chunks.push(Buffer.from(text, "base64")));

await page.evaluate(async ([list, speech]) => {
  const FPS = 30;
  const RATE = 48000;
  const { Muxer, ArrayBufferTarget } = await import("/node_modules/mp4-muxer/build/mp4-muxer.mjs");
  const fail = (e) => { throw e; };
  const breathe = () => new Promise((r) => setTimeout(r, 5));
  const target = new ArrayBufferTarget();
  const mux = new Muxer({
    target,
    video: { codec: "avc", width: 1080, height: 1920, frameRate: FPS },
    audio: { codec: "aac", sampleRate: RATE, numberOfChannels: 1 },
    fastStart: "in-memory",
  });

  // as falas, cada uma no seu lugar, com o volume igualado
  const frames = list.reduce((s, [, r]) => s + r, 0);
  const mix = new OfflineAudioContext(1, Math.ceil((frames / FPS) * RATE), RATE);
  for (const [id, at] of speech) {
    const source = mix.createBufferSource();
    source.buffer = await mix.decodeAudioData(await (await fetch(`/docs/video/voz/${id}.wav`)).arrayBuffer());
    source.connect(mix.destination);
    source.start(at / FPS);
  }
  const sound = (await mix.startRendering()).getChannelData(0);
  const peak = sound.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const gain = peak ? 0.89 / peak : 1;
  const voice = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: fail });
  voice.configure({ codec: "mp4a.40.2", sampleRate: RATE, numberOfChannels: 1, bitrate: 96000 });
  for (let i = 0; i < sound.length; i += 4800) {
    const data = sound.slice(i, i + 4800).map((v) => v * gain);
    const audio = new AudioData({ format: "f32-planar", sampleRate: RATE, numberOfFrames: data.length, numberOfChannels: 1, timestamp: Math.round((i * 1e6) / RATE), data });
    voice.encode(audio);
    audio.close();
  }
  await voice.flush();

  // qualidade constante: as telas paradas quase não ocupam espaço
  const video = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: fail });
  video.configure({ codec: "avc1.640028", width: 1080, height: 1920, framerate: FPS, bitrateMode: "quantizer", latencyMode: "quality", avc: { format: "avc" } });
  let k = 0;
  for (const [file, repeat] of list) {
    const image = await createImageBitmap(await (await fetch(`/docs/video/frames/${file}`)).blob());
    if (image.width !== 1080 || image.height !== 1920) throw new Error(`${file}: ${image.width}x${image.height}`);
    for (let i = 0; i < repeat; i++, k++) {
      const frame = new VideoFrame(image, { timestamp: Math.round((k * 1e6) / FPS), duration: 33333 });
      video.encode(frame, { keyFrame: k % 300 === 0, avc: { quantizer: 25 } });
      frame.close();
      while (video.encodeQueueSize > 4) await breathe();
    }
    image.close();
  }
  await video.flush();
  mux.finalize();

  const bytes = new Uint8Array(target.buffer);
  for (let i = 0; i < bytes.length; i += 300000) {
    let text = "";
    for (const b of bytes.subarray(i, i + 300000)) text += String.fromCharCode(b);
    await save(btoa(text));
  }
}, [list, speech]);

fs.writeFileSync(out, Buffer.concat(chunks));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(1), "MB");
await browser.close();
await server.close();
process.exit(0);
