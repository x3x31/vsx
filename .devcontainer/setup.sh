#!/usr/bin/env bash
# Roda uma vez, quando o Codespace é criado: instala o OpenCode.
set -euo pipefail

OPENCODE_VERSION="${OPENCODE_VERSION:-2.1.3}"

if ! command -v opencode >/dev/null 2>&1; then
  npm install --global "@opencode/cli@${OPENCODE_VERSION}" \
    || sudo npm install --global "@opencode/cli@${OPENCODE_VERSION}"
fi

echo "OpenCode $(opencode --version) · Node $(node --version) · $(git --version)"
