<?php
// Todas as formas de decidir em PHP. Mude os valores e toque em Executar.

echo "Digite uma nota de 0 a 10: ";
$nota = (float) str_replace(",", ".", trim(fgets(STDIN)));
$faltas = 4;
$dia = "sexta";

// 1) if: só faz algo se a condição for verdadeira
if ($nota == 10) {
    echo "Nota máxima!\n";
}

// 2) if / else: um caminho ou o outro
if ($nota >= 6) {
    echo "Aprovado\n";
} else {
    echo "Não aprovado\n";
}

// 3) elseif: vários caminhos, e só o primeiro verdadeiro acontece
if ($nota < 0 || $nota > 10) {
    echo "Essa nota não existe\n";
} elseif ($nota >= 9) {
    echo "Conceito A\n";
} elseif ($nota >= 7) {
    echo "Conceito B\n";
} else {
    echo "Conceito C\n";
}

// 4) if dentro de if
if ($nota >= 6) {
    if ($faltas <= 10) {
        echo "Passou por nota e por frequência\n";
    } else {
        echo "A nota é boa, mas há faltas demais\n";
    }
}

// 5) && (e), || (ou) e ! (não) juntam condições
$entregou = true;
if ($nota >= 5 && $nota < 6 && $entregou) {
    echo "O trabalho extra pode completar a nota\n";
}
if (!$entregou || $faltas > 10) {
    echo "Fale com o professor\n";
}

// 6) ternário: um if numa linha só
$situacao = $nota >= 6 ? "aprovado" : "em recuperação";
echo "Situação: $situacao\n";

// 7) ?? usa o segundo valor quando o primeiro não existe
$aluno = ["nome" => "Ana"];
echo "Olá, ", $aluno["apelido"] ?? $aluno["nome"], "\n";

// 8) === compara valor e tipo; == converte antes de comparar
echo '5 == "5": ', 5 == "5" ? "verdadeiro" : "falso", "\n";
echo '5 === "5": ', 5 === "5" ? "verdadeiro" : "falso", "\n";

// 9) switch: escolhe pelo valor
switch ($dia) {
    case "segunda":
        echo "Começo da semana\n";
        break; // sem o break, o programa continua no próximo case
    case "terça":
    case "quarta":
    case "quinta":
        echo "Meio da semana\n";
        break;
    case "sexta":
        echo "Último dia de aula\n";
        break;
    default:
        echo "Não é dia de aula\n";
}

// 10) match: como o switch, mas devolve um valor e não precisa de break
$frequencia = match (true) {
    $faltas === 0 => "perfeita",
    $faltas <= 5 => "boa",
    default => "baixa",
};
echo "Frequência: $frequencia\n";
