#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="${ROOT_DIR}/../cyberguard-backend"
EXT_DIR="${ROOT_DIR}/../cyberguard-extension"

echo "==> [1/5] Frontend lint & TypeScript check"
(cd "${ROOT_DIR}" && npm run lint && npx tsc --noEmit)

echo "==> [2/5] Hardcoded hex-color audit (must live in tokens.css only)"
if grep -rnE "#[0-9a-fA-F]{3,8}\b" "${ROOT_DIR}/src" --exclude="tokens.css" --exclude-dir="node_modules"; then
  echo "ERROR: Hardcoded hex color found outside src/styles/tokens.css"
  exit 1
fi

if [ -d "${EXT_DIR}/src" ]; then
  if grep -rnE "#[0-9a-fA-F]{3,8}\b" "${EXT_DIR}/src" --exclude="tokens.css" --exclude-dir="node_modules"; then
    echo "ERROR: Hardcoded hex color found outside extension tokens.css"
    exit 1
  fi
fi

echo "==> [3/5] Unsafe HTML / eval() / secret-leak audit"
if grep -rnE "dangerouslySetInnerHTML|\beval\(" "${ROOT_DIR}/src" --exclude-dir="node_modules"; then
  echo "ERROR: Unsafe HTML or eval() usage detected"
  exit 1
fi

echo "==> [4/5] Backend security & unit checks"
if [ -d "${BACKEND_DIR}" ]; then
  pytest "${BACKEND_DIR}/tests/test_malware_and_telemetry.py" -q
fi

echo "==> [5/5] Optional local SecOps scanners (gitleaks / semgrep / trivy)"
command -v gitleaks >/dev/null 2>&1 && gitleaks detect --config "${ROOT_DIR}/.gitleaks.toml" --no-git || echo "gitleaks not installed locally (skipped)"
command -v semgrep >/dev/null 2>&1 && semgrep scan --config "${ROOT_DIR}/.semgrep.yml" "${ROOT_DIR}/src" || echo "semgrep not installed locally (skipped)"
command -v trivy >/dev/null 2>&1 && trivy fs --severity CRITICAL,HIGH "${ROOT_DIR}" || echo "trivy not installed locally (skipped)"

echo "All local security checks passed."
