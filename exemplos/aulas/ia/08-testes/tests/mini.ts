// um testador mínimo, que roda no vsx
let certos = 0;
let errados = 0;

export function teste(
  nome: string,
  corpo: () => void,
) {
  try {
    corpo();
    certos++;
    console.log(`✔ ${nome}`);
  } catch (erro) {
    errados++;
    const msg = (erro as Error).message;
    console.log(`✘ ${nome}: ${msg}`);
  }
}

export function igual(
  obtido: unknown,
  esperado: unknown,
) {
  if (obtido !== esperado) {
    throw new Error(
      `veio ${obtido}, era ${esperado}`,
    );
  }
}

export function lanca(
  acao: () => void,
) {
  try {
    acao();
  } catch {
    return; // lançou: era o esperado
  }
  throw new Error("não lançou erro");
}

export function resumo() {
  const total = certos + errados;
  console.log(`${certos} de ${total}`);
}
