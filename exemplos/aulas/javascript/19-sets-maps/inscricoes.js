// Aula 19 · Sets e Maps
// Programa: as inscrições nas
// oficinas da feira de ciências

// Set: guarda cada valor uma vez só
const nomes = [
  "Ana", "Bia", "Ana", "Caio",
];
const unicos = new Set(nomes);
console.log("Inscritos:", unicos.size);

unicos.add("Davi");
unicos.add("Bia");   // já existe
const tem = unicos.has("Bia");
console.log("Tem a Bia?", tem);

// de volta para array
const lista = [...unicos];
console.log(lista.join(", "));

// Map: pares chave → valor
const vagas = new Map();
vagas.set("robótica", 10);
vagas.set("química", 6);
vagas.set("astronomia", 8);

vagas.set("química", 5);   // muda
const q = vagas.get("química");
console.log("Química:", q);
console.log("Oficinas:", vagas.size);

for (const [oficina, n] of vagas) {
  console.log(`${oficina}: ${n} vagas`);
}
