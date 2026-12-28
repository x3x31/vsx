// Aula 14 · Por dentro de um servidor
// cada linha que chega é um pedido
// JSON-RPC; o servidor responde

const provas = [
  { materia: "matemática", dia: 3 },
  { materia: "história", dia: 5 },
  { materia: "matemática", dia: 12 },
];

// confere a entrada (o zod faz isso)
function conferir(a: any) {
  const m = a.materia;
  if (typeof m !== "string" ||
    m.length > 30) {
    return "materia: texto até 30";
  }
  const d = a.dias;
  if (!Number.isInteger(d) ||
    d < 1 || d > 60) {
    return "dias: inteiro de 1 a 60";
  }
  return "";
}

// a ferramenta: só lê, nunca muda
function provasDe(a: any) {
  const dias = provas
    .filter((p) =>
      p.materia === a.materia &&
      p.dia <= a.dias)
    .map((p) => p.dia);
  if (dias.length === 0) {
    return "nenhuma prova";
  }
  return `dias ${dias.join(" e ")}`;
}

// responde a um pedido
function responder(p: any): string {
  if (p.method === "initialize") {
    return "escola 1.0.0";
  }
  if (p.method === "tools/list") {
    return "provas";
  }
  if (p.method === "tools/call") {
    const a = p.params.arguments;
    const erro = conferir(a);
    if (erro !== "") {
      return `isError: ${erro}`;
    }
    return provasDe(a);
  }
  return "erro: método desconhecido";
}

// o que chega pela entrada (stdin)
const linhas = [
  '{"id":1,"method":"initialize"}',
  '{"id":2,"method":"tools/list"}',
  '{"id":3,"method":"tools/call",' +
    '"params":{"name":"provas",' +
    '"arguments":{"materia":' +
    '"matemática","dias":30}}}',
  '{"id":4,"method":"tools/call",' +
    '"params":{"name":"provas",' +
    '"arguments":{"materia":' +
    '"x\'; DROP TABLE provas;--",' +
    '"dias":30}}}',
  '{"id":5,"method":"tools/call",' +
    '"params":{"name":"provas",' +
    '"arguments":{"materia":' +
    '"história","dias":0}}}',
  '{"id":6,"method":"apagar"}',
];
for (const linha of linhas) {
  const p = JSON.parse(linha);
  const r = responder(p);
  console.log(`${p.id} ← ${r}`);
}
