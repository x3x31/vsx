#!/usr/bin/env bash
# Torna pública a porta da ponte (o vsx no GitHub Pages precisa alcançá-la).
# Tenta por um minuto: logo depois de ligar, o Codespace pode ainda não aceitar.
PORT="${1:-4173}"
for _ in $(seq 1 30); do
  if output=$(gh codespace ports visibility "${PORT}:public" -c "$CODESPACE_NAME" 2>&1); then
    echo "vsx: porta ${PORT} pública"
    exit 0
  fi
  sleep 2
done
echo "vsx: não consegui tornar a porta ${PORT} pública: ${output}"
exit 1
