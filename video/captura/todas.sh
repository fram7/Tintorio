# Graba todas las tomas. Necesita el juego encendido (npm run dev) y playwright-core.
cd "$(dirname "$0")/.."
for g in "inicio lavado escala variedades" "procesos mejora niveles tiendas" "valle cauca huila sierra" "casa mascotas final"; do for t in $g; do node captura/grabar.mjs $t 2>&1 | grep -E "listo|Error|ERR|cabe|sitio" & done; wait; done
