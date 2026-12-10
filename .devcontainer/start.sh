#!/usr/bin/env bash
# Roda a cada vez que o Codespace liga: atualiza o vsx, sobe a ponte e deixa a
# porta 4173 pública, para o vsx no GitHub Pages alcançá-la. Porta pública não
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

# O Codespace encerra o que este script deixa rodando quando ele termina:
# setsid solta a ponte (e o ajuste da porta) numa sessão própria.
if ! curl -s -o /dev/null "http://127.0.0.1:${PORT}/api/bridge/ping"; then
  setsid nohup node server/index.js >>"$LOG" 2>&1 </dev/null &
  echo "vsx: ponte iniciada (log em $LOG)"
fi

setsid nohup bash .devcontainer/public-port.sh "$PORT" >>"$LOG" 2>&1 </dev/null &
