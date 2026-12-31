#!/bin/bash
# Revisa todo y resume en pocas líneas: tipos, pruebas, las cuatro fincas con la guía y datos privados. npm run revisar
#   npm run revisar -- rapido   solo tipos y pruebas
cd "$(dirname "$0")/.." || exit 1
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT; mal=0
npx tsc --noEmit >"$T/tipos" 2>&1 & t=$!
p=(); for i in 1 2 3; do npx vitest run --shard="$i/3" </dev/null >"$T/pruebas$i" 2>&1 & p+=($!); done
if wait $t; then echo "bien  tipos"; else mal=1; echo "MAL   tipos"; head -15 "$T/tipos"; fi
fallo=0; for x in "${p[@]}"; do wait "$x" || fallo=1; done
suma=$(sed 's/\x1b\[[0-9;]*m//g' "$T"/pruebas? | grep -E '^ +Tests ' | grep -oE '[0-9]+ passed' | awk '{s+=$1} END {print s+0}')
if [ $fallo = 0 ]; then echo "bien  pruebas: $suma"; else mal=1; echo "MAL   pruebas ($suma pasaron)"; sed 's/\x1b\[[0-9;]*m//g' "$T"/pruebas? | grep -E 'FAIL|Error:|❯ tests' | sort -u | cut -c1-220 | head -20; fi
if [ "${1:-}" != rapido ]; then
  # Después de las pruebas, no a la vez: con el equipo ocupado, las que juegan fincas completas se pasan de tiempo.
  node herramientas/fincas.mjs >"$T/fincas" 2>&1; f=$?; n=$(grep -c '^bien' "$T/fincas")
  if [ $f = 0 ]; then echo "bien  fincas y guía: $n páginas"; else mal=1; echo "MAL   fincas y guía"; grep -v '^bien' "$T/fincas" | cut -c1-220 | head -20; fi
  if node herramientas/privados.mjs >"$T/privados" 2>&1; then echo "bien  sin datos privados"; else mal=1; echo "MAL   datos privados"; head -10 "$T/privados"; fi
fi
exit $mal
