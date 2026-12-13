#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
OUT_DIR="${ROOT_DIR}/dist/craftfolio-${TIMESTAMP}"

echo "Packaging CraftFolio release into ${OUT_DIR}..."
mkdir -p "${OUT_DIR}/backend" "${OUT_DIR}/frontend"

# 1. Backend (exclude dev/test artifacts and local .env)
rsync -a \
  --exclude '.env' \
  --exclude 'node_modules' \
  --exclude 'tests' \
  --exclude 'storage/logs/*.log' \
  --exclude 'storage/app/public/*' \
  --exclude 'database/database.sqlite' \
  "${ROOT_DIR}/backend/" "${OUT_DIR}/backend/"

# 2. Frontend production build
pushd "${ROOT_DIR}/frontend" > /dev/null
npm run build
popd > /dev/null

rsync -a \
  --exclude '.env.local' \
  --exclude 'node_modules' \
  "${ROOT_DIR}/frontend/" "${OUT_DIR}/frontend/"

cp "${ROOT_DIR}/docs/08-CPANEL-DEPLOYMENT.md" "${OUT_DIR}/DEPLOYMENT.md"

echo "Release packaged at ${OUT_DIR}"
