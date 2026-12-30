import { TAU, azar, caja, circulo } from './trazos';
import { humo } from './moviles';

// Nivel 0: paila con paletas a manivela sobre fogón de leña. 1: tambor a gas con tolva y plato enfriador. 2: automática con ciclón, carga sola y pantalla.
const SOMBRA = 'rgba(20,30,20,.32)', VERDE = ['#a9c08d', '#8fae6e', '#c3cf9c'], OSCURO = ['#5a2f16', '#74401f', '#432010'], CANELA = ['#a5672f', '#8a4f24', '#c08a45', '#6b3a1a', '#a9b06a'];
const linea = (g, color, w, ...p) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const anillo = (g, x, y, r, w, color, a = 0, b = TAU) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const granos = (g, x, y, R, n, colores, t = 3.6) => { for (let k = 0; k < n; k++) { const a = k * 2.4, r = Math.sqrt((k + 0.5) / n) * R; g.fillStyle = colores[Math.floor(azar(k, 3, 7) * colores.length)]; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, t, t * 0.66, a * 1.7, 0, TAU); g.fill(); } };
// Plato redondo lleno de café: es lo que comparten las tres.
const plato = (g, x, y, R, borde, luz, fondo, colores, n) => { circulo(g, x + 3, y + 4, R + 1, SOMBRA); circulo(g, x, y, R, '#1b1613'); circulo(g, x, y - 1, R - 2.5, borde); anillo(g, x, y - 1, R - 4, 2.4, luz, 3.3, 5.2); circulo(g, x, y, R - 7, fondo); granos(g, x, y, R - 10, n, colores); };
const lena = (g, x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); caja(g, 0, -6, l, 12, 3, '#3f2615'); caja(g, 1.5, -5, l - 3, 9, 2.5, '#8a5a30'); caja(g, 3, -3.5, l - 10, 2.4, 1, '#b5814c'); g.fillStyle = '#e2bd84'; g.beginPath(); g.ellipse(3.5, -0.5, 3, 4.6, 0, 0, TAU); g.fill(); g.restore(); };
const llama = (g, x, y, s) => { for (const [k, c] of [[1, '#e2572b'], [0.62, '#ffb52e'], [0.3, '#fff0a8']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 9 * s * k); g.quadraticCurveTo(x + 8 * s * k, y, x, y + 5 * s * k); g.quadraticCurveTo(x - 8 * s * k, y, x, y - 9 * s * k); g.fill(); } };
const placa = (g, borde, cara, luz) => { caja(g, 7, 8, 119, 118, 14, SOMBRA); caja(g, 3, 3, 119, 119, 13, borde); caja(g, 6, 5, 113, 110, 11, cara); caja(g, 14, 6.5, 96, 2.6, 1.3, luz); };
const FUEGO0 = [[24, 81], [33, 97], [47, 107]];

function fogon(g) {
  g.fillStyle = SOMBRA; g.beginPath(); g.arc(69, 71, 53, 0, TAU); g.fill();
  lena(g, 9, 104, -0.5, 40); lena(g, 20, 115, -0.85, 40); lena(g, 7, 90, -0.2, 34);
  circulo(g, 66, 65, 52, '#5b3423');
  for (let k = 0; k < 15; k++) { const a = k * TAU / 15; if (a > 1.9 && a < 3) continue; g.save(); g.translate(66 + Math.cos(a) * 45, 64 + Math.sin(a) * 45); g.rotate(a); caja(g, -6, -8, 12, 16.5, 3, ['#b9683f', '#a85a36', '#c67a4c'][k % 3]); caja(g, -4, -6.5, 3, 12, 1.5, 'rgba(255,225,180,.28)'); g.restore(); }
  circulo(g, 66, 65, 38.5, '#2a1510'); anillo(g, 66, 65, 45, 13, '#2a1510', 1.95, 2.9); anillo(g, 66, 65, 45, 6, '#b23c1c', 2.0, 2.85);
  for (const s of [-1, 1]) anillo(g, 66 + s * 37, 65, 7, 4.5, '#1f1c1b');
  plato(g, 66, 64, 37, '#4a4644', '#8b8581', '#3a1e10', CANELA, 74);
  circulo(g, 24, 23, 14, SOMBRA); circulo(g, 22, 20, 14, '#5e3a1c'); circulo(g, 22, 19.5, 11.5, '#c08a4c'); circulo(g, 22, 20, 9, '#6e8450'); granos(g, 22, 20, 7, 14, VERDE, 3);
}
function tambor(g) {
  placa(g, '#3a2a22', '#8d6a50', '#b08a6c');
  caja(g, 15, 18, 72, 44, 9, SOMBRA); caja(g, 12, 45, 72, 14, 4, '#25211f'); for (let x = 19; x < 80; x += 10) circulo(g, x, 54, 2.6, '#2f6fa8');
  caja(g, 11, 11, 75, 40, 12, '#4d120e'); caja(g, 14, 13, 69, 34, 10, '#c23a2b'); caja(g, 17, 15.5, 63, 6, 3, '#ec7a62'); caja(g, 17, 38, 63, 7, 3, '#8f2419');
  for (const x of [21, 73]) caja(g, x, 12, 5, 37, 1.5, '#d9a441');
  caja(g, 33, 13, 34, 34, 5, '#25211f'); caja(g, 35, 14, 30, 30, 4, '#cfd6d8'); caja(g, 39, 18, 22, 22, 3, '#6e8450'); granos(g, 50, 29, 11, 26, VERDE, 3.3); linea(g, '#f7fafa', 2, [37, 41], [37, 16], [62, 16]);
  linea(g, '#25211f', 13, [84, 31], [100, 38]); linea(g, '#9aa5a8', 8.5, [84, 30], [100, 37]); circulo(g, 101, 39, 10.5, '#25211f'); circulo(g, 101, 38, 8, '#aeb8bb'); circulo(g, 101, 38, 4.6, '#2a2523');
  linea(g, '#25211f', 5, [26, 88], [26, 60]); linea(g, '#e8a33a', 2.4, [26, 88], [26, 60]);
  circulo(g, 28, 97, 15, SOMBRA); circulo(g, 26, 94, 14.5, '#1d3a52'); circulo(g, 26, 93, 12, '#3b83b8'); anillo(g, 26, 93, 9.5, 2.4, '#8cc4e6', 3.3, 4.9); circulo(g, 26, 93, 5, '#1d3a52'); circulo(g, 26, 92.5, 3, '#e8c25a');
  caja(g, 62, 46, 20, 16, 3, '#25211f'); caja(g, 65, 46, 14, 14, 2, '#9aa5a8');
  plato(g, 72, 84, 31, '#c3ccce', '#ffffff', '#2b170c', OSCURO, 62);
}
function automatica(g) {
  placa(g, '#1d272c', '#46565e', '#7c8f98'); caja(g, 10, 48, 108, 62, 9, '#3a4950');
  caja(g, 55, 14, 48, 34, 9, SOMBRA); caja(g, 51, 10, 50, 35, 9, '#1b2226'); caja(g, 53.5, 11.5, 45, 29, 7, '#eef2f0'); caja(g, 57, 13.5, 38, 4, 2, '#ffffff'); caja(g, 53.5, 33, 45, 7.5, 3.5, '#b9c4c5');
  caja(g, 70, 19, 24, 12, 6, '#1b2226'); caja(g, 72, 21, 20, 8, 4, '#a14a1c');
  linea(g, '#1b2226', 15, [34, 20], [60, 20]); linea(g, '#c98a56', 10, [34, 20], [60, 20]); linea(g, '#f0c08e', 2.6, [38, 17.5], [58, 17.5]);
  circulo(g, 35, 36, 22, SOMBRA); circulo(g, 32, 31, 21.5, '#1b2226'); circulo(g, 32, 30, 19, '#c3cdd0'); anillo(g, 32, 30, 15.5, 3, '#ffffff', 3.2, 5); anillo(g, 32, 30, 13.5, 2.6, '#8a979b', 0.2, 2.6); circulo(g, 32, 30, 10, '#1b2226'); circulo(g, 32, 29.5, 8, '#8f9ca0'); circulo(g, 32, 30, 5.4, '#14191b');
  linea(g, '#1b2226', 11, [25, 69], [45, 58], [58, 40]); linea(g, '#dcebea', 7.5, [25, 69], [45, 58], [58, 40]); for (const [x, y] of [[35, 63.5], [44, 58], [50, 50], [56, 42]]) circulo(g, x, y, 2.7, '#7f9f5c');
  circulo(g, 25, 72, 14, SOMBRA); circulo(g, 24, 69, 13, '#1b2226'); circulo(g, 24, 68.5, 10.8, '#dfe7e7'); circulo(g, 24, 69, 8.4, '#6e8450'); granos(g, 24, 69, 6.4, 13, VERDE, 3);
  plato(g, 79, 80, 37, '#dfe6e7', '#ffffff', '#1f0f08', ['#4a2411', '#5f3218', '#351a0c'], 84);
  caja(g, 14, 88, 32, 27, 4, SOMBRA); caja(g, 12, 85, 32, 27, 4, '#12181b'); caja(g, 14.5, 87.5, 27, 21, 2.5, '#17414a'); curva(g, '#ffc24a');
}
// Curva de tueste: baja al cargar el grano y luego sube.
const curva = (g, color) => { g.strokeStyle = color; g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(18, 92); g.bezierCurveTo(20, 109, 25, 106, 28.5, 99); g.quadraticCurveTo(32, 92.5, 37.5, 91.5); g.stroke(); };
const aspas = (g, L, n, brazo, luz, eje, palas) => { const c = L / 2; for (let k = 0; k < n; k++) { g.save(); g.translate(c, c); g.rotate(k * TAU / n); linea(g, '#25211f', 6, [0, 0], [c - 4, 0]); linea(g, brazo, 3.4, [0, 0], [c - 4, 0]); for (const d of palas) { linea(g, '#25211f', 6, [c * d - 3, -4], [c * d + 1, 5]); linea(g, luz, 3.2, [c * d - 3, -4], [c * d + 1, 5]); } g.restore(); } circulo(g, c, c, 7, '#25211f'); circulo(g, c, c - 0.5, 4.8, eje); };

/** @type {import("./trazos").Diseno} */
export const tostador = {
  lado: 2, estados: ['lleno'],
  dibuja(g, nivel) { [fogon, tambor, automatica][nivel](g); },
  mueve: (nivel) => humo(...[[88, 30], [97, 36], [27, 30]][nivel]),
  gira: (nivel) => [
    { x: 66, y: 64, lado: 72, dibuja(g) { linea(g, '#25211f', 8, [14, 48], [36, 36], [66, 19]); linea(g, '#a87442', 4.6, [14, 48], [36, 36]); linea(g, '#8d9699', 4.4, [36, 36], [66, 19]); linea(g, '#25211f', 8, [10, 41], [18, 55]); linea(g, '#c08a4c', 4.6, [10, 41], [18, 55]); circulo(g, 36, 36, 6.5, '#25211f'); circulo(g, 36, 35.5, 4, '#aeb8bb'); circulo(g, 63, 20.5, 8, '#3f1d12'); circulo(g, 63, 20, 6, '#d9543a'); circulo(g, 61.5, 18.3, 2, '#ffc0a4'); } },
    { x: 72, y: 84, lado: 48, dibuja: (g) => aspas(g, 48, 3, '#d7dfe1', '#d7dfe1', '#f2b632', [0.8]) },
    { x: 79, y: 80, lado: 60, dibuja: (g) => aspas(g, 60, 4, '#f4f8f8', '#e59a55', '#e59a55', [0.8]) },
  ][nivel],
  brilla(g, nivel) {
    if (nivel === 0) for (const [x, y] of FUEGO0) llama(g, x, y, 1.15);
    if (nivel === 1) for (let x = 19; x < 80; x += 10) if (x < 60) llama(g, x, 54, 0.6);
    if (nivel === 2) { caja(g, 14.5, 87.5, 27, 21, 2.5, '#1f6b74'); curva(g, '#ffe27a'); circulo(g, 37, 91.5, 3, '#ffffff'); caja(g, 72, 21, 20, 8, 4, '#ff9a3c'); caja(g, 75, 22.5, 14, 2.6, 1.3, '#ffe6a0'); }
  },
};
