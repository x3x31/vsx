// Aula 09 · Ataques e defesas
import { ruim, boa } from "./src/sql";
import { escapar } from "./src/html";
import { procurar }
  from "./src/segredos";
import { mascarar } from "./src/lgpd";

console.log("1. SQL injection");
const nome = "x' OR '1'='1";
console.log(`Ruim: ${ruim(nome)}`);
console.log(`Boa:  ${boa(nome)}`);

console.log("2. XSS");
const recado =
  '<img src=x onerror="roubar()">';
console.log(escapar(recado));

console.log("3. Segredos");
const arquivo = [
  "BANCO=banco/agenda.db",
  "CHAVE_DA_API=sk-9f8e7d6c5b4a",
].join("\n");
const achados = procurar(arquivo);
for (const achado of achados) {
  console.log(achado);
}

console.log("4. LGPD");
console.log(mascarar("123.456.789-09"));
