// Aula 15 · RAG: buscar antes de
// responder. Cada texto vira um
// vetor; parecidos = vetores próximos

const trechos = [
  "Prova de matemática no dia 3.",
  "Recuperação: nota mínima 5.",
  "A biblioteca abre às 8 horas.",
];

// as palavras, sem pontuação
function palavras(texto: string) {
  return texto
    .toLowerCase()
    .replace(/[.,:?]/g, "")
    .split(" ")
    .filter((p) => p.length > 2);
}

// o vetor: palavra → quantas vezes
function vetor(texto: string) {
  const v = new Map<string, number>();
  for (const p of palavras(texto)) {
    v.set(p, (v.get(p) ?? 0) + 1);
  }
  return v;
}

type Vetor = Map<string, number>;

// o tamanho do vetor
function norma(v: Vetor) {
  let soma = 0;
  for (const n of v.values()) {
    soma += n * n;
  }
  return Math.sqrt(soma);
}

// cosseno: 1 = mesma direção,
// 0 = nenhuma palavra em comum
function cosseno(a: Vetor, b: Vetor) {
  let produto = 0;
  for (const [p, n] of a) {
    produto += n * (b.get(p) ?? 0);
  }
  const n = norma(a) * norma(b);
  return produto / n;
}

// busca o trecho mais parecido
function buscar(pergunta: string) {
  const q = vetor(pergunta);
  let melhor = { texto: "", nota: 0 };
  for (const texto of trechos) {
    const v = vetor(texto);
    const nota = cosseno(q, v);
    if (nota > melhor.nota) {
      melhor = { texto, nota };
    }
  }
  return melhor;
}

// o prompt aumentado: o trecho
// achado vai junto com a pergunta
function aumentar(
  p: string, t: string,
) {
  return "Use só o trecho abaixo.\n" +
    `Trecho: ${t}\n` +
    `Pergunta: ${p}`;
}

const MINIMO = 0.3;
const perguntas = [
  "Qual a nota da recuperação?",
  "Quando é o exame?",
];
for (const p of perguntas) {
  const m = buscar(p);
  const nota = m.nota.toFixed(2);
  console.log(`Busca: ${nota}`);
  if (m.nota < MINIMO) {
    console.log("Sem trecho: não sei.");
    continue;
  }
  console.log(aumentar(p, m.texto));
}
