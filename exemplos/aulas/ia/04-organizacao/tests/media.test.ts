// os testes de src/media.ts
import { media } from "../src/media";

function teste(
  nome: string,
  ok: boolean,
) {
  const marca = ok ? "✔" : "✘";
  console.log(`${marca} ${nome}`);
}

teste(
  "média de 8, 7 e 9 é 8",
  media([8, 7, 9]) === 8,
);

let recusou = false;
try {
  media([11]);
} catch {
  recusou = true;
}
teste("nota 11 é recusada", recusou);
