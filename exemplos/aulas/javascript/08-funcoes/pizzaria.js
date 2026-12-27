// Aula 08 · Funções tradicionais,
// parâmetros e retorno
// Programa: o caixa da pizzaria

// declarar: function, nome e parâmetros
function saudar(cliente) {
  console.log(`Bem-vindo, ${cliente}!`);
}

// return devolve um valor para
// quem chamou
function precoPizza(tamanho) {
  if (tamanho === "P") {
    return 30;
  } else if (tamanho === "M") {
    return 40;
  }
  return 50;
}

// dois parâmetros; o segundo tem
// um valor padrão
function comDesconto(valor, pct = 10) {
  return valor - valor * pct / 100;
}

// uma função pode chamar outras
function fecharPedido(cliente, tam) {
  saudar(cliente);
  const preco = precoPizza(tam);
  const total = comDesconto(preco);
  console.log(
    `Pizza ${tam}: R$ ${preco}`);
  console.log(
    `Com desconto: R$ ${total}`);
  return total;
}

// chamar: nome e argumentos
const t1 = fecharPedido("Rafa", "M");
const t2 = fecharPedido("Bia", "G");
console.log(`Caixa: R$ ${t1 + t2}`);

// sem return, a função devolve undefined
console.log(saudar("Teste"));
