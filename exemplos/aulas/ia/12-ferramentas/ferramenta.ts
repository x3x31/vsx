// Aula 12 · Uma ferramenta própria
// o modelo vê o nome, a descrição e
// o formato da entrada; o código roda
// aqui, e o texto volta para ele

type Prova = {
  materia: string;
  dia: number;
};
const provas: Prova[] = [
  { materia: "matemática", dia: 3 },
  { materia: "história", dia: 5 },
  { materia: "matemática", dia: 12 },
];

// o formato da entrada: campo e tipo
const entrada: any = {
  materia: "string",
  dias: "number",
};

// confere a entrada antes de executar
function validar(args: any) {
  for (const campo in entrada) {
    const tipo = entrada[campo];
    if (!(campo in args)) {
      return `falta "${campo}"`;
    }
    if (typeof args[campo] !== tipo) {
      return `"${campo}" não é ${tipo}`;
    }
  }
  return "";
}

// o que a ferramenta faz
function executar(args: any) {
  const achadas = provas.filter((p) =>
    p.materia === args.materia &&
    p.dia <= args.dias);
  if (achadas.length === 0) {
    return "nenhuma prova";
  }
  const dias = achadas
    .map((p) => p.dia)
    .join(" e ");
  return `${args.materia}: dia ${dias}`;
}

// chamadas do modelo: chegam em JSON
const chamadas = [
  '{"materia":"matemática","dias":15}',
  '{"materia":"história"}',
  '{"materia":"história","dias":"7"}',
  '{"materia":"física","dias":30}',
];
for (const json of chamadas) {
  const args = JSON.parse(json);
  const erro = validar(args);
  if (erro !== "") {
    console.log(`Erro: ${erro}`);
    continue;
  }
  console.log(`→ ${executar(args)}`);
}
