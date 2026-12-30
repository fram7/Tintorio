import { TAU, azar, caja, circulo } from './trazos';
import { burbujas } from './moviles';

// Tanque de fermentación, siempre abierto: tina enchapada → dos tinas con canal y compuertas → tina grande de acero con agitador y camisa de agua fría.
const TINAS = [
  [[21, 22, 80, 77, 19]],
  [[12, 11, 46, 79, 14], [66, 11, 46, 79, 14]],
  [[14, 13, 96, 78, 24]],
];
/** @type {import("./trazos").Diseno} */
export const tanque = {
  lado: 2,
  estados: ['vacio', 'lleno'],
  dibuja(g, nivel, estado) {
    [tanque.enchapada, tanque.doble, tanque.acero][nivel](g);
    if (estado === 'lleno') tanque.lleno(g, nivel);
  },
  azulejo(g, x, y, w, h, r, paso, junta) {
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.strokeStyle = junta; g.lineWidth = 1.6;
    for (let k = 10; k < 124; k += paso) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 124); g.moveTo(0, k); g.lineTo(124, k); g.stroke(); }
    g.restore();
  },
  enchapada(g) {
    caja(g, 9, 13, 112, 110, 26, 'rgba(20,30,20,.32)'); caja(g, 5, 5, 112, 112, 26, '#8d9a9a'); caja(g, 6, 5, 110, 108, 25, '#eef3f0');
    tanque.azulejo(g, 6, 5, 110, 108, 25, 11, '#bccbc9');
    g.strokeStyle = '#2f7fae'; g.lineWidth = 3.4; g.beginPath(); g.roundRect(8, 7, 106, 104, 23); g.stroke();
    caja(g, 20, 19, 82, 80, 20, '#7f9294'); caja(g, 21, 22, 80, 77, 19, '#cddad8'); caja(g, 27, 28, 68, 66, 16, '#b3c4c3');
    circulo(g, 61, 86, 6, '#54686a'); circulo(g, 61, 86, 3.6, '#25211f');
  },
  doble(g) {
    // Enchape azul, dos tinas hondas y un canal común abajo al que se vacían por compuertas.
    caja(g, 7, 10, 118, 114, 12, 'rgba(20,30,20,.32)'); caja(g, 3, 3, 118, 117, 12, '#1c5273'); caja(g, 4, 3, 116, 113, 11, '#4b9cc6');
    tanque.azulejo(g, 4, 3, 116, 113, 11, 11, '#86c3de');
    for (const [x, y, w, h, r] of TINAS[1]) { caja(g, x - 3, y - 4, w + 6, h + 7, r + 3, '#1c5273'); caja(g, x, y, w, h, r, '#f3f7f4'); caja(g, x + 5, y + 6, w - 10, h - 11, r - 4, '#c3d3d1'); }
    caja(g, 9, 98, 106, 16, 4, '#1c5273'); caja(g, 11, 101, 102, 11, 3, '#8fd0e6'); caja(g, 17, 103, 46, 2.4, 1, '#e2f6fb'); caja(g, 76, 107, 28, 2.4, 1, '#e2f6fb');
    for (const x of [35, 89]) { caja(g, x - 11, 90, 22, 17, 2, '#54371f'); caja(g, x - 9, 91, 18, 13, 1, '#c08a50'); caja(g, x - 9, 91, 18, 3, 1, '#e2b377'); caja(g, x - 3, 96, 6, 6, 2, '#54371f'); }
  },
  acero(g) {
    // Base de acero oscuro; encima, tina de doble pared con agua fría entre las dos.
    caja(g, 8, 12, 116, 112, 14, 'rgba(20,30,20,.32)'); caja(g, 5, 40, 114, 79, 10, '#2c363c'); caja(g, 6, 40, 112, 75, 9, '#5d6c74');
    // Tubo del agua, con su llave roja.
    for (const [a, c] of [[10, '#174e73'], [6, '#69c0e4']]) { g.strokeStyle = c; g.lineWidth = a; g.lineJoin = 'round'; g.beginPath(); g.moveTo(16, 90); g.lineTo(16, 108); g.lineTo(78, 108); g.stroke(); }
    circulo(g, 46, 108, 7.5, '#5d1512'); circulo(g, 46, 107.4, 5.8, '#d9402f'); caja(g, 41, 106, 10, 2.8, 1, '#ffb9a8');
    caja(g, 2, 2, 120, 100, 34, '#39464d'); caja(g, 4, 3, 116, 96, 32, '#e6eef1'); caja(g, 7, 6, 110, 91, 30, '#a9b9c0');
    caja(g, 8.5, 7.5, 107, 88, 29, '#3f9fc8'); caja(g, 11, 10, 102, 83, 27, '#39464d'); caja(g, 12, 11, 100, 82, 26, '#f4f8f9');
    caja(g, 14, 13, 96, 78, 24, '#71828a'); caja(g, 16, 17, 92, 73, 22, '#a3b4bb');
    // Reflejos del acero pulido.
    g.save(); g.beginPath(); g.roundRect(16, 17, 92, 73, 22); g.clip(); g.fillStyle = 'rgba(255,255,255,.35)'; for (const [x, w] of [[30, 16], [54, 7]]) { g.beginPath(); g.moveTo(x + 26, 15); g.lineTo(x + 26 + w, 15); g.lineTo(x + w - 14, 92); g.lineTo(x - 14, 92); g.fill(); } g.restore();
    // Tablero de temperatura.
    caja(g, 73, 93, 38, 25, 4, '#1b2226'); caja(g, 74, 93, 36, 22, 4, '#f1f4f2'); caja(g, 77, 96, 21, 14, 2, '#17363a'); caja(g, 80, 101, 13, 4, 1, '#6fe0a0'); circulo(g, 104, 99, 3, '#e2433a'); circulo(g, 104, 107.5, 3, '#4fb35a');
  },
  // Solo el contenido: café con baba y espuma dentro de cada tina.
  lleno(g, nivel) {
    TINAS[nivel].forEach(([x, y, w, h, r], i) => {
      g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
      g.fillStyle = '#e6c67e'; g.fillRect(x, y, w, h);
      for (let n = 0, total = Math.round(w * h / 88); n < total; n++) {
        const a = x + 3 + azar(n, 4 + i * 9, 62) * (w - 6), b = y + 3 + azar(n, 5 + i * 9, 62) * (h - 6);
        if (n % 4) { g.save(); g.translate(a, b); g.rotate(n); g.fillStyle = n % 3 ? '#f7e9bd' : '#cf9f4b'; g.beginPath(); g.ellipse(0, 0, 5, 3.3, 0, 0, TAU); g.fill(); g.restore(); }
        else { circulo(g, a, b, 4.2, 'rgba(255,250,228,.85)'); circulo(g, a, b, 2.6, '#e6c67e'); }
      }
      g.restore();
    });
  },
  // Agitador de paletas sobre un eje central.
  // La baba del café fermenta: burbujea.
  mueve: (nivel) => burbujas([[[40, 44, 6], [76, 56, 7], [52, 78, 5], [84, 84, 5]], [[28, 34, 5], [42, 66, 6], [82, 30, 6], [96, 62, 5]], [[34, 34, 5], [92, 40, 6], [60, 82, 5]]][nivel]),
  gira: (nivel) => nivel < 2 ? null : { x: 62, y: 52, lado: 72, dibuja(g) {
    g.translate(36, 36);
    for (let n = 0; n < 3; n++) { g.save(); g.rotate(n * TAU / 3); caja(g, -4, -30, 8, 30, 2, '#2c363c'); caja(g, -2, -29, 4, 29, 1, '#dfe8eb'); caja(g, -11, -34, 22, 9, 3, '#2c363c'); caja(g, -9, -32, 18, 5, 2, '#eef4f6'); g.restore(); }
    circulo(g, 0, 0, 10, '#2c363c'); circulo(g, 0, 0, 7.8, '#e07b2c'); circulo(g, -2, -2.2, 2.4, '#ffd09a');
  } },
  brilla: (g, nivel) => {
    if (nivel === 2) { caja(g, 80, 101, 15, 4, 1, '#c8ffdf'); circulo(g, 104, 107.5, 3, '#a5f59a'); }
    // En la de acero las burbujas van a los lados, fuera del giro de las paletas.
    if (nivel === 2) { for (const [x, y] of [[22, 40], [25, 66], [31, 82], [101, 44], [97, 72], [90, 21]]) { circulo(g, x, y, 3.8, '#fffdf0'); circulo(g, x, y, 2, '#f0dba0'); } return; }
    TINAS[nivel].forEach(([x, y, w, h], i) => { for (let n = 0; n < 5; n++) {
      const a = n * TAU / 5 + i + .6, px = x + w / 2 + Math.cos(a) * w * .33, py = y + h / 2 + Math.sin(a) * h * .36;
      circulo(g, px, py, 3.8, '#fffdf0'); circulo(g, px, py, 2, '#f0dba0'); } });
  },
};
