// Junta os quadros do gravar.mjs em docs/vsx-demonstracao.mp4 (H.264, pelo WebCodecs do Chrome).
// Antes: npm install --no-save mp4-muxer
import fs from "node:fs";
import { launchBrowser, startStaticServer } from "../../test/helpers.mjs";
const out = process.argv[2] || "docs/vsx-demonstracao.mp4";
const list = JSON.parse(fs.readFileSync("docs/video/frames/list.json"));
const s = await startStaticServer(); const b = await launchBrowser(); const p = await b.newPage();
await p.goto(s.url + "/docs/video/stage.html");
const chunks = []; await p.exposeFunction("save", (t) => void chunks.push(Buffer.from(t, "base64")));
await p.evaluate(async (list) => {
  const { Muxer, ArrayBufferTarget } = await import("/node_modules/mp4-muxer/build/mp4-muxer.mjs");
  const target = new ArrayBufferTarget();
  const mux = new Muxer({ target, video: { codec: "avc", width: 1080, height: 1920, frameRate: 30 }, fastStart: "in-memory" });
  const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: (e) => { throw e; } });
  enc.configure({ codec: "avc1.640028", width: 1080, height: 1920, framerate: 30, bitrate: 1_400_000, bitrateMode: "variable", latencyMode: "quality", avc: { format: "avc" } });
  let k = 0;
  for (const [file, repeat] of list) {
    const bmp = await createImageBitmap(await (await fetch("/docs/video/frames/" + file)).blob());
    if (bmp.width !== 1080 || bmp.height !== 1920) throw new Error(bmp.width + "x" + bmp.height);
    for (let i = 0; i < repeat; i++, k++) {
      const f = new VideoFrame(bmp, { timestamp: Math.round(k * 1e6 / 30), duration: 33333 });
      enc.encode(f, { keyFrame: k % 300 === 0 }); f.close();
      while (enc.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 5));
    }
    bmp.close();
  }
  await enc.flush(); mux.finalize();
  const u = new Uint8Array(target.buffer);
  for (let i = 0; i < u.length; i += 300000) { let t = ""; for (const c of u.subarray(i, i + 300000)) t += String.fromCharCode(c); await save(btoa(t)); }
}, list);
fs.writeFileSync(out, Buffer.concat(chunks));
console.log("MB", (fs.statSync(out).size / 1e6).toFixed(1));
await b.close();
await s.close();
process.exit(0);
