// Aula 08 · Os testes de src/notas.ts
import { teste, igual, lanca, resumo }
  from "./mini";
import { media, notaFinal }
  from "../src/notas";

teste("média de 8, 7 e 9 é 8", () => {
  igual(media([8, 7, 9]), 8);
});

teste("nota 11 é recusada", () => {
  lanca(() => media([8, 11]));
});

teste("lista vazia é recusada", () => {
  lanca(() => media([]));
});

teste("recuperação maior vale", () => {
  igual(notaFinal(5, 7), 7);
});

teste("média maior vale", () => {
  igual(notaFinal(5, 4), 5);
});

resumo();
