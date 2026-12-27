// Aula 09 · Arrow Functions
// Programa: a calculadora da academia

// tradicional, para comparar
function imcAntigo(peso, altura) {
  return peso / (altura * altura);
}

// arrow: (parâmetros) => { corpo }
const imc = (peso, altura) => {
  return peso / (altura * altura);
};

// uma expressão só: sem chaves e
// com o return implícito
const quadrado = (n) => n * n;

// um parâmetro: os parênteses
// são opcionais
const dobro = n => n * 2;

// sem parâmetros: parênteses vazios
const treino = () => "Treino às 18h";

// arrow com ternário em várias linhas
const faixa = (valor) =>
  valor < 18.5 ? "abaixo do peso"
  : valor < 25 ? "peso normal"
  : "acima do peso";

const r = imc(70, 1.75);
console.log(`IMC: ${r.toFixed(1)}`);
console.log(`Faixa: ${faixa(r)}`);
console.log(quadrado(4), dobro(21));
console.log(treino());

const antigo = imcAntigo(70, 1.75);
console.log("Mesmo valor?", antigo === r);
