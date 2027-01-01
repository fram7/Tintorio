#!/bin/bash
# Publica una versión en la página del juego. SOLO con permiso explícito de Francisco para ESA versión.
#   bash herramientas/publicar.sh 0.8.1 --ensayo   revisa y arma todo, sin subir nada
#   bash herramientas/publicar.sh 0.8.1            además la sube
set -euo pipefail
cd "$(dirname "$0")/.."; v="${1:?Falta la versión, por ejemplo 0.8.1}"
[ "$(node -p "require('./package.json').version")" = "$v" ] || { echo "package.json no dice $v"; exit 1; }
npx tsc --noEmit && npx vitest run --silent
npm run publico --silent
cp src/servidor/reporte.js publico/_worker.js
node herramientas/privados.mjs
rm -f publicar/tintorio-publico.zip; (cd publico && zip -qr ../publicar/tintorio-publico.zip .)
[ "${2:-}" = "--ensayo" ] && { echo "Ensayo listo: no se subió nada."; exit 0; }
# Desde una carpeta vacía, para que Wrangler no tome la configuración ni el git de aquí.
P="$PWD/publico"; (cd "$(mktemp -d)" && WRANGLER_SEND_METRICS=false npx -y wrangler pages deploy "$P" --project-name tintorio --branch main --commit-dirty=true < /dev/null | tail -3)
node herramientas/publica.mjs
echo "Falta subir a GitHub: git add -A, commit, git tag -a v$v -m v$v, push --follow-tags origin main."
