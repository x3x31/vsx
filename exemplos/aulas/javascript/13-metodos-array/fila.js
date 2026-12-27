// Aula 13 · push, pop, shift, unshift, slice e splice
// Programa: a fila da cantina

const fila = ["Ana", "Bia"];
console.log("Fila:", fila.join(" "));

// push: entra no FIM
fila.push("Caio");
fila.push("Davi", "Eva");
console.log("push:", fila.join(" "));

// unshift: entra no COMEÇO
fila.unshift("Lia");
console.log("unshift:", fila.join(" "));

// shift: sai do COMEÇO e é devolvido
const atendido = fila.shift();
console.log("Atendido:", atendido);

// pop: sai do FIM e é devolvido
const desistiu = fila.pop();
console.log("Desistiu:", desistiu);
console.log("Fila:", fila.join(" "));

// slice: copia um pedaço, sem
// mexer no original
const vez = fila.slice(0, 2);
console.log("A vez:", vez.join(" "));
console.log("Tamanho:", fila.length);

// splice: tira ou coloca no meio,
// mudando o original
fila.splice(1, 1);   // tira a Bia
fila.splice(1, 0, "Gabi");
console.log("splice:", fila.join(" "));
