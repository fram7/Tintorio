import { TAU, azar, caja, circulo } from './trazos';
import { baja, caen, enFila, onda, vuelta } from './moviles';

const SOMBRA = 'rgba(20,30,20,.32)';
const cafe = (g, x, y, t, c, raya) => { g.save(); g.translate(x, y); g.rotate(0.6); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, t, t * 0.66, 0, 0, TAU); g.fill(); g.strokeStyle = raya; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-t * 0.8, 0); g.quadraticCurveTo(0, 3, t * 0.8, 0); g.stroke(); g.restore(); };
// La tolva morada es su seña: encima va el letrero de lo que empaca.
const tolva = (g, borde, cara) => {
  caja(g, 16, 10, 60, 36, 8, borde); caja(g, 19, 12, 54, 29, 6, cara); caja(g, 25, 16, 42, 19, 5, '#a9c08d');
  for (let k = 0; k < 14; k++) { g.fillStyle = '#6f8f62'; g.beginPath(); g.ellipse(30 + azar(k, 1, 67) * 32, 20 + azar(k, 2, 67) * 11, 4, 2.6, k, 0, TAU); g.fill(); }
};
const reloj = (g, x, y) => { circulo(g, x, y, 15, '#33241a'); circulo(g, x, y - 1, 12.5, '#fff7de'); };
const aguja = (x, y) => ({ x: x - 12, y: y - 12, ancho: 24, alto: 24, dibuja: (g) => { g.strokeStyle = '#c8352b'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 8); g.stroke(); circulo(g, x, y, 2, '#33241a'); }, como: (t) => ({ gira: -1.5 + vuelta(t, 2.2) * 2.4 + onda(t, 0.3) * 0.05 }) });
// Cosedora: el brazo recorre la boca del costal.
const cosedora = (g) => { caja(g, 62, 52, 48, 16, 5, '#6d3a10'); caja(g, 64, 53, 44, 11, 4, '#f2a03a'); caja(g, 66, 54, 38, 3, 1, '#ffd08a'); caja(g, 60, 50, 10, 22, 3, '#2b3338'); caja(g, 63, 66, 3, 9, 1, '#eef4f5'); };
const prensa = (g) => { caja(g, 42, 49, 39, 27, 5, '#174564'); caja(g, 44, 50, 35, 21, 4, '#3d8fc4'); caja(g, 47, 52, 29, 3, 1, '#a9dcf2'); circulo(g, 61, 63, 5.5, '#174564'); circulo(g, 61, 63, 3, '#eef4f5'); caja(g, 47, 73, 29, 3, 1, '#ff9a4a'); };

// Mesa de palo, bolsa de papel y cabuya.
function dePapel(g) {
  caja(g, 8, 13, 114, 110, 5, SOMBRA); caja(g, 5, 5, 112, 113, 4, '#54371f');
  for (let k = 0; k < 6; k++) { caja(g, 7, 6 + k * 18, 108, 16.6, 2, ['#b0763f', '#a06935', '#bb824a'][k % 3]); g.strokeStyle = 'rgba(70,42,20,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(12, 12 + k * 18); g.quadraticCurveTo(50, 9 + k * 18, 108, 14 + k * 18); g.stroke(); }
  tolva(g, '#4a2a5e', '#85529f');
  caja(g, 25, 53, 46, 58, 3, 'rgba(40,24,10,.4)'); caja(g, 22, 48, 46, 60, 3, '#8a5f34'); caja(g, 24, 50, 42, 56, 2, '#c9955a'); caja(g, 24, 50, 9, 56, 1, '#b07d45'); caja(g, 57, 50, 9, 56, 1, '#b07d45');
  caja(g, 21, 45, 48, 11, 1, '#a06d39'); caja(g, 22, 46, 46, 7, 1, '#dcab70'); cafe(g, 45, 80, 11, '#6b3f1e', '#c9955a');
  caja(g, 93, 45, 4, 20, 1, '#33241a'); caja(g, 80, 63, 30, 14, 3, '#6b655c'); caja(g, 82, 64, 26, 10, 2, '#aaa294'); reloj(g, 95, 32);
  circulo(g, 95, 95, 11, '#8a6a3b'); circulo(g, 95, 94, 9.5, '#e6cf98'); g.strokeStyle = '#a8854a'; g.lineWidth = 1.5; for (const r of [4, 7]) { g.beginPath(); g.arc(95, 94, r, 0, TAU); g.stroke(); }
}
// Piso de hierro verde, costal de fique sobre la báscula y máquina de coser.
function deFique(g) {
  caja(g, 8, 13, 114, 110, 7, SOMBRA); caja(g, 5, 5, 112, 113, 7, '#1c4a34'); caja(g, 7, 6, 108, 108, 6, '#3f8a63'); caja(g, 11, 8, 100, 3, 1.5, '#8fcfa8');
  g.strokeStyle = '#2f7350'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const x = 15 + i * 15, y = 18 + j * 15, d = (i + j) % 2 ? 3 : -3; g.beginPath(); g.moveTo(x - 3, y - d); g.lineTo(x + 3, y + d); g.stroke(); }
  tolva(g, '#4a2a5e', '#9a62bb');
  caja(g, 12, 50, 68, 62, 4, '#2b3338'); caja(g, 14, 51, 64, 58, 3, '#aebbc0');
  caja(g, 21, 53, 54, 57, 13, 'rgba(40,24,10,.4)'); caja(g, 18, 50, 54, 58, 13, '#7d5e30'); caja(g, 20, 51, 50, 54, 12, '#dcbf85');
  g.strokeStyle = 'rgba(140,105,55,.5)'; g.lineWidth = 1.4; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(25 + k * 5.7, 54); g.lineTo(25 + k * 5.7, 103); g.moveTo(22, 57 + k * 6); g.lineTo(68, 57 + k * 6); g.stroke(); }
  for (const [y, h, c] of [[71, 9, '#f2b632'], [80, 5, '#1d5f8a'], [85, 5, '#c8352b']]) caja(g, 20, y, 50, h, 0, c);
  caja(g, 80, 56, 32, 8, 2, '#2b3338'); // Riel por donde corre la cosedora.
  g.strokeStyle = '#fff7de'; g.lineWidth = 2.6; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(25 + k * 6, 54); g.lineTo(28 + k * 6, 60); g.stroke(); }
  circulo(g, 96, 92, 14, '#2b3338'); circulo(g, 96, 91, 11.5, '#fff7de'); circulo(g, 96, 91, 7.5, '#d8bf86'); circulo(g, 96, 91, 3, '#2b3338'); reloj(g, 95, 31);
}
const bolsa = (g, x, y) => {
  caja(g, x + 2, y + 3, 27, 40, 3, 'rgba(0,0,0,.45)'); caja(g, x, y, 27, 40, 3, '#5d6b72'); caja(g, x + 1.5, y + 1, 24, 37, 2, '#c3ced3'); caja(g, x + 1.5, y + 1, 24, 5, 1, '#8b999f'); caja(g, x + 1.5, y + 33, 24, 5, 1, '#8b999f');
  caja(g, x + 4, y + 9, 5, 21, 1, '#eef4f5'); caja(g, x + 6, y + 11, 16, 18, 2, '#c8352b'); cafe(g, x + 14, y + 20, 5.5, '#fff7de', '#c8352b');
};
// Línea de acero: banda negra, bolsas al vacío una tras otra y prensa con pantalla.
function alVacio(g) {
  caja(g, 8, 13, 114, 110, 10, SOMBRA); caja(g, 4, 4, 114, 114, 10, '#7b8a90'); caja(g, 6, 5, 110, 110, 9, '#eef3f3'); caja(g, 12, 7, 96, 3, 1.5, '#ffffff');
  tolva(g, '#4a2a5e', '#b07ad0');
  caja(g, 4, 58, 114, 50, 3, '#2b3338'); caja(g, 4, 62, 114, 42, 1, '#3d474d'); g.strokeStyle = '#566369'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(10 + k * 14, 63); g.lineTo(10 + k * 14, 103); g.stroke(); }
  g.strokeStyle = '#2b3338'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(79, 58); g.quadraticCurveTo(92, 58, 92, 44); g.stroke();
  caja(g, 80, 14, 28, 32, 5, '#2b3338'); pantalla(g, '#2f8a6f');
}
const pantalla = (g, c) => { caja(g, 84, 18, 20, 15, 2, c); for (const [k, h] of [5, 9, 7].entries()) caja(g, 87 + k * 5, 31 - h, 3, h, 0, '#eafff2'); circulo(g, 89, 39.5, 2.8, '#57c26a'); circulo(g, 99, 39.5, 2.8, '#f2b632'); };
/** @type {import("./trazos").Diseno} */
export const ensacadora = {
  lado: 2, estados: ['lleno'],
  dibuja(g, nivel) { [dePapel, deFique, alVacio][nivel](g); },
  gira: null, brilla: (g, nivel) => { if (nivel === 2) pantalla(g, '#4fd6a4'); },
  mueve: (nivel) => [
    [aguja(95, 32), ...caen(45, 38, 0, 14, ['#a9c08d', '#8fae78', '#c2d3a4'], 0.7)],
    [aguja(95, 31), { x: 58, y: 48, ancho: 54, alto: 28, dibuja: cosedora, como: (t) => ({ x: -19 + Math.cos(t * 2.4) * 19, y: onda(t, 0.16) * 0.8 }) }],
    // La prensa saca el aire y sella la bolsa que quedó debajo.
    [...enFila(3, 39, 9, 63, 29, 43, (g) => bolsa(g, 9, 63)), { x: 40, y: 47, ancho: 43, alto: 31, dibuja: prensa, como: (t) => ({ y: baja(t) }) }],
  ][nivel],
};
