// Servidor MCP da escola (stdio)
import { McpServer }
  from "@modelcontextprotocol/server";
import {
  StdioServerTransport,
} from
  "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import { DatabaseSync }
  from "node:sqlite";

// o banco, aberto só para leitura
const caminho =
  process.env.BANCO ?? "agenda.db";
const banco = new DatabaseSync(
  caminho, { readOnly: true },
);

const servidor = new McpServer({
  name: "escola",
  version: "1.0.0",
});

// a entrada, conferida pelo zod
const entrada = z.object({
  materia: z.string().max(30),
  dias: z.number().int().min(1).max(60),
});

type Linha = { dia: number };

// SQL com parâmetros (?) e limite
const consulta = banco.prepare(
  "SELECT dia FROM provas " +
  "WHERE materia = ? AND dia <= ? " +
  "ORDER BY dia LIMIT 20",
);

servidor.registerTool(
  "provas",
  {
    description:
      "Provas de uma matéria nos " +
      "próximos dias (de 1 a 60).",
    inputSchema: entrada,
  },
  async ({ materia, dias }) => {
    const linhas = consulta
      .all(materia, dias) as Linha[];
    const texto = linhas.length === 0
      ? "nenhuma prova"
      : "dias " + linhas
        .map((l) => l.dia).join(" e ");
    return {
      content: [
        { type: "text", text: texto },
      ],
    };
  },
);

// a saída (stdout) é do protocolo:
// as mensagens de log vão no stderr
console.error("escola: no ar");
await servidor.connect(
  new StdioServerTransport(),
);
