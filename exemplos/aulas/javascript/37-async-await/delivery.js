// Aula 37 · Async e Await
// Programa: a loja da Aula 36

function esperar(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// async: devolve sempre uma Promise
async function pagar(valor) {
  await esperar(300);
  if (valor > 100) {
    throw new Error("Recusado");
  }
  return "Pago!";
}

async function pedido(n, v) {
  console.log(`Pedido ${n}: R$ ${v}`);
  try {
    const msg = await pagar(v);
    console.log(msg);
    await esperar(300);
    console.log(`Pedido ${n} separado`);
  } catch (e) {
    console.log("Erro:", e.message);
  } finally {
    console.log("Fim do pedido", n);
  }
}

const frete = async () => 7;
const prazo = async () => "30 min";

async function principal() {
  await pedido(1, 80);
  await pedido(2, 150);
  // os dois ao mesmo tempo
  const [f, p] = await Promise.all([
    frete(),
    prazo(),
  ]);
  console.log(`Frete: R$ ${f}`);
  console.log(`Prazo: ${p}`);
}

principal();
console.log("A loja segue atendendo");
