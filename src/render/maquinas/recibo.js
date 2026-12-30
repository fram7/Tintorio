import { TAU, azar, caja, circulo } from './trazos';

const ROJOS = ['#d9352b', '#b82a22', '#e2433a'];
const cereza = (g, x, y, k) => { circulo(g, x, y + 0.8, 3.8, '#5c1010'); circulo(g, x, y, 3.2, ROJOS[k % 3]); circulo(g, x - 1.1, y - 1.2, 0.9, '#f7a08e'); };
const redondo = (g, x, y, r) => { circulo(g, x, y, r, '#5c1010'); const n = Math.round(r * 1.35); for (let k = 0; k < n; k++) { const a = k * 2.4, d = Math.sqrt(k / n) * (r - 2.5); cereza(g, x + Math.cos(a) * d, y + Math.sin(a) * d, k); } };
const linea = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.stroke(); };
const guadua = (g, x, y, w, h) => { const a = w > h; caja(g, x, y, w, h, 5, '#6d6420'); caja(g, x + 1.5, y + 1, w - 3, h - 3, 4, '#c9bd5c'); if (a) caja(g, x + 4, y + 2.5, w - 8, 2.4, 1, '#ece39a'); else caja(g, x + 3, y + 4, 2.4, h - 8, 1, '#ece39a'); for (let k = 24; k < (a ? w : h) - 8; k += 26) a ? caja(g, x + k, y, 3, h, 1, '#7d7328') : caja(g, x, y + k, w, 3, 1, '#7d7328'); };

// Romana de campo: una vara de guadua, el canasto colgado y la pesa que corre por el brazo.
function romana(g) {
  caja(g, 8, 13, 114, 110, 12, 'rgba(20,30,20,.32)'); caja(g, 5, 5, 112, 113, 12, '#7d6236'); caja(g, 7, 7, 108, 108, 11, '#b08a55');
  for (let k = 0; k < 26; k++) { g.fillStyle = k % 2 ? '#c39d67' : '#99743f'; g.beginPath(); g.ellipse(14 + azar(k, 1, 5) * 92, 16 + azar(k, 2, 5) * 90, 3, 1.8, 0, 0, TAU); g.fill(); }
  // Canasto de bejuco, colgado de tres lazos.
  circulo(g, 58, 84, 30, 'rgba(40,24,10,.35)'); circulo(g, 55, 79, 30, '#6e4a26'); circulo(g, 55, 79, 28, '#d3a05a');
  for (let k = 0; k < 28; k++) { const a = k * TAU / 28; linea(g, '#8a5d2e', 2, 55 + Math.cos(a) * 24, 79 + Math.sin(a) * 24, 55 + Math.cos(a) * 27.5, 79 + Math.sin(a) * 27.5); }
  redondo(g, 55, 79, 23);
  for (const p of [[31, 66], [79, 66], [55, 105]]) { linea(g, '#5b3a1c', 5, 55, 34, ...p); linea(g, '#f3e6c0', 2.6, 55, 34, ...p); }
  guadua(g, 3, 9, 116, 12); guadua(g, 7, 4, 12, 30); guadua(g, 103, 4, 12, 30);
  // Brazo de hierro con sus muescas y la pesa.
  linea(g, '#2b3338', 4, 55, 18, 55, 32); caja(g, 36, 28, 76, 8, 3, '#2b3338'); caja(g, 37, 29, 74, 4, 2, '#8d9aa0'); for (let k = 0; k < 8; k++) caja(g, 64 + k * 5.6, 29, 1.6, 5, 0, '#2b3338');
  circulo(g, 55, 32, 5, '#2b3338'); circulo(g, 55, 32, 2.4, '#dfe8ea');
}
// Báscula de hierro azul con un reloj grande; la cereza llega en una tina de lata.
function deReloj(g) {
  caja(g, 8, 13, 114, 110, 8, 'rgba(20,30,20,.32)'); caja(g, 5, 5, 112, 113, 8, '#8a867c'); caja(g, 7, 6, 108, 108, 7, '#cbc5b7'); caja(g, 13, 8, 96, 3, 1.5, '#e6e1d5');
  caja(g, 25, 47, 80, 68, 8, 'rgba(20,20,10,.35)'); caja(g, 21, 42, 80, 69, 8, '#174564'); caja(g, 23, 43, 76, 64, 7, '#3d86b5'); caja(g, 29, 46, 64, 3, 1.5, '#9fd4ee');
  for (const x of [28, 94]) for (const y of [55, 101]) circulo(g, x, y, 2.6, '#174564');
  for (const x of [28, 87]) { caja(g, x, 72, 8, 17, 3, '#2b3338'); caja(g, x + 2, 74, 4, 12, 2, '#aebbc0'); }
  circulo(g, 63, 83, 28, 'rgba(10,30,45,.4)'); circulo(g, 61, 80, 28, '#2b3338'); circulo(g, 61, 80, 26, '#dfe8ea'); circulo(g, 61, 80, 23, '#8d9aa0'); redondo(g, 61, 80, 21.5);
  // Reloj.
  circulo(g, 64, 32, 25, 'rgba(20,20,10,.35)'); circulo(g, 61, 28, 25, '#7c1f18'); circulo(g, 61, 27.5, 23, '#d2502f'); circulo(g, 61, 27.5, 19, '#fff7de');
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12; linea(g, '#33241a', k % 3 ? 1.4 : 2.6, 61 + Math.cos(a) * 14.5, 27.5 + Math.sin(a) * 14.5, 61 + Math.cos(a) * 17, 27.5 + Math.sin(a) * 17); }
}
// Pesa digital: plataforma de acero, canastilla plástica y los kilos en la pantalla.
function digital(g) {
  caja(g, 8, 13, 114, 110, 10, 'rgba(20,30,20,.32)'); caja(g, 4, 4, 114, 114, 10, '#7b8a90'); caja(g, 6, 5, 110, 110, 9, '#eef3f3'); caja(g, 13, 7, 96, 3, 1.5, '#ffffff');
  caja(g, 16, 44, 96, 70, 7, 'rgba(20,30,30,.3)'); caja(g, 13, 41, 96, 70, 7, '#2b3338'); caja(g, 15, 42, 92, 65, 6, '#aebbc0'); caja(g, 21, 44, 80, 3, 1.5, '#f4f8f8');
  caja(g, 26, 53, 76, 54, 6, 'rgba(20,30,30,.4)'); caja(g, 23, 50, 76, 54, 6, '#8a5c08'); caja(g, 24.5, 51, 73, 50, 5, '#f2b632'); caja(g, 31, 57, 60, 39, 3, '#5c1010');
  for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) cereza(g, 35 + i * 7.3 + (j % 2) * 2.4, 61 + j * 7.6, i + j * 2);
  for (const y of [52, 97]) caja(g, 50, y, 22, 3.6, 1.8, '#8a5c08');
  caja(g, 27, 11, 74, 31, 6, 'rgba(20,30,30,.35)'); caja(g, 24, 8, 74, 31, 6, '#2b3338'); caja(g, 28, 12, 66, 23, 3, '#4fd6a4');
}
const pesa = (g) => {
  linea(g, '#2b3338', 3.4, 95, 34, 95, 44); circulo(g, 97, 56, 11.5, 'rgba(40,24,10,.35)'); circulo(g, 95, 53, 11.5, '#2b3338'); circulo(g, 95, 52, 9.5, '#5d6b72'); circulo(g, 92, 49, 3, '#aebbc0');
};
const aguja = (g) => {
  linea(g, '#c8352b', 3.2, 61, 32, 61, 13); circulo(g, 61, 27.5, 3.2, '#33241a');
};
const letras = (g) => {
  g.fillStyle = '#123f3a'; g.font = '800 20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('25 kg', 61, 24.5, 60);
};
/** @type {import("./trazos").Diseno} */
export const recibo = {
  lado: 2, estados: ['lleno'],
  dibuja(g, nivel) { [romana, deReloj, digital][nivel](g); },
  gira: null, brilla: null,
  // La pesa dice cuánto café hay: corre por el brazo, da la vuelta al reloj o sale en la pantalla.
  mueve: (nivel) => [
    [{ x: 82, y: 32, ancho: 28, alto: 38, dibuja: pesa, pose: { x: -12 }, como: (t) => ({ x: -28 + 38 * t }) }],
    [{ x: 40, y: 8, ancho: 42, alto: 40, eje: [61, 27.5], dibuja: aguja, como: (t) => ({ gira: -2.4 + 4.8 * t }) }],
    [{ x: 28, y: 12, ancho: 66, alto: 23, dibuja: letras, muestra: true, como: () => ({ alfa: 0 }) }],
  ][nivel],
};
