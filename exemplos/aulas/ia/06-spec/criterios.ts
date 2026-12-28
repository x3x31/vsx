// Aula 06 · A spec vira verificação
// R1 e R3: frequência em porcentagem
function frequencia(
  presencas: number,
  aulas: number,
) {
  if (aulas <= 0 || presencas < 0) {
    throw new Error("Dados inválidos");
  }
  if (presencas > aulas) {
    throw new Error("Presenças demais");
  }
  return (presencas / aulas) * 100;
}

// R2: abaixo de 75% está em risco
const MINIMA = 75;
function situacao(freq: number) {
  return freq < MINIMA
    ? "em risco"
    : "regular";
}

// os critérios de aceitação da spec
type Criterio = {
  id: string;
  presencas: number;
  aulas: number;
  espera: string;
};
const criterios: Criterio[] = [
  { id: "C1", presencas: 15, aulas: 20,
    espera: "75.0% regular" },
  { id: "C2", presencas: 14, aulas: 20,
    espera: "70.0% em risco" },
  { id: "C3", presencas: 0, aulas: 0,
    espera: "erro" },
  { id: "C4", presencas: 21, aulas: 20,
    espera: "erro" },
];

// roda a regra e descreve o resultado
function obter(c: Criterio) {
  try {
    const p = c.presencas;
    const f = frequencia(p, c.aulas);
    const texto = f.toFixed(1);
    return `${texto}% ${situacao(f)}`;
  } catch {
    return "erro";
  }
}

let cumpridos = 0;
for (const c of criterios) {
  const obtido = obter(c);
  const ok = obtido === c.espera;
  if (ok) cumpridos++;
  const marca = ok ? "✔" : "✘";
  const linha = `${c.id}: ${obtido}`;
  console.log(`${marca} ${linha}`);
}
const total = criterios.length;
console.log(`${cumpridos} de ${total}`);
