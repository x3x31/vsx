#!/usr/bin/env bash
# Roda a cada vez que o Codespace liga: sobe a ponte do vsx e deixa a porta
# 4173 pública, para o vsx no GitHub Pages alcançá-la. Porta pública não
# significa aberta: a ponte só atende o dono do Codespace (token do GitHub).
set -euo pipefail
cd "$(dirname "$0")/.."

PORT=4173
LOG=/tmp/vsx.log

# `start.sh restart` reinicia a ponte e o OpenCode
if [ "${1:-}" = "restart" ]; then
  pkill -f "node server/index.js" 2>/dev/null || true
  pkill -f "opencode serve" 2>/dev/null || true
  sleep 1
fi

# O Codespace guarda a cópia do vsx do dia em que foi criado: traz a mais nova.
# Se não der (sem rede, cópia alterada), segue com a que já tem.
if git diff --quiet 2>/dev/null; then
  timeout 30 git pull --ff-only -q >>"$LOG" 2>&1 \
    || echo "vsx: não consegui atualizar; seguindo com a versão atual" >>"$LOG"
fi

if ! curl -s -o /dev/null "http://127.0.0.1:${PORT}/api/bridge/ping"; then
  nohup node server/index.js >>"$LOG" 2>&1 &
  echo "vsx: ponte iniciada (log em $LOG)"
fi

(
  for _ in $(seq 1 30); do
    if gh codespace ports visibility "${PORT}:public" -c "$CODESPACE_NAME" >/dev/null 2>&1; then
      echo "vsx: porta ${PORT} pública" >>"$LOG"
      exit 0
    fi
    sleep 2
  done
  echo "vsx: não consegui tornar a porta ${PORT} pública; faça isso na aba Ports" >>"$LOG"
) &
