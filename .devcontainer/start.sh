#!/usr/bin/env bash
# Roda a cada vez que o Codespace liga: atualiza o vsx, sobe a ponte e deixa a
# porta 4173 pública, para o vsx no GitHub Pages alcançá-la. Porta pública não
# significa aberta: a ponte só atende o dono do Codespace (token do GitHub).
set -uo pipefail
cd "$(dirname "$0")/.."

PORT=4173
LOG=/tmp/vsx.log
log() { echo "$(date +%T) vsx: $*" | tee -a "$LOG"; }

# `start.sh restart` reinicia a ponte e o OpenCode
if [ "${1:-}" = "restart" ]; then
  pkill -f "server/index[.]js" 2>/dev/null || true
  pkill -f "opencode serve" 2>/dev/null || true
  sleep 1
fi

# O Codespace guarda a cópia do vsx do dia em que foi criado: traz a mais nova.
# Se não der (sem rede, cópia alterada), segue com a que já tem.
if git diff --quiet 2>/dev/null; then
  timeout 30 git pull --ff-only -q >>"$LOG" 2>&1 || log "não consegui atualizar; seguindo com a versão atual"
fi

# O node da imagem padrão vem do nvm e pode não estar no PATH deste script.
NODE="$(command -v node || true)"
for candidate in "$HOME/nvm/current/bin/node" /usr/local/share/nvm/current/bin/node; do
  [ -n "$NODE" ] && break
  [ -x "$candidate" ] && NODE="$candidate"
done
if [ -z "$NODE" ]; then
  log "node não encontrado; a ponte não pode subir"
  exit 1
fi

# O Codespace encerra o que este script deixa rodando quando ele termina:
# a ponte e o ajuste da porta rodam soltos, numa sessão própria.
if ! curl -s -o /dev/null "http://127.0.0.1:${PORT}/api/bridge/ping"; then
  nohup setsid bash -c "exec '$NODE' server/index.js >>'$LOG' 2>&1 </dev/null" >/dev/null 2>&1 &
  log "ponte iniciada com $NODE (log em $LOG)"
fi
# vigia que mantém a porta pública (um só, mesmo depois de vários inícios)
if ! pgrep -f "public-port[.]sh" >/dev/null; then
  nohup setsid bash .devcontainer/public-port.sh "$PORT" >>"$LOG" 2>&1 </dev/null &
fi

for _ in $(seq 1 15); do
  if curl -s -o /dev/null "http://127.0.0.1:${PORT}/api/bridge/ping"; then
    log "ponte respondendo na porta $PORT"
    exit 0
  fi
  sleep 1
done
log "a ponte não respondeu 15 s depois de subir"
