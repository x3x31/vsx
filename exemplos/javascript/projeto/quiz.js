const andamento = document.getElementById("andamento");
const pergunta = document.getElementById("pergunta");
const opcoes = document.getElementById("opcoes");
const resultado = document.getElementById("resultado");
const proxima = document.getElementById("proxima");

let atual = 0;
let acertos = 0;

function mostrar() {
  const item = perguntas[atual];
  andamento.textContent = `Pergunta ${atual + 1} de ${perguntas.length}`;
  pergunta.textContent = item.texto;
  resultado.textContent = "";
  proxima.hidden = true;
  opcoes.replaceChildren();

  item.opcoes.forEach((texto, posicao) => {
    const botao = document.createElement("button");
    botao.textContent = texto;
    botao.addEventListener("click", () => responder(posicao));
    opcoes.append(botao);
  });
}

function responder(posicao) {
  const { certa } = perguntas[atual];
  const botoes = opcoes.querySelectorAll("button");
  for (const botao of botoes) botao.disabled = true;
  botoes[certa].classList.add("certa");

  if (posicao === certa) {
    acertos++;
    resultado.textContent = "Certo!";
  } else {
    botoes[posicao].classList.add("errada");
    resultado.textContent = "Não foi dessa vez.";
  }
  proxima.textContent = atual === perguntas.length - 1 ? "Ver resultado" : "Próxima";
  proxima.hidden = false;
}

function terminar() {
  andamento.textContent = "Fim do quiz";
  pergunta.textContent = `Você acertou ${acertos} de ${perguntas.length}`;
  opcoes.replaceChildren();
  resultado.textContent = acertos === perguntas.length ? "Gabaritou!" : "Tente de novo para melhorar.";
  proxima.textContent = "Jogar de novo";
  atual = -1;
  acertos = 0;
}

proxima.addEventListener("click", () => {
  atual++;
  if (atual < perguntas.length) mostrar();
  else terminar();
});

mostrar();
