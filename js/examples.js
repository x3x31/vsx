/**
 * O exemplo que cada linguagem deixa em Local quando é instalada: uma pasta de
 * projeto com um programa curto, pronto para executar e mudar.
 */
export const EXAMPLES = {
  python: {
    folder: "ProjetoExemploPython",
    files: {
      "tabuada.py": `# Mude o programa e toque em Executar
nome = input("Qual é o seu nome? ")
numero = int(input("Tabuada de qual número? "))

print()
print(f"{nome}, esta é a tabuada do {numero}:")
for i in range(1, 11):
    print(f"{numero} x {i} = {numero * i}")
`,
    },
  },
  sql: {
    folder: "ProjetoExemploSQLite",
    files: {
      "alunos.sql": `-- O banco começa vazio a cada execução: crie as tabelas no começo do arquivo
CREATE TABLE aluno (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  turma TEXT,
  nota REAL
);

INSERT INTO aluno (nome, turma, nota) VALUES
  ('Ana', '3A', 9.5),
  ('Bruno', '3A', 7.0),
  ('Carla', '3B', 8.5),
  ('Davi', '3B', 5.5);

-- Quem passou, da maior para a menor nota
SELECT nome, turma, nota FROM aluno WHERE nota >= 6 ORDER BY nota DESC;

-- A média de cada turma
SELECT turma, COUNT(*) AS alunos, AVG(nota) AS media FROM aluno GROUP BY turma;
`,
    },
  },
  typescript: {
    folder: "ProjetoExemploTypeScript",
    files: {
      "media.ts": `// Mude o programa e toque em Executar
interface Aluno {
  nome: string;
  notas: number[];
}

const alunos: Aluno[] = [
  { nome: "Ana", notas: [9, 8, 10] },
  { nome: "Bruno", notas: [6, 5, 7] },
];

function media(notas: number[]): number {
  return notas.reduce((soma, nota) => soma + nota, 0) / notas.length;
}

for (const aluno of alunos) {
  console.log(\`\${aluno.nome}: média \${media(aluno.notas).toFixed(1)}\`);
}
`,
      "contador.tsx": `// React: este arquivo abre como página
import { useState } from "react";
import "./contador.css";

export default function Contador() {
  const [cliques, setCliques] = useState<number>(0);

  return (
    <main>
      <h1>Contador</h1>
      <p>Você clicou {cliques} vezes</p>
      <button onClick={() => setCliques(cliques + 1)}>Clique aqui</button>
    </main>
  );
}
`,
      "contador.css": `main {
  font-family: sans-serif;
  text-align: center;
  padding: 24px;
}

button {
  padding: 12px 20px;
  font-size: 16px;
}
`,
    },
  },
  lua: {
    folder: "ProjetoExemploLua",
    files: {
      "adivinha.lua": `-- Mude o programa e toque em Executar
math.randomseed(os.time())
local segredo = math.random(1, 10)
local tentativas = 0
local palpite

print("Pensei em um número de 1 a 10.")
repeat
  io.write("Seu palpite: ")
  palpite = io.read("n")
  tentativas = tentativas + 1
  if palpite == nil then
    print("Digite um número.")
  elseif palpite < segredo then
    print("É maior.")
  elseif palpite > segredo then
    print("É menor.")
  end
until palpite == segredo

print("Acertou em " .. tentativas .. " tentativa(s)!")
`,
    },
  },
  php: {
    folder: "ProjetoExemploPHP",
    files: {
      "index.php": `<?php
// Mude o programa e toque em Executar
$titulo = "Minha lista de compras";
$itens = ["Arroz" => 6.50, "Feijão" => 8.90, "Café" => 15.00];
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= $titulo ?></title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1><?= $titulo ?></h1>
  <ul>
    <?php foreach ($itens as $nome => $preco): ?>
      <li><?= $nome ?>: R$ <?= number_format($preco, 2, ",", ".") ?></li>
    <?php endforeach; ?>
  </ul>
  <p>Total: R$ <?= number_format(array_sum($itens), 2, ",", ".") ?></p>
</body>
</html>
`,
      "style.css": `body {
  font-family: sans-serif;
  padding: 24px;
}

h1 {
  color: rebeccapurple;
}
`,
    },
  },
  ruby: {
    folder: "ProjetoExemploRuby",
    files: {
      "saudacao.rb": `# Mude o programa e toque em Executar
print "Qual é o seu nome? "
nome = gets.chomp

print "Em que ano você nasceu? "
ano = gets.to_i

idade = Time.now.year - ano
puts "Oi, #{nome}! Você faz #{idade} anos em #{Time.now.year}."

puts "Seu nome de trás para frente: #{nome.reverse.capitalize}"
`,
    },
  },
};
