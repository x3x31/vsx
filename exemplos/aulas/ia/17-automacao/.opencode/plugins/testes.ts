// Plugin: quando o agente para,
// pede que ele rode os testes
import { Plugin }
  from "@opencode/plugin";

const LIMITE = 2; // pedidos por sessão
// pedidos feitos em cada sessão
const pedidos =
  new Map<string, number>();
// sessões que esperam a resposta
const pendentes = new Set<string>();

async function aoParar(
  ctx: any, event: any,
) {
  const id = event.sessionID;
  // um subagente ainda trabalha?
  const ocupado = event.background.some(
    (w: any) => w.kind === "subagent" &&
      w.sessionID === id);
  if (ocupado) return;
  // parou depois do nosso pedido
  if (pendentes.delete(id)) return;
  const n = pedidos.get(id) ?? 0;
  if (n >= LIMITE) return;
  pedidos.set(id, n + 1);
  pendentes.add(id);
  await ctx.session.synthetic({
    sessionID: id,
    text: "Rode npm test. Se algo " +
      "falhar, corrija e rode de novo.",
  });
}

export default Plugin.define({
  id: "testes",
  async setup(ctx) {
    await ctx.session.hook(
      "experimental.idle",
      (event) => aoParar(ctx, event),
    );
  },
});
