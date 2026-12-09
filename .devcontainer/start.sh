#!/usr/bin/env bash
# Roda a cada vez que o Codespace liga: sobe a ponte do vsx e deixa a porta
# 4173 pública, para o vsx no GitHub Pages alcançá-la. Porta pública não
# significa aberta: a ponte só atende o dono do Codespace (token do GitHub).
set -euo pipefail
cd "$(dirname "$0")/.."

PORT=4173
LOG=/tmp/vsx.log

# `start.sh restart` reinicia a ponte e o OpenCode (por exemplo, depois do
# `opencode auth login`, para o OpenCode ler a conta nova)
if [ "${1:-}" = "restart" ]; then
  pkill -f "node server/index.js" 2>/dev/null || true
  pkill -f "opencode serve" 2>/dev/null || true
  sleep 1
fi

if ! curl -s -o /dev/null "http://127.0.0.1:${PORT}/api/bridge/whoami"; then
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
