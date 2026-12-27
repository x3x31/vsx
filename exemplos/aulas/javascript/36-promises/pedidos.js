// Aula 36 · Promises: then, catch e finally
// Programa: os pedidos da loja online

// devolve a promessa de um pagamento
function pagar(valor) {
  const tarefa = (resolve, reject) => {
    setTimeout(() => {
      if (valor > 100) {
        reject(new Error("Recusado"));
      } else {
        resolve("Pago!");
      }
    }, 300);
  };
  return new Promise(tarefa);
}

function separar(n) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Pedido ${n} separado`);
    }, 300);
  });
}

function pedido(n, v) {
  console.log(`Pedido ${n}: R$ ${v}`);
  return pagar(v)
    .then((msg) => {
      console.log(msg);
      return separar(n);
    })
    .then((msg) => console.log(msg))
    .catch((e) => {
      console.log("Erro:", e.message);
    })
    .finally(() => {
      console.log("Fim do pedido", n);
    });
}

pedido(1, 80)
  .then(() => pedido(2, 150));
console.log("A loja segue atendendo");
