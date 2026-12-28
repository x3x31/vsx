// Aula 07 · Refatorar sem mudar
// o resultado
import { rel } from "./antes";
import {
  RepositorioTexto,
} from "./src/repositorio";
import {
  relatorio,
  FormatoTexto,
} from "./src/relatorio";

const dados = "Ana;8;7;9\nRui;5;6;4";

const antes = rel(dados);
const depois = relatorio(
  new RepositorioTexto(dados),
  new FormatoTexto(),
);

console.log(depois);
const igual = antes === depois;
console.log(`Igual ao antes: ${igual}`);
