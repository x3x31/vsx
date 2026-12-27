// Aula 16 · Objetos literais, propriedades e métodos
// Programa: a ficha do aluno e a
// conta da cantina

// objeto: pares chave: valor
const aluno = {
  nome: "Rafa",
  idade: 16,
  turma: "2º A",
  ativo: true,
};

// ler: com ponto ou com colchetes
console.log("Nome:", aluno.nome);
console.log("Turma:", aluno["turma"]);

// mudar, acrescentar e remover
aluno.idade = 17;
aluno.cidade = "Natal";
delete aluno.ativo;
console.log("Idade:", aluno.idade);
console.log("ativo" in aluno);

// método: função; this = o objeto
const conta = {
  dono: "Rafa",
  saldo: 20,
  comprar(preco) {
    this.saldo -= preco;
  },
  resumo() {
    return `Saldo: ${this.saldo}`;
  },
};
conta.comprar(6.5);
console.log(conta.resumo());

// array de objetos
const turma = [
  { nome: "Ana", nota: 8 },
  { nome: "Bia", nota: 5 },
  { nome: "Caio", nota: 9 },
];
const bons = turma
  .filter((a) => a.nota >= 6)
  .map((a) => a.nome);
console.log(bons.join(" e "));
