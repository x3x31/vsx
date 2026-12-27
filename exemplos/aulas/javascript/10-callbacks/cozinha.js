// Aula 10 · Callbacks
// Programa: a cozinha da lanchonete

// callback: uma função passada como
// argumento para outra função
function preparar(prato, depois) {
  console.log(`Preparando ${prato}...`);
  depois(prato);
}

const avisarMesa = (prato) => {
  console.log(`${prato} pronto!`);
};
preparar("Pastel", avisarMesa);

// o callback pode nascer na chamada
preparar("Suco", (p) => {
  console.log(`${p} vai para o balcão`);
});

// quem recebe decide QUANDO chamar;
// o callback decide O QUE fazer
function calcular(a, b, operacao) {
  return operacao(a, b);
}
const soma = (x, y) => x + y;
const vezes = (x, y) => x * y;
console.log(calcular(8, 2, soma));
console.log(calcular(8, 2, vezes));

// o callback é chamado várias vezes
function repetir(n, acao) {
  for (let i = 1; i <= n; i++) {
    acao(i);
  }
}
repetir(3, (i) => {
  console.log(`Chamando a senha ${i}`);
});

// assíncrono: setTimeout chama o
// callback depois de um tempo
console.log("Forno ligado");
setTimeout(() => {
  console.log("Pizza assada!");
}, 1000);
console.log("Enquanto isso, a mesa...");
