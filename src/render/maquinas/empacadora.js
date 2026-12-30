import { TAU, azar, caja, circulo } from './trazos';
import { baja, enFila, onda } from './moviles';
import { bolsaCafe, KRAFT, NEGRA, ROJA } from './bolsas';

const SOMBRA = 'rgba(20,30,20,.32)';
/** La tolva con el grano tostado: encima va el letrero de lo que empaca. */
export const tolvaCafe = (g, borde, cara) => {
  caja(g, 16, 10, 60, 36, 8, borde); caja(g, 19, 12, 54, 29, 6, cara); caja(g, 25, 16, 42, 19, 5, '#3a1f12');
  for (let k = 0; k < 16; k++) { g.fillStyle = k % 3 ? '#6b3a1c' : '#8d5228'; g.beginPath(); g.ellipse(30 + azar(k, 1, 71) * 32, 20 + azar(k, 2, 71) * 11, 4, 2.6, k, 0, TAU); g.fill(); }
};
export const mesa = (g) => {
  caja(g, 8, 13, 114, 110, 5, SOMBRA); caja(g, 5, 5, 112, 113, 4, '#54371f');
  for (let k = 0; k < 6; k++) { caja(g, 7, 6 + k * 18, 108, 16.6, 2, ['#b0763f', '#a06935', '#bb824a'][k % 3]); g.strokeStyle = 'rgba(70,42,20,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(12, 12 + k * 18); g.quadraticCurveTo(50, 9 + k * 18, 108, 14 + k * 18); g.stroke(); }
};
export const hierro = (g, borde, cara, luz) => { caja(g, 8, 13, 114, 110, 7, SOMBRA); caja(g, 5, 5, 112, 113, 7, borde); caja(g, 7, 6, 108, 108, 6, cara); caja(g, 11, 8, 100, 3, 1.5, luz); for (const [x, y] of [[12, 109], [110, 109], [110, 16]]) circulo(g, x, y, 2.4, borde); };
export const acero = (g) => { caja(g, 8, 13, 114, 110, 10, SOMBRA); caja(g, 4, 4, 114, 114, 10, '#7b8a90'); caja(g, 6, 5, 110, 110, 9, '#eef3f3'); caja(g, 12, 7, 96, 3, 1.5, '#ffffff'); };

// Cuchara, bolsa de papel y cinta: todo a mano.
function aMano(g) {
  mesa(g); tolvaCafe(g, '#5d3417', '#c08a45');
  bolsaCafe(g, 26, 50, 42, 60, KRAFT);
  // Bolsas dobladas, listas para llenar.
  for (const k of [2, 1, 0]) { caja(g, 80 + k, 68 + k * 3, 28, 40, 2, '#8f6233'); caja(g, 81 + k, 69 + k * 3, 26, 37, 1, k ? '#bd8a4e' : '#cf9a5c'); }
  caja(g, 85, 79, 18, 17, 1, '#fff3d6'); caja(g, 88, 90, 12, 2, 0, '#5a2f16');
}
// Mesa de hierro con selladora de calor.
function conSelladora(g) {
  hierro(g, '#5e1f14', '#b5452f', '#ee9a80'); tolvaCafe(g, '#25211f', '#d9a441');
  caja(g, 12, 50, 66, 62, 4, '#25211f'); caja(g, 14, 51, 62, 58, 3, '#aebbc0');
  bolsaCafe(g, 26, 54, 38, 54, NEGRA);
  caja(g, 84, 60, 26, 48, 3, 'rgba(20,14,8,.35)'); for (const [y, c] of [[84, NEGRA], [58, NEGRA]]) bolsaCafe(g, 85, y, 20, 27, c);
}
// Línea de acero: las bolsas pasan llenas y salen selladas.
function automatica(g) {
  acero(g); tolvaCafe(g, '#3a2015', '#c9a06a');
  caja(g, 4, 56, 114, 54, 3, '#2b3338'); caja(g, 4, 60, 114, 46, 1, '#3d474d'); g.strokeStyle = '#566369'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(10 + k * 14, 61); g.lineTo(10 + k * 14, 105); g.stroke(); }
  g.strokeStyle = '#2b3338'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(83, 56); g.quadraticCurveTo(94, 56, 94, 44); g.stroke();
  caja(g, 80, 14, 28, 32, 5, '#2b3338'); pantalla(g, '#2f8a6f');
}
export const pantalla = (g, c) => { caja(g, 84, 18, 20, 15, 2, c); for (const [k, h] of [5, 9, 7].entries()) caja(g, 87 + k * 5, 31 - h, 3, h, 0, '#eafff2'); circulo(g, 89, 39.5, 2.8, '#57c26a'); circulo(g, 99, 39.5, 2.8, '#f2b632'); };
const cuchara = (g) => { caja(g, 91, 16, 6, 24, 3, '#6b655c'); caja(g, 92, 16, 3, 24, 1.5, '#c9c2b4'); circulo(g, 94, 46, 11, '#6b655c'); circulo(g, 94, 45, 9, '#c9c2b4'); for (const [x, y] of [[91, 43], [97, 44], [94, 49]]) { g.fillStyle = '#6b3a1c'; g.beginPath(); g.ellipse(x, y, 3.4, 2.3, x, 0, TAU); g.fill(); } };
const mordaza = (g) => { caja(g, 18, 49, 62, 12, 3, '#25211f'); caja(g, 20, 50, 58, 7, 2, '#f2a03a'); caja(g, 22, 51, 52, 2, 1, '#ffd98a'); };
const palanca = (g) => { g.strokeStyle = '#25211f'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(78, 55); g.lineTo(98, 40); g.stroke(); g.strokeStyle = '#cfd6d8'; g.lineWidth = 3; g.stroke(); circulo(g, 100, 38, 8, '#25211f'); circulo(g, 100, 37, 6, '#c23a2b'); };
const prensa = (g) => { caja(g, 39, 48, 46, 20, 5, '#174564'); caja(g, 41, 49, 42, 14, 4, '#3d8fc4'); caja(g, 45, 51, 34, 3, 1, '#a9dcf2'); caja(g, 44, 65, 36, 3, 1, '#eef4f5'); caja(g, 44, 65, 36, 3, 1, '#ff9a4a'); };
/** @type {import("./trazos").Diseno} */
export const empacadora = {
  lado: 2, estados: ['lleno'],
  dibuja(g, nivel) { [aMano, conSelladora, automatica][nivel](g); },
  gira: null, brilla: (g, nivel) => { if (nivel === 2) pantalla(g, '#4fd6a4'); },
  mueve: (nivel) => [
    // La cuchara va de la tolva a la boca de la bolsa y se voltea para echar.
    [{ x: 81, y: 14, ancho: 26, alto: 46, eje: [94, 20], dibuja: cuchara, como: (t) => { const u = (1 - Math.cos(t * 2.6)) / 2; return { x: -40 * u, y: 4 * u, gira: u * 0.5 + onda(t, 0.4) * 0.05 }; } }],
    [{ x: 16, y: 47, ancho: 66, alto: 16, dibuja: mordaza, como: (t) => ({ y: -5 + baja(t, 1.5, 6) }) }, { x: 72, y: 28, ancho: 38, alto: 34, eje: [78, 55], dibuja: palanca, como: (t) => ({ gira: -0.4 + baja(t, 1.5, 0.55) }) }],
    [...enFila(3, 38, 9, 62, 31, 44, (g, k) => bolsaCafe(g, 9, 62, 29, 42, k === 1 ? ROJA : NEGRA)), { x: 37, y: 46, ancho: 50, alto: 24, dibuja: prensa, como: (t) => ({ y: baja(t) }) }],
  ][nivel],
};
