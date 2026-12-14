<?php
// Todos os laços de repetição do PHP. Mude os valores e toque em Executar.
$frutas = ["maçã", "banana", "uva"];
$notas = ["Ana" => 9.5, "Bruno" => 7.0];

echo "1) for: de 1 a 5\n";
for ($i = 1; $i <= 5; $i++) {
    echo $i, " ";
}

echo "\n\n2) for voltando, de 2 em 2\n";
for ($i = 10; $i >= 0; $i -= 2) {
    echo $i, " ";
}

echo "\n\n3) foreach: cada valor da lista\n";
foreach ($frutas as $fruta) {
    echo "- $fruta\n";
}

echo "\n4) foreach com a chave\n";
foreach ($notas as $nome => $nota) {
    echo "$nome tirou $nota\n";
}

echo "\n5) while: testa antes de repetir\n";
$contador = 3;
while ($contador > 0) {
    echo $contador, "\n";
    $contador--;
}
echo "Já!\n";

echo "\n6) do...while: faz uma vez e depois testa\n";
do {
    $dado = random_int(1, 6);
    echo "O dado deu $dado\n";
} while ($dado !== 6);

echo "\n7) break sai do laço; continue pula para a próxima volta\n";
for ($n = 1; $n <= 100; $n++) {
    if ($n % 2 === 0) {
        continue;
    }
    if ($n > 9) {
        break;
    }
    echo $n, " ";
}

echo "\n\n8) laço dentro de laço: a tabuada do 1 ao 3\n";
for ($a = 1; $a <= 3; $a++) {
    for ($b = 1; $b <= 5; $b++) {
        echo str_pad($a * $b, 4, " ", STR_PAD_LEFT);
    }
    echo "\n";
}

echo "\n9) range e funções que repetem por você\n";
$numeros = range(1, 5);
echo "dobro: ", implode(", ", array_map(fn($n) => $n * 2, $numeros)), "\n";
echo "pares: ", implode(", ", array_filter($numeros, fn($n) => $n % 2 === 0)), "\n";
echo "soma: ", array_sum($numeros), "\n";
