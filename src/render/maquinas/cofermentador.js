import { TAU, caja, circulo } from './trazos';
import { burbujas } from './moviles';

/** Lo que tiñe cada fruta: el jugo, su borde y las gotas entre la cereza. */
const TINTE = { naranja: ['#ff9d2e', '#c95a10', '#f08a2a'], maracuya: ['#ffd83a', '#b8860f', '#ffd02e'], lulo: ['#a9cf4a', '#55801c', '#a9cf4a'], vacio: ['#c3ced2', '#5d6b72', '#8c1a17'] };
const RUEDAS = { naranja: ['#fff0c4', '#ff9d2e', '#fff0c4'], lulo: ['#e07a1c', '#a9cf4a', '#eaf5b8'] };
// Rodaja de naranja o de lulo; el maracuyá es media fruta morada con pulpa amarilla y pepas.
function rodaja(g, x, y, r, fruta) {
  if (fruta === 'vacio') return;
  circulo(g, x + 1, y + 2, r + 1.5, 'rgba(60,15,8,.45)');
  if (fruta === 'maracuya') {
    circulo(g, x, y, r + 1.5, '#6b2a5e'); circulo(g, x, y, r - .5, '#fff0c4'); circulo(g, x, y, r - 2, '#ffd02e');
    for (let k = 0; k < 5; k++) circulo(g, x + Math.cos(k * TAU / 5) * r * .45, y + Math.sin(k * TAU / 5) * r * .45, 1.4, '#33241a');
    return;
  }
  const [borde, pulpa, gajo] = RUEDAS[fruta];
  circulo(g, x, y, r + (fruta === 'lulo' ? 2.4 : 1.5), borde); circulo(g, x, y, r, pulpa); g.strokeStyle = gajo; g.lineWidth = 1.5;
  for (let k = 0; k < 4; k++) { const a = k * TAU / 8 + .2, c = Math.cos(a) * r, s = Math.sin(a) * r; g.beginPath(); g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); g.stroke(); }
}
// Tanque azul visto desde arriba, lleno de cereza.
function tanque(g, x, y, r, ancho, fruta) {
  circulo(g, x + r * .11, y + r * .13, r, 'rgba(20,30,20,.32)');
  circulo(g, x, y, r, '#0f3556'); circulo(g, x, y - 1, r - 2.5, '#2f7fb5'); circulo(g, x, y - 1.5, r - ancho * .5, '#7cc8ea');
  circulo(g, x, y, r - ancho, '#123f63'); const R = r - ancho - 3; circulo(g, x, y, R, fruta === 'vacio' ? '#6d1512' : '#c4501c');
  for (let n = 0; n < 60; n++) { const a = n * 2.4, d = Math.sqrt(n) * 6.2; if (d < R - 4) circulo(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 4.4, n % 4 ? '#a8201c' : TINTE[fruta][2]); }
}
function linea(g, ancho, color, ...p) { g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(...p.slice(2)); else g.lineTo(p[2], p[3]); g.stroke(); }
const FRASCOS = [27, 53, 79];
const paleta = (g) => {
      linea(g, 9, '#4a3018', 72, 62, 96, 22); linea(g, 5.5, '#c79a58', 72, 62, 96, 22);
      g.save(); g.translate(70, 65); g.rotate(.54); caja(g, -9, -8, 18, 24, 6, '#4a3018'); caja(g, -6.5, -5.5, 13, 19, 4, '#c79a58'); g.restore();
};
/** @type {import("./trazos").Diseno} */
export const cofermentador = {
  lado: 2, estados: ['naranja', 'maracuya', 'lulo', 'vacio'],
  dibuja(g, nivel, fruta) {
    const [jugo, borde] = TINTE[fruta];
    if (nivel === 0) { // Caneca plástica con dos asas y una paleta de palo.
      for (const x of [9, 97]) { caja(g, x, 50, 18, 26, 7, '#0f3556'); caja(g, x + 4, 55, 10, 15, 4, '#2f7fb5'); }
      tanque(g, 62, 63, 46, 11, fruta);
      rodaja(g, 47, 52, 9, fruta); rodaja(g, 78, 80, 8.5, fruta); rodaja(g, 45, 77, 7, fruta);
    } else if (nivel === 1) { // Tanque grande, tapa de acero de media luna y embudo de fruta.
      tanque(g, 61, 65, 52, 11, fruta);
      rodaja(g, 40, 82, 9, fruta); rodaja(g, 61, 94, 8, fruta); rodaja(g, 75, 78, 7.5, fruta);
      const media = (r, y, c) => { g.fillStyle = c; g.beginPath(); g.arc(61, y, r, Math.PI, TAU); g.closePath(); g.fill(); };
      media(48, 69, 'rgba(40,12,8,.45)'); media(48, 65, '#4d5f69'); media(45, 62.5, '#b4c4cc');
      linea(g, 4, '#e6eef0', 24, 50, 29, 36, 40, 27);
      for (const x of [27, 95]) caja(g, x - 5, 60, 10, 10, 3, '#33424a');
      circulo(g, 64, 34, 25, 'rgba(20,30,40,.32)'); circulo(g, 61, 29, 25, borde); circulo(g, 61, 28, 22.5, jugo); circulo(g, 61, 29, 18, '#3a2a20');
      rodaja(g, 53, 25, 7.5, fruta); rodaja(g, 69, 25, 6.5, fruta); rodaja(g, 62, 38, 6.5, fruta);
      circulo(g, 97, 91, 13, '#33241a'); circulo(g, 97, 91, 10, '#fff7de'); linea(g, 3, '#c8352b', 97, 92, 102, 85);
    } else { // Planta sobre patín de acero: tres frascos dosifican solos, agitador, sondas y pantalla.
      caja(g, 11, 13, 113, 109, 10, 'rgba(20,30,20,.32)'); caja(g, 4, 4, 114, 113, 10, '#0f3556'); caja(g, 7, 6, 108, 107, 8, '#2a6d9c');
      caja(g, 7, 6, 108, 37, 8, '#4d5f69'); caja(g, 7, 6, 108, 34, 8, '#b4c4cc'); caja(g, 13, 8, 88, 3, 1.5, '#e6eef0');
      tanque(g, 53, 75, 37, 7, fruta);
      rodaja(g, 37, 68, 7, fruta); rodaja(g, 66, 68, 7, fruta); rodaja(g, 52, 95, 7, fruta);
      for (const x of FRASCOS) {
        const fin = 53 + (x - 53) * .55; linea(g, 6.5, borde, x, 34, fin, 50); linea(g, 3.5, jugo, x, 34, fin, 50);
        circulo(g, x + 2, 27, 12.5, 'rgba(20,30,40,.32)'); circulo(g, x, 24, 12.5, '#0f3556'); circulo(g, x, 24, 10, jugo); circulo(g, x - 3.5, 20.5, 2.8, '#fffbe6');
      }
      linea(g, 3, '#33241a', 82, 66, 92, 62, 100, 72); linea(g, 3, '#c8352b', 80, 95, 92, 108, 100, 94);
      circulo(g, 82, 66, 4.5, '#33241a'); circulo(g, 80, 95, 4.5, '#c8352b');
      caja(g, 92, 63, 24, 38, 4, 'rgba(10,20,30,.35)'); caja(g, 90, 60, 24, 38, 4, '#1d2a31'); caja(g, 93, 63, 18, 24, 2, '#4fd6c0'); linea(g, 2.8, '#0f4a4a', 96, 81, 101, 63, 108, 73);
      circulo(g, 97.5, 92.5, 2.4, '#ffb02e'); circulo(g, 106, 92.5, 2.4, '#7be06a');
    }
  },
  // A mano se revuelve con la paleta; todos burbujean.
  mueve: (nivel) => [
    ...burbujas([[[56, 62, 5], [84, 62, 6], [58, 88, 5]], [[52, 82, 5], [86, 88, 6], [74, 92, 4]], [[36, 90, 4], [70, 86, 5]]][nivel]),
    ...(nivel ? [] : [{ x: 50, y: 12, ancho: 56, alto: 74, eje: [96, 22], dibuja: paleta, como: (t) => ({ x: Math.cos(t * 3) * 7 - 7, y: Math.sin(t * 3) * 6, gira: Math.sin(t * 3 + 1) * 0.12 }) }]),
  ],
  gira: (nivel) => nivel < 2 ? null : { x: 53, y: 75, lado: 60, dibuja(g) {
    for (let k = 0; k < 3; k++) { g.save(); g.translate(30, 30); g.rotate(k * TAU / 3 + .5); caja(g, 0, -4, 26, 8, 4, '#3f525d'); caja(g, 0, -2.5, 24.5, 4.5, 2, '#e6eef0'); g.restore(); }
    circulo(g, 30, 30, 8, '#3f525d'); circulo(g, 30, 30, 5.5, '#e6eef0');
  } },
  brilla(g, nivel) {
    const b = [[[38, 62, 3], [55, 68, 2.5], [62, 38, 3], [60, 88, 2.5]], [[29, 76, 3], [50, 77, 2.5], [78, 95, 3], [49, 95, 2.5]], [[36, 84, 2.5], [70, 84, 2.5], [44, 57, 2.5]]][nivel];
    for (const [x, y, r] of b) { circulo(g, x, y, r, '#ffe2b0'); circulo(g, x, y, r - 1.2, '#f08a4a'); }
    if (nivel === 2) { circulo(g, 97.5, 92.5, 3.2, '#ffe08a'); circulo(g, 106, 92.5, 3.2, '#c8ffb0'); }
  },
};
