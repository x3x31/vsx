<?php
// Boletim da turma: o PHP monta a página. As contas ficam em funcoes.php.
require "funcoes.php";

$turma = [
    "Ana" => [9, 8.5, 10],
    "Bruno" => [6, 5.5, 7],
    "Carla" => [3, 4, 2.5],
];
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Boletim</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Boletim</h1>
  <table>
    <tr><th>Aluno</th><th>Média</th><th>Situação</th></tr>
    <?php foreach ($turma as $nome => $notas): ?>
      <?php $media = media($notas); ?>
      <tr>
        <td><?= htmlspecialchars($nome) ?></td>
        <td><?= number_format($media, 1, ",") ?></td>
        <td class="<?= $media >= 6 ? "bom" : "ruim" ?>"><?= situacao($media) ?></td>
      </tr>
    <?php endforeach; ?>
  </table>

  <?php if (media(array_map("media", $turma)) >= 6): ?>
    <p>A turma está acima da média.</p>
  <?php else: ?>
    <p>A turma precisa de reforço.</p>
  <?php endif; ?>
</body>
</html>
