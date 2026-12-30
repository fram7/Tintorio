import { TAU, azar, caja, circulo } from './trazos';
import { manos, vuelta, asoma } from './moviles';

const TONOS = ['#a9c08d', '#c9b26a', '#b98a5a'];
const persona = (g, x, y, ropa, _mira, tela) => {
  circulo(g, x + 2, y + 3, 15, 'rgba(30,20,10,.3)'); caja(g, x - 15, y - 7, 30, 15, 7, ropa);
  circulo(g, x, y, 12.4, '#8a6a3b'); circulo(g, x, y - 0.6, 11.4, '#f5e8c6'); circulo(g, x, y - 0.6, 6.6, tela); circulo(g, x, y - 1, 5.4, '#fff7de');
};
const grano = (g, x, y, k, malo) => { g.save(); g.translate(x, y); g.rotate(k); g.fillStyle = malo ? '#4a3426' : TONOS[k % 3]; g.beginPath(); g.ellipse(0, 0, 3.9, 2.7, 0, 0, TAU); g.fill(); g.restore(); };
const luz = (g, x, y, r) => { circulo(g, x, y, r, 'rgba(255,240,170,.45)'); circulo(g, x, y, 5.4, '#7a4e08'); circulo(g, x, y, 4, '#f2b632'); circulo(g, x, y, 2, '#fffbe0'); };

// Tablón rústico sobre tierra.
function rustica(g) {
  caja(g, 8, 12, 112, 112, 8, 'rgba(20,30,20,.3)'); caja(g, 5, 5, 112, 113, 9, '#7d6236'); caja(g, 7, 7, 108, 108, 8, '#b08a55');
  for (let k = 0; k < 24; k++) { g.fillStyle = k % 2 ? '#c39d67' : '#99743f'; g.beginPath(); g.ellipse(14 + azar(k, 1, 5) * 92, 14 + azar(k, 2, 5) * 92, 3, 1.8, 0, 0, TAU); g.fill(); }
  persona(g, 36, 24, '#c8352b', 1, '#33241a'); persona(g, 86, 99, '#1d5f8a', -1, '#33241a');
  caja(g, 16, 48, 98, 41, 3, 'rgba(40,24,10,.35)'); caja(g, 12, 42, 100, 42, 3, '#54371f'); for (let k = 0; k < 3; k++) caja(g, 13.5, 43 + k * 12.6, 97, 11.4, 2, ['#c08a50', '#b07a42', '#c79358'][k]);
  for (let k = 0; k < 40; k++) grano(g, 20 + azar(k, 1, 141) * 86, 48 + azar(k, 2, 141) * 27, k, k % 8 === 0);
}
// Mesa verde de bodega, con puestos separados y dos lámparas, sobre piso de tabla.
function conLamparas(g) {
  caja(g, 8, 12, 112, 112, 6, 'rgba(20,30,20,.3)'); caja(g, 5, 5, 112, 113, 6, '#5b3216'); for (let k = 0; k < 7; k++) caja(g, 7 + k * 15.5, 7, 14.3, 108, 1, k % 2 ? '#a86a38' : '#b97a45');
  persona(g, 36, 24, '#c8352b', 1, '#c8352b'); persona(g, 86, 24, '#2f8a57', 1, '#2f8a57'); persona(g, 61, 99, '#1d5f8a', -1, '#1d5f8a');
  caja(g, 14, 45, 100, 45, 5, 'rgba(40,24,10,.35)'); caja(g, 10, 39, 102, 46, 5, '#12402f'); caja(g, 12, 40, 98, 42, 4, '#3f9465');
  for (let k = 0; k < 3; k++) { const x = 16 + k * 31.4; caja(g, x, 44, 27, 34, 3, '#12402f'); caja(g, x + 1.5, 46, 24, 30.5, 2, '#f4ead0'); for (let n = 0; n < 15; n++) grano(g, x + 5.5 + azar(n, k, 142) * 16, 50 + azar(n, k, 143) * 22, n + k, n % 7 === 0); }
  for (const x of [45, 76.5]) luz(g, x, 61, 14);
}
// Banda que pasa el café bajo luz blanca, con dos personas a cada lado, sobre baldosa.
function conBanda(g) {
  caja(g, 8, 12, 112, 112, 8, 'rgba(20,30,20,.3)'); caja(g, 4, 4, 114, 114, 8, '#7b8a90'); caja(g, 6, 5, 110, 110, 7, '#dbe5e6'); g.strokeStyle = '#b9c8ca'; g.lineWidth = 1.8; for (let k = 24; k < 110; k += 18) { g.beginPath(); g.moveTo(k, 7); g.lineTo(k, 113); g.moveTo(8, k); g.lineTo(114, k); g.stroke(); }
  for (const [x, y, c, m] of [[34, 22, '#c8352b', 1], [84, 22, '#2f8a57', 1], [34, 101, '#f2b632', -1], [84, 101, '#1d5f8a', -1]]) persona(g, x, y, c, m, '#1d5f8a');
  caja(g, 6, 45, 114, 46, 4, 'rgba(20,30,30,.35)'); caja(g, 3, 38, 116, 47, 4, '#2b3338'); caja(g, 5, 40, 112, 41, 3, '#c3ced3'); caja(g, 5, 46, 112, 29, 1, '#2f383d');
  g.strokeStyle = '#4b575d'; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(14 + k * 22, 52); g.lineTo(21 + k * 22, 60.5); g.lineTo(14 + k * 22, 69); g.stroke(); }
  caja(g, 99, 41, 14, 9, 2, '#2f6f4f'); caja(g, 101, 42, 10, 6, 1, '#a9c08d'); caja(g, 99, 72, 14, 9, 2, '#5b3a22'); caja(g, 101, 73, 10, 6, 1, '#6d5a44');
}
// Puente de luz: el café pasa por debajo y sale sin los malos.
const puente = (g) => { caja(g, 52, 36, 18, 51, 4, '#174564'); caja(g, 54, 37, 14, 47, 3, '#3d8fc4'); lampara(g, '#eafcff'); };
const tanda = (j) => (g) => { for (let k = 0; k < 9; k++) grano(g, 10 + azar(k, j, 144) * 16, 50 + azar(k, j + 9, 144) * 21, k + j, k === 4 && j % 2 === 0); };
const lampara = (g, c) => { caja(g, 57.5, 41, 7, 39, 3, c); };
/** @type {import("./trazos").Diseno} */
export const escogida = {
  lado: 2, estados: ['lleno'],
  dibuja(g, nivel) { [rustica, conLamparas, conBanda][nivel](g); },
  gira: null,
  mueve: (nivel) => [
    [...manos(36, 24, 1), ...manos(86, 99, -1, 0.4)],
    [...manos(36, 24, 1), ...manos(86, 24, 1, 0.3), ...manos(61, 99, -1, 0.6)],
    [...[0, 1, 2, 3, 4].map((j) => ({ x: 5, y: 45, ancho: 26, alto: 31, pose: { x: j * 21.6 }, dibuja: tanda(j), como: (t) => { const u = vuelta(t, 6, j / 5); return { x: u * 92, alfa: asoma(u, 0.08) }; } })),
      { x: 50, y: 34, ancho: 22, alto: 55, dibuja: puente, como: () => ({}) }, ...manos(34, 22, 1), ...manos(84, 22, 1, 0.3), ...manos(34, 101, -1, 0.6), ...manos(84, 101, -1, 0.8)],
  ][nivel],
  brilla: (g, nivel) => { if (nivel === 1) for (const x of [45, 76.5]) luz(g, x, 61, 19); else if (nivel === 2) { caja(g, 46, 40, 30, 41, 8, 'rgba(200,245,255,.35)'); lampara(g, '#ffffff'); } },
};
