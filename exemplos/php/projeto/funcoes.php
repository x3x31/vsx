<?php
// As contas do boletim, separadas para usar em outras páginas.

function media(array $notas): float
{
    return array_sum($notas) / count($notas);
}

function situacao(float $media): string
{
    return match (true) {
        $media >= 6 => "Aprovado",
        $media >= 4 => "Recuperação",
        default => "Reprovado",
    };
}
