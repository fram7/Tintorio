import { TAU, azar, caja, circulo } from './trazos';
import { humo } from './moviles';

const SOMBRA = 'rgba(20,30,20,.32)', TONOS = ['#d8581f', '#f0a040', '#b8421a'];
const granos = (g, x, y, w, h, n, s) => { for (let k = 0; k < n; k++) { g.save(); g.translate(x + 5 + azar(k, 1, s) * (w - 10), y + 4 + azar(k, 2, s) * (h - 8)); g.rotate(azar(k, 3, s) * 3); g.fillStyle = TONOS[k % 3]; g.beginPath(); g.ellipse(0, 0, 4.4, 3, 0, 0, TAU); g.fill(); g.restore(); } };
const llama = (g, x, y, s) => { for (const [k, c] of [[1, '#e2572b'], [0.62, '#ffb52e'], [0.3, '#fff0a8']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 15 * s * k); g.quadraticCurveTo(x + 9 * s * k, y - 3 * s * k, x, y + 5 * s * k); g.quadraticCurveTo(x - 9 * s * k, y - 3 * s * k, x, y - 15 * s * k); g.fill(); } };
const boca = (g, x, y, r, aro) => { circulo(g, x, y, r + 4, '#2b3338'); circulo(g, x, y - 1, r + 1.5, aro); circulo(g, x, y, r - 1, '#1d2529'); };
const helice = (n, color) => (g, L) => { const c = L / 2; for (let k = 0; k < n; k++) { g.save(); g.translate(c, c); g.rotate(k * TAU / n); g.fillStyle = color; g.beginPath(); g.ellipse(0, -c * 0.52, c * 0.24, c * 0.44, 0.5, 0, TAU); g.fill(); g.restore(); } circulo(g, c, c, c * 0.2, '#2b3338'); circulo(g, c, c, c * 0.1, '#dfe8ea'); };

// Cuarto de ladrillo con hornilla de leña: el aire caliente sube por las bandejas.
function deLena(g) {
  caja(g, 11, 15, 174, 170, 6, SOMBRA); caja(g, 5, 5, 176, 176, 6, '#6b2c1a'); caja(g, 7, 6, 172, 172, 5, '#d9b897');
  for (let j = 0; j < 15; j++) for (let i = -1; i < 8; i++) { const x = 8 + i * 24 + (j % 2) * 12, a = Math.max(8, x), b = Math.min(178, x + 22); if (b > a + 3) { caja(g, a, 8 + j * 11.3, b - a, 9.5, 1, ['#b9512f', '#a84527', '#c65f3a'][Math.floor(azar(i, j, 9) * 3)]); } }
  for (const x of [17, 96]) { caja(g, x, 17, 74, 96, 4, '#4a2f1a'); caja(g, x + 2, 18, 70, 92, 3, '#b67d43'); caja(g, x + 7, 24, 60, 80, 2, '#5a2408'); granos(g, x + 7, 24, 60, 80, 78, x); }
  // Hornilla y leña.
  caja(g, 20, 126, 70, 46, 6, '#33241a'); caja(g, 25, 131, 60, 37, 4, '#120b07'); for (const [x, s] of [[38, 1.2], [55, 1.5], [72, 1.1]]) llama(g, x, 160, s);
  for (const [x, y] of [[104, 134], [116, 146], [104, 158]]) { caja(g, x, y, 56, 12, 5, '#3f2615'); caja(g, x + 1, y + 1, 54, 8, 4, '#8f5f31'); circulo(g, x + 52, y + 5.5, 5, '#d9ab70'); circulo(g, x + 52, y + 5.5, 2, '#a9743f'); }
}
// Tambor de lámina con quemador de gas y un ventilador que sopla.
function tambor(g) {
  caja(g, 11, 15, 174, 170, 10, SOMBRA); caja(g, 5, 5, 178, 177, 10, '#174564'); caja(g, 7, 6, 174, 172, 9, '#3d86b5'); caja(g, 14, 9, 160, 4, 2, '#9fd4ee');
  caja(g, 14, 24, 160, 88, 20, '#2b3338'); caja(g, 17, 26, 154, 82, 18, '#c3cdd1'); caja(g, 24, 30, 140, 7, 3, '#f1f5f5');
  caja(g, 32, 44, 124, 46, 6, '#2b3338'); caja(g, 35, 47, 118, 40, 4, '#5a2408'); granos(g, 35, 47, 118, 40, 74, 83);
  for (const x of [62, 94, 126]) caja(g, x - 2, 44, 4, 46, 1, '#c3cdd1'); for (const x of [23, 158]) caja(g, x, 27, 7, 80, 2, '#7d888d');
  boca(g, 50, 146, 22, '#c3cdd1');
  caja(g, 88, 124, 50, 44, 6, '#7c1f18'); caja(g, 93, 129, 40, 34, 4, '#1d1210'); for (const x of [102, 113, 124]) llama(g, x, 156, 1);
  circulo(g, 158, 147, 17, '#6d3a10'); circulo(g, 158, 146, 14.5, '#f2a03a'); circulo(g, 158, 146, 6, '#6d3a10'); caja(g, 136, 143, 8, 6, 2, '#6d3a10');
}
// Dos tambores a la vez, aire caliente por ductos y tablero que cuida la temperatura.
function doble(g) {
  caja(g, 11, 15, 174, 170, 12, SOMBRA); caja(g, 5, 5, 178, 177, 12, '#7b8a90'); caja(g, 7, 6, 174, 172, 11, '#eef3f3');
  caja(g, 158, 20, 15, 112, 7, '#2b3338'); caja(g, 160, 22, 10, 108, 5, '#e08a3a'); caja(g, 162, 24, 3, 104, 1, '#ffc489');
  for (const y of [15, 70]) {
    caja(g, 148, y + 16, 18, 14, 3, '#2b3338'); caja(g, 148, y + 18, 16, 9, 2, '#e08a3a');
    caja(g, 13, y, 140, 50, 24, '#2b3338'); caja(g, 15.5, y + 2, 135, 44, 22, '#aebbc0'); caja(g, 28, y + 5, 110, 4, 2, '#f4f8f8');
    caja(g, 30, y + 13, 106, 26, 12, '#2b3338'); caja(g, 32, y + 15, 102, 22, 10, '#5a2408'); granos(g, 32, y + 15, 102, 22, 46, y);
    for (const x of [58, 84, 110]) caja(g, x - 1.5, y + 13, 3, 26, 1, '#dfe8ea');
  }
  boca(g, 48, 150, 21, '#e08a3a'); caja(g, 70, 143, 16, 14, 3, '#2b3338'); caja(g, 70, 145, 18, 9, 2, '#e08a3a');
  caja(g, 88, 129, 84, 44, 7, '#2b3338'); caja(g, 93, 134, 50, 34, 4, '#123f3a'); curva(g, '#3fae8f');
  for (const [y, c] of [[139, '#57c26a'], [151, '#f2b632'], [163, '#c8352b']]) circulo(g, 157, y, 4.6, c);
}
const curva = (g, c) => { g.strokeStyle = c; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(98, 161); g.quadraticCurveTo(108, 140, 120, 146); g.quadraticCurveTo(130, 152, 138, 140); g.stroke(); };
/** @type {import("./trazos").Diseno} */
export const secadora = {
  lado: 3, estados: ['lleno'],
  dibuja(g, nivel) { [deLena, tambor, doble][nivel](g); },
  mueve: (nivel) => humo(...[[80, 122], [153, 142], [161, 30]][nivel], 2),
  gira: (nivel) => nivel ? { x: [0, 50, 48][nivel], y: [0, 146, 150][nivel], lado: 40, dibuja: (g) => helice(nivel === 1 ? 4 : 6, nivel === 1 ? '#9fd4ee' : '#dfe8ea')(g, 40) } : null,
  brilla: (g, nivel) => { if (nivel === 0) for (const [x, s] of [[38, 1.6], [55, 1.9], [72, 1.5]]) llama(g, x, 160, s); else if (nivel === 1) for (const x of [102, 113, 124]) llama(g, x, 156, 1.4); else { curva(g, '#8dffd0'); circulo(g, 157, 139, 5, '#a5ffb0'); } },
};
