# Graba todas las tomas. Necesita el juego encendido (npm run dev) y playwright-core.
cd "$(dirname "$0")/.."
for g in "inicio lavado escala variedades procesos" "mejora tiendas despacho visita valle" "cauca huila sierra mapa1 mapa2" "mapa3 casa adentro mascotas final"; do for t in $g; do node captura/grabar.mjs $t 2>&1 | grep -E "listo|Error|ERR|cabe|sitio" & done; wait; done
