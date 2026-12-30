import { TAU, caja, circulo } from './trazos';

/** @typedef {'brazo' | 'largo' | 'gancho' | 'ganchoLargo'} Tipo */
/** Oscuro, color y claro de cada tipo: azul, rojo y morado. */
const TONO = { brazo: ['#174564', '#2f7fae', '#9fd4ee'], largo: ['#6d1a13', '#c8352b', '#ff9d86'], gancho: ['#4a2a5e', '#85529f', '#e0c2ee'], ganchoLargo: ['#4a2a5e', '#85529f', '#e0c2ee'] };
/** Alto de la barra; el eje está en x = 12, a media altura. */
export const ALTO = 44;
const M = ALTO / 2;

/** @param {CanvasRenderingContext2D} g @param {string} color @param {number} ancho @param {number[][]} p */
function raya(g, color, ancho, p) {
  g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const [x, y] of p) g.lineTo(x, y); g.stroke();
}
/** Con su contorno oscuro debajo. @param {CanvasRenderingContext2D} g @param {string} oscuro @param {string} color @param {number} ancho @param {number[][]} p */
function vara(g, oscuro, color, ancho, p) { raya(g, oscuro, ancho + 3, p); raya(g, color, ancho, p); }

/** El pie: un tronco, una placa de hierro atornillada y una mesa giratoria. @param {CanvasRenderingContext2D} g @param {Tipo} tipo @param {number} n */
export function pie(g, tipo, n) {
  const [oscuro, color, claro] = TONO[tipo];
  circulo(g, 35, 36, n ? 27 : 24, 'rgba(20,30,20,.32)');
  if (n === 0) {
    // Tronco cortado, con su corteza, sus anillos y una franja pintada del color del brazo.
    for (let k = 0; k < 9; k++) circulo(g, 32 + Math.cos(k * TAU / 9) * 19, 32 + Math.sin(k * TAU / 9) * 19, 6.5, '#4a2f1a');
    circulo(g, 32, 32, 23, oscuro); circulo(g, 32, 31, 21.5, color); circulo(g, 32, 31, 16.5, oscuro); circulo(g, 32, 31, 15.5, '#d9ab70');
    for (const r of [12, 8.5]) { g.strokeStyle = '#a9743f'; g.lineWidth = 1.8; g.beginPath(); g.arc(32, 31, r, 0, TAU); g.stroke(); }
    raya(g, claro, 2, [[14, 22], [20, 15], [28, 12]]);
  } else if (n === 1) {
    // Placa de hierro pintada, con cuatro tornillos grandes.
    caja(g, 5, 6, 54, 54, 7, oscuro); caja(g, 7, 7, 50, 49, 6, color); caja(g, 10, 9, 44, 4, 2, claro);
    for (const [x, y] of [[14, 18], [50, 18], [14, 49], [50, 49]]) { circulo(g, x, y, 5, oscuro); circulo(g, x, y - 0.5, 3.6, '#c9d2d5'); raya(g, '#5d676b', 1.6, [[x - 2, y], [x + 2, y - 1]]); }
    circulo(g, 32, 32, 17, '#25211f'); circulo(g, 32, 31, 14.5, '#7b868b');
  } else {
    // Mesa giratoria de acero blanco: anillo de color, graduación y luces.
    circulo(g, 32, 32, 28, '#2b3338'); circulo(g, 32, 31, 26, '#eef3f3'); circulo(g, 32, 31, 21, oscuro); circulo(g, 32, 31, 18.5, color); circulo(g, 32, 31, 14, '#2b3338');
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12; raya(g, '#7f8c91', 1.8, [[32 + Math.cos(a) * 22.6, 31 + Math.sin(a) * 22.6], [32 + Math.cos(a) * 25, 31 + Math.sin(a) * 25]]); }
    for (const a of [0.8, 2.35, 3.93, 5.5]) { circulo(g, 32 + Math.cos(a) * 23.6, 31 + Math.sin(a) * 23.6, 3.4, '#2b3338'); circulo(g, 32 + Math.cos(a) * 23.6, 31 + Math.sin(a) * 23.6, 2, '#5df08a'); }
  }
  g.fillStyle = '#33241a'; g.beginPath(); g.moveTo(63, 31); g.lineTo(51, 22); g.lineTo(51, 40); g.fill();
  g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(60, 31); g.lineTo(53, 25.5); g.lineTo(53, 36.5); g.fill();
}

/** Vara de palo amarrada con cabuya y horqueta de rama. @param {CanvasRenderingContext2D} g @param {Tipo} tipo @param {number} W */
function dePalo(g, tipo, W) {
  const p = W - 24, [oscuro, color] = TONO[tipo], O = '#4a2f1a', L = '#b67d43';
  for (const s of [-1, 1]) vara(g, O, '#8f5f31', 4, [[p, M], [p + 7, M + s * 9], [p + 17, M + s * 6]]);
  if (W > 100) { vara(g, O, '#96642f', 7, [[14, M + 1], [84, M + 2]]); vara(g, O, L, 6, [[62, M - 2], [p, M]]); } // Dos palos empatados.
  else vara(g, O, L, 7, [[12, M], [34, M + 1.5], [p, M]]);
  raya(g, '#e0b27a', 1.6, [[24, M - 2], [W > 100 ? 56 : p - 12, M - 1]]);
  const amarre = (/** @type {number} */ x) => { caja(g, x, M - 7.5, 10, 15, 2, '#7d6636'); for (const k of [1, 4, 7]) caja(g, x + k, M - 7, 2, 14, 1, '#ecd79a'); };
  amarre(p - 8); if (W > 100) { amarre(62); amarre(78); }
  caja(g, W > 100 ? 40 : 34, M - 6, 7, 12, 1.5, oscuro); caja(g, W > 100 ? 41 : 35, M - 5.5, 5, 10, 1, color);
  circulo(g, 12, M, 10.5, O); circulo(g, 12, M - 0.5, 8.5, '#c98f52'); circulo(g, 12, M - 0.5, 3.5, O);
}

/** Celosía de hierro pintado, como grúa, con pinza de dos ganchos. @param {CanvasRenderingContext2D} g @param {Tipo} tipo @param {number} W */
function deHierro(g, tipo, W) {
  const p = W - 25, [oscuro, color, claro] = TONO[tipo];
  for (const s of [-1, 1]) vara(g, '#25211f', '#8f9a9f', 4, [[p, M + s * 3], [p + 7, M + s * 12], [p + 18, M + s * 7]]);
  for (const [o, c, w] of /** @type {[boolean, string, number][]} */ ([[true, oscuro, 6], [false, color, 3]])) {
    const z = []; for (let x = 14, k = 0; x <= p; x += 11, k++) z.push([x, M + (k % 2 ? 8 : -8)]);
    raya(g, c, w - (o ? 1.5 : 1), z);
    for (const s of [-1, 1]) raya(g, c, w + 1, [[13, M + s * 9], [p, M + s * 7]]);
  }
  raya(g, claro, 1.5, [[18, M - 10], [p - 4, M - 8]]);
  if (W > 100) { caja(g, 70, M - 12, 12, 24, 3, oscuro); caja(g, 72, M - 11, 8, 21, 2, '#c9d2d5'); circulo(g, 76, M - 6, 2, oscuro); circulo(g, 76, M + 5, 2, oscuro); }
  caja(g, p - 4, M - 11, 9, 22, 3, '#25211f'); caja(g, p - 2, M - 10, 5, 19, 2, '#aeb9bd');
  circulo(g, 12, M, 12, '#25211f'); circulo(g, 12, M - 0.5, 9.5, '#aeb9bd'); circulo(g, 12, M - 0.5, 4, '#4b4540');
}

/** Brazo robótico: carcasa blanca, codo, pistón cromado y pinza de caucho. @param {CanvasRenderingContext2D} g @param {Tipo} tipo @param {number} W */
function deRobot(g, tipo, W) {
  const p = W - 26, [oscuro, color, claro] = TONO[tipo], N = '#2b3338', codo = W > 100 ? 74 : 40;
  for (const s of [-1, 1]) { vara(g, N, '#e8eeee', 5, [[p + 2, M + s * 4], [p + 9, M + s * 13]]); vara(g, N, color, 6, [[p + 9, M + s * 13], [p + 19, M + s * 8]]); }
  const tramo = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ x, /** @type {number} */ y) => {
    for (const [d, c] of /** @type {[number, string][]} */ ([[0, N], [2, '#eef3f3']])) { g.fillStyle = c; g.beginPath(); g.moveTo(a, M - x + d); g.lineTo(b, M - y + d); g.lineTo(b, M + y - d); g.lineTo(a, M + x - d); g.fill(); }
  };
  tramo(12, codo, 12, 10); tramo(codo, p + 2, 9.5, 7.5);
  // Franja de color y, al lado, el pistón.
  for (const [a, b] of [[24, codo - 9], [codo + 12, p - 6]]) if (b - a > 5) { caja(g, a, M + 1.5, b - a, 4.5, 2, color); }
  caja(g, 20, M - 8.5, codo - 24, 6, 3, N); caja(g, 21, M - 7.5, (codo - 26) * 0.55, 4, 2, '#f2a03a'); caja(g, 21 + (codo - 26) * 0.55, M - 6.6, (codo - 26) * 0.45, 2.4, 1, '#dfe8ea');
  if (W > 100) { raya(g, N, 3, [[codo + 6, M - 6], [codo + 20, M - 14], [p - 4, M - 6]]); }
  circulo(g, codo, M, 11, N); circulo(g, codo, M - 0.5, 8.5, color); circulo(g, codo, M - 0.5, 4.5, claro);
  caja(g, p - 3, M - 9.5, 9, 19, 3, N); caja(g, p - 1, M - 8, 4, 16, 1.5, oscuro);
  circulo(g, 12, M, 12, N); circulo(g, 12, M - 0.5, 9.5, '#eef3f3'); circulo(g, 12, M - 0.5, 5.5, color); circulo(g, 12, M - 0.5, 2.4, '#5df08a');
}

/** Lo que gira: madera, hierro y robot. @param {CanvasRenderingContext2D} g @param {Tipo} tipo @param {number} n @param {number} W */
export function barra(g, tipo, n, W) { [dePalo, deHierro, deRobot][n](g, tipo, W); }
