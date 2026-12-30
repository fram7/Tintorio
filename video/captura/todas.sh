# Graba todas las tomas. Necesita el juego encendido (npm run dev) y playwright-core.
cd "$(dirname "$0")/.."
for g in "gancho armado camino" "variedades procesos niveles" "valle cauca huila" "sierra casa final"; do for t in $g; do node captura/grabar.mjs $t 2>&1 | grep -E "listo|Error|ERR|cabe|sitio" & done; wait; done
