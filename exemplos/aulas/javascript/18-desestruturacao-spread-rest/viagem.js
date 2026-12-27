// Aula 18 · Desestruturação, spread e rest
// Programa: a excursão da turma

// desestruturar um objeto
const onibus = {
  placa: "ABC1D23",
  vagas: 40,
  motorista: "Seu Zé",
};
const { vagas, motorista } = onibus;
console.log("Motorista:", motorista);
console.log("Vagas:", vagas);

// desestruturar um array
const destinos = [
  "Pipa", "Natal", "Touros",
];
const [primeiro, segundo] = destinos;
console.log("Primeiro:", primeiro);
console.log("Segundo:", segundo);

// spread: copiar e juntar arrays
const manha = ["Ana", "Bia"];
const tarde = ["Caio"];
const todos = [...manha, ...tarde];
console.log("Lista:", todos.join(", "));

// spread em objeto: cópia com mudança
const novo = { ...onibus, vagas: 44 };
console.log(onibus.vagas, novo.vagas);

// rest: junta o resto num array
function total(guia, ...alunos) {
  return `${guia} + ${alunos.length}`;
}
const r = total("Prof", "Ana", "Bia");
console.log(r);
