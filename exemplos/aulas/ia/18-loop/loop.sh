#!/usr/bin/env bash
# o laço: uma tarefa por volta, até
# acabar ou chegar ao limite
set -euo pipefail
LIMITE=10

for i in $(seq 1 "$LIMITE"); do
  # acabou? nenhuma tarefa aberta
  if ! grep -q -- "- \[ \]" \
    specs/tarefas.md; then
    echo "Pronto em $((i - 1)) voltas"
    exit 0
  fi
  # um agente novo, sem conversa
  opencode run --agent build \
    --auto --archived \
    "$(cat prompt.md)"
  # a verificação de fora
  if saida=$(npm test --silent 2>&1)
  then
    git add -A
    git commit -qm "Loop: volta $i"
  else
    # desfaz a volta: volta ao último
    # commit e anota o porquê
    git reset -q --hard
    git clean -fdq
    {
      echo "- volta $i: testes ✘"
      echo "$saida" | tail -n 3
    } >> specs/progresso.md
    git commit -qam "Loop: volta $i ✘"
  fi
done
echo "Limite de $LIMITE voltas"
exit 1
