// Plugin: a ferramenta escola_provas
import { Plugin }
  from "@opencode/plugin";

const provas = [
  { materia: "matemática", dia: 3 },
  { materia: "história", dia: 5 },
  { materia: "matemática", dia: 12 },
];

// o que o modelo lê para decidir
const descricao =
  "Provas de uma matéria nos " +
  "próximos dias. Use antes de " +
  "montar um plano de estudo.";

// o formato da entrada: JSON Schema
const entrada = {
  type: "object",
  properties: {
    materia: { type: "string" },
    dias: { type: "number" },
  },
  required: ["materia", "dias"],
  additionalProperties: false,
};

type Entrada = {
  materia: string;
  dias: number;
};

// o que a ferramenta faz
async function executar(input: any) {
  const e = input as Entrada;
  const achadas = provas.filter((p) =>
    p.materia === e.materia &&
    p.dia <= e.dias);
  if (achadas.length === 0) {
    return { content: "nenhuma prova" };
  }
  const lista = achadas
    .map((p) => `dia ${p.dia}`)
    .join(", ");
  return { content: lista };
}

export default Plugin.define({
  id: "escola",
  async setup(ctx) {
    await ctx.tool.transform((ed) => {
      ed.namespace({
        name: "escola",
        description: "Agenda da escola",
      });
      ed.add({
        name: "provas",
        description: descricao,
        input: entrada,
        options: {
          namespace: "escola",
        },
        execute: executar,
      });
    });
  },
});
