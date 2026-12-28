// Aula 05 · Quem decide: as permissões
type Efeito = "allow" | "ask" | "deny";
type Regra = {
  action: string;
  resource: string;
  effect: Efeito;
};

function regra(
  action: string,
  resource: string,
  effect: Efeito,
): Regra {
  return { action, resource, effect };
}

// como no opencode.jsonc; a ordem conta
const regras = [
  regra("*", "*", "allow"),
  regra("read", "*.env", "deny"),
  regra("shell", "*", "ask"),
  regra("shell", "npm test *", "allow"),
  regra("shell", "git push *", "deny"),
];

// * = qualquer coisa; ? = um caractere
function combina(
  padrao: string,
  valor: string,
) {
  const re = padrao
    .replace(/\./g, "\\.")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  const exato = new RegExp(`^${re}$`);
  return exato.test(valor);
}

// a última regra que combina vence
function decidir(
  acao: string,
  alvo: string,
): Efeito {
  // sem regra que combine: pergunta
  let efeito: Efeito = "ask";
  for (const r of regras) {
    const a = combina(r.action, acao);
    const b = combina(r.resource, alvo);
    if (a && b) efeito = r.effect;
  }
  return efeito;
}

const pedidos: [string, string][] = [
  ["read", "src/media.ts"],
  ["read", ".env"],
  ["edit", "src/media.ts"],
  ["shell", "npm test --silent"],
  ["shell", "rm -rf src"],
  ["shell", "git push origin main"],
];
for (const [acao, alvo] of pedidos) {
  const e = decidir(acao, alvo);
  console.log(`${e} → ${acao} ${alvo}`);
}
