// Ruby (ruby.wasm) para o worker do vsx: cada execução começa com uma VM nova.
import { Directory, Fd, File, PreopenDirectory, WASI } from "@bjorn3/browser_wasi_shim";
import { RubyVM } from "@ruby/wasm-wasi/dist/vm";

class Output extends Fd {
  constructor(write) {
    super();
    this.write = write;
    this.decoder = new TextDecoder();
  }
  fd_filestat_get() {
    return { ret: 0, filestat: { write_bytes() {} } };
  }
  fd_fdstat_get() {
    return { ret: 0, fdstat: null };
  }
  fd_write(data) {
    this.write(this.decoder.decode(data, { stream: true }));
    return { ret: 0, nwritten: data.byteLength };
  }
}

class Input extends Fd {
  constructor(read) {
    super();
    this.read = read;
    this.rest = new Uint8Array();
  }
  fd_fdstat_get() {
    return { ret: 0, fdstat: null };
  }
  fd_read(size) {
    if (!this.rest.length) this.rest = new TextEncoder().encode(this.read() + "\n");
    const data = this.rest.slice(0, size);
    this.rest = this.rest.slice(size);
    return { ret: 0, data };
  }
}

/** { "a/b.rb": "texto" } vira a árvore de pastas do WASI. */
function tree(files) {
  const root = new Map();
  for (const [path, text] of Object.entries(files)) {
    const parts = path.split("/");
    let dir = root;
    for (const part of parts.slice(0, -1)) {
      if (!dir.has(part)) dir.set(part, new Directory(new Map()));
      dir = dir.get(part).contents;
    }
    dir.set(parts.at(-1), new File(new TextEncoder().encode(text)));
  }
  return root;
}

globalThis.vsxRuby = async ({ module, files, boot, write, read }) => {
  const wasi = new WASI([], [], [
    new Input(read),
    new Output((text) => write(text, "log")),
    new Output((text) => write(text, "error")),
    new PreopenDirectory("/", new Map([["projeto", new Directory(tree(files))]])),
  ], { debug: false });
  const { vm } = await RubyVM.instantiateModule({ module, wasip1: wasi });
  return vm.eval(boot).toString();
};
