import { TAU, caja, circulo } from './trazos';

// Movimientos que se repiten en varias máquinas. Todo se dibuja en las medidas de la máquina.
const onda = (t, cada, fase = 0) => Math.sin((t / cada + fase) * TAU);
/** Va de 0 a 1 y vuelve a empezar. */
const vuelta = (t, cada, fase = 0) => (((t / cada + fase) % 1) + 1) % 1;
/** Aparece y desaparece en las puntas del recorrido. */
const asoma = (u, borde = 0.15) => Math.max(0, Math.min(1, u / borde, (1 - u) / borde));
/** Avanza a trancos: camina la primera parte y espera el resto. */
const tranco = (t, cada, camina = 0.4) => { const n = Math.floor(t / cada), u = Math.min(1, (t / cada - n) / camina); return n + u * u * (3 - 2 * u); };
/** Baja, aprieta y sube mientras lo demás espera. */
const golpe = (t, cada) => { const u = vuelta(t, cada); return u < 0.42 ? 0 : Math.sin(Math.min(1, (u - 0.42) / 0.5) * Math.PI); };

const grano = (g, x, y, color) => { g.save(); g.translate(x, y); g.rotate(0.5); g.fillStyle = 'rgba(40,30,15,.7)'; g.beginPath(); g.ellipse(0, 0.6, 4.4, 3.2, 0, 0, TAU); g.fill(); g.fillStyle = color; g.beginPath(); g.ellipse(0, 0, 3.6, 2.5, 0, 0, TAU); g.fill(); g.restore(); };
/** Granos que pasan de un sitio a otro. @returns {import('./trazos').Movil[]} */
export const caen = (x, y, dx, dy, colores, cada = 0.9) => colores.map((c, k) => ({
  x: x - 6, y: y - 6, ancho: 12, alto: 12, dibuja: (g) => grano(g, x, y, c), oculto: true,
  como: (t) => { const u = vuelta(t, cada, k / colores.length); return { x: dx * u + (k % 2 ? 3 : -3), y: dy * u * u, gira: u * 5, alfa: asoma(u) }; },
}));
/** Burbujas que crecen y se revientan. @returns {import('./trazos').Movil[]} */
export const burbujas = (sitios, color = '#fff7de', cada = 1.9) => sitios.map(([x, y, r], k) => ({
  x: x - r - 2, y: y - r - 2, ancho: r * 2 + 4, alto: r * 2 + 4, oculto: true,
  dibuja: (g) => { g.strokeStyle = color; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); circulo(g, x - r * 0.35, y - r * 0.35, r * 0.22, color); },
  como: (t) => { const u = vuelta(t, cada + (k % 3) * 0.35, k * 0.37); return { escala: 0.35 + u * 0.9, y: -u * 3, alfa: asoma(u, 0.22) }; },
}));
/** Humo que sube y se deshace. @returns {import('./trazos').Movil[]} */
export const humo = (x, y, cuantos = 3) => Array.from({ length: cuantos }, (_, k) => ({
  x: x - 11, y: y - 11, ancho: 22, alto: 22, oculto: true, dibuja: (g) => { circulo(g, x - 2, y + 1, 7, 'rgba(245,240,230,.9)'); circulo(g, x + 4, y - 2, 6, 'rgba(255,252,244,.9)'); },
  como: (t) => { const u = vuelta(t, 2.7, k / cuantos); return { x: 16 * u + onda(t, 2.4, k) * 2, y: -46 * u, escala: 0.5 + u * 1.3, alfa: 0.55 * asoma(u, 0.25) }; },
}));
/** Las bolsas de una línea: avanzan a trancos, entran por un lado y salen por el otro. @returns {import('./trazos').Movil[]} */
export const enFila = (cuantas, paso, x, y, ancho, alto, dibuja, cada = 1.3) => Array.from({ length: cuantas }, (_, k) => ({
  x: x - 1, y: y - 1, ancho: ancho + 5, alto: alto + 5, pose: { x: k * paso }, dibuja: (g) => dibuja(g, k),
  como: (t) => { const largo = cuantas * paso, u = (((k * paso + tranco(t, cada) * paso) + paso / 2) % largo) / largo; return { x: u * largo - paso / 2, alfa: asoma(u, 0.12) }; },
}));
/** Las manos de alguien sentado a la mesa: van y vienen sobre el café. @returns {import('./trazos').Movil[]} */
export const manos = (x, y, mira, fase = 0) => [-1, 1].map((s) => ({
  x: Math.min(x + s * 11, x + s * 5) - 6, y: mira > 0 ? y + 9 : y - 31, ancho: 18, alto: 22, eje: [x + s * 10, y + mira * 11],
  dibuja: (g) => { const p = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + s * 10, y + mira * 13); g.lineTo(x + s * 7, y + mira * 26); g.stroke(); }; p('#7a4b2c', 6.6); p('#b87a50', 4.6); },
  como: (t) => ({ gira: onda(t, 1.1 + s * 0.13, fase + s * 0.25) * 0.42, y: mira * onda(t, 0.9, fase + s * 0.3) * 2.4 }),
}));
/** Una prensa que baja sobre la bolsa cuando la línea se detiene. */
export const baja = (t, cada = 1.3, cuanto = 6) => golpe(t, cada) * cuanto;
export { asoma, onda, tranco, vuelta, caja, circulo };
