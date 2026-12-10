#!/usr/bin/env bash
# Mantém pública a porta da ponte: o vsx no GitHub Pages precisa alcançá-la.
# O Codespace às vezes volta a porta para privada alguns minutos depois; por
# isso este script fica de vigia enquanto o Codespace estiver ligado e corrige.
# Pública não significa aberta: a ponte só atende o dono do Codespace.
PORT="${1:-4173}"
last=""
while true; do
  visibility=$(gh codespace ports -c "$CODESPACE_NAME" --json sourcePort,visibility \
    -q ".[] | select(.sourcePort == ${PORT}) | .visibility" 2>/dev/null)
  if [ "$visibility" != "public" ]; then
    if output=$(gh codespace ports visibility "${PORT}:public" -c "$CODESPACE_NAME" 2>&1); then
      echo "$(date +%T) vsx: porta ${PORT} pública (estava: ${visibility:-sem informação})"
      last=""
    elif [ "$output" != "$last" ]; then
      echo "$(date +%T) vsx: não consegui tornar a porta ${PORT} pública: ${output}"
      last="$output"
    fi
  fi
  sleep 15
done
