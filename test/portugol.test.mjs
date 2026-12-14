/** Portugol: a escrita do Portugol Studio e a do VisuAlg. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { portugol } from "../js/portugol.js";

async function run(source, answers = []) {
  let out = "";
  await portugol(source, { write: (text) => (out += text), clear: () => (out = ""), ask: async () => answers.shift() });
  return out;
}
const fails = async (source, line, message, answers) => {
  await assert.rejects(async () => run(source, answers), (err) => {
    assert.match(err.message, message);
    assert.equal(err.line, line, err.message);
    return true;
  });
};

test("Portugol Studio: variáveis, laços, vetores, funções e bibliotecas", async () => {
  const out = await run(
    `programa {
  inclua biblioteca Matematica --> mat
  inclua biblioteca Texto
  const inteiro TAM = 3
  inteiro total = 0
  funcao inicio() {
    cadeia nome
    inteiro idade, i
    real notas[TAM] = {7.5, 8.0, 9.0}
    escreva("Nome: ")
    leia(nome, idade)
    escreva("Oi, ", nome, "! ", idade + 1, "\\n")
    para (i = 0; i < TAM; i++) { total += notas[i] }
    escreva(total, " ", 7 / 2, " ", 7 / 2.0, " ", 4.0, "\\n")
    inteiro a = 1, b = 2
    troca(a, b)
    escreva(a, b, " ", fatorial(5), " ", mat.potencia(2, 3), " ", Texto.caixa_alta("oi"), "\\n")
    inteiro m[2][2] = {{1, 2}, {3, 4}}
    m[1][0] += 10
    escreva(m[1][0], " ", soma(m), "\\n")
    faca { a-- } enquanto (a > 0)
    escolha (a) {
      caso 0: escreva("zero") pare
      caso contrario: escreva("outro")
    }
    se (a == 0 e nao (b > 5)) escreva(" sim") senao escreva(" não")
    enquanto (verdadeiro) { a++  se (a > 3) pare }
    escreva(" ", a, " ", a > 3)
  }
  funcao troca(inteiro &x, inteiro &y) { inteiro t = x  x = y  y = t }
  funcao inteiro fatorial(inteiro n) { se (n <= 1) retorne 1  retorne n * fatorial(n - 1) }
  funcao inteiro soma(inteiro m[][]) {
    inteiro s = 0
    para (inteiro i = 0; i < 2; i++) para (inteiro j = 0; j < 2; j++) s += m[i][j]
    retorne s
  }
}`,
    ["Ana", "15"],
  );
  assert.equal(out, "Nome: Oi, Ana! 16\n24 3 3.5 4.0\n21 120 8.0 OI\n13 20\nzero sim 4 verdadeiro");
});

test("VisuAlg: variáveis, laços, vetores, procedimentos e funções", async () => {
  const out = await run(
    `algoritmo "teste"
// comentário
var
  nome: caractere
  i, n, maior: inteiro
  media: real
  v: vetor[1..3] de inteiro
  m: vetor[1..2, 1..2] de real
procedimento dobra(var x: inteiro; y: inteiro)
inicio
  x <- x * 2 + y
fimprocedimento
funcao quadrado(x: inteiro): inteiro
inicio
  retorne x ^ 2
fimfuncao
inicio
  Escreva("Nome? ")
  Leia(nome)
  para i de 1 ate 3 faca
    leia(v[i])
    se (v[i] > maior) entao
      maior <- v[i]
    fimse
  fimpara
  media <- (v[1] + v[2] + v[3]) / 3
  escreval("Oi ", nome, " media ", media:5:2, " maior ", maior)
  n <- 3
  dobra(n, 1)
  m[2, 1] <- 1.5
  escreval(n, " ", quadrado(4), " ", 7 div 2, " ", 7 mod 2, " ", 7 / 2, " ", m[2,1], " ", raizq(16))
  repita
    n <- n - 1
  ate n <= 0
  escolha n
    caso 0, 1
      escreva("pouco")
    outrocaso
      escreva("muito")
  fimescolha
  para i de 3 ate 1 passo -1 faca
    escreva(" ", i)
  fimpara
  escreva(" ", compr("casa"), copia("abcdef", 2, 3), maiusc("a"))
fimalgoritmo`,
    ["Bia", "4", "9", "5"],
  );
  assert.equal(out, "Nome? Oi Bia media  6.00 maior 9\n7 16 3 1 3.5 1.5 4\npouco 3 2 1 4bcdA");
});

test("os erros dizem a linha e o que houve, em português", async () => {
  const studio = (body) => `programa {\n  funcao inicio() {\n${body}\n  }\n}`;
  await fails(studio("    escreva(x)"), 3, /"x" não foi declarado/);
  await fails(studio('    inteiro x = "oi"'), 3, /era esperado um valor inteiro/);
  await fails(studio("    inteiro v[2]\n    v[2] = 1"), 4, /posição 2 não existe em "v" \(vai de 0 a 1\)/);
  await fails(studio("    inteiro x\n    leia(x)"), 4, /foi digitado "abc"/, ["abc"]);
  await fails(studio("    escreva(1 / 0)"), 3, /Divisão por zero/);
  await fails(studio("    inteiro a = 1\n    se (a = 1) escreva(1)"), 4, /dois iguais/);
  await fails(studio('    escreva("oi)'), 3, /aspas/);
  await fails("programa {\n  funcao inicio() {\n    inicio()\n  }\n}", 3, /sem parar/);
  await fails("programa {\n  funcao inicio() {\n    escreva(1)\n", 4, /Faltou fechar/);
  await fails('algoritmo "a"\nvar\n  x: inteiro\ninicio\n  x = 2\nfimalgoritmo', 5, /use "<-"/);
  await fails('algoritmo "a"\ninicio\n  se 1 > 0\n    escreva(1)\n  fimse\nfimalgoritmo', 3, /"entao"/);
});
