import { azar, caja, circulo } from './trazos';
import { onda } from './moviles';

const PULPA = ['#9c3238', '#6d2a2a', '#8c2f35', '#7d8a3a', '#54351f'], MADURO = ['#3a2416', '#452b1a', '#2f1c11'];
// Relleno de material dentro de un rectángulo, recortado.
function relleno(g, x, y, w, h, fondo, tonos, cuantos, r, s) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); caja(g, x, y, w, h, 0, fondo);
  for (let n = 0; n < cuantos; n++) circulo(g, x + azar(n, 1, s) * w, y + azar(n, 2, s) * h, r + azar(n, 3, s) * r * .8, tonos[n % tonos.length]);
  g.restore();
}
function lombriz(g, x, y, t = 1) {
  g.strokeStyle = '#e39584'; g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
  g.quadraticCurveTo(x + 6 * t, y - 6 * t, x + 10 * t, y + t); g.quadraticCurveTo(x + 13 * t, y + 6 * t, x + 17 * t, y + t); g.stroke();
}
// Muro de ladrillo visto por encima: una hilada de piezas con pega clara.
function muro(g, x, y, w, h) {
  const a = w > h, largo = Math.max(w, h), n = Math.round(largo / 14), p = largo / n;
  caja(g, x, y, w, h, 2, '#6b2c1a'); caja(g, x + 1, y + 1, w - 2, h - 2, 1, '#d9b897');
  for (let k = 0; k < n; k++) {
    const bx = a ? x + k * p + 1.2 : x + 1.6, by = a ? y + 1.6 : y + k * p + 1.2, bw = a ? p - 2.4 : w - 3.2, bh = a ? h - 3.2 : p - 2.4;
    caja(g, bx, by, bw, bh, 1, ['#b9512f', '#a84527', '#c65f3a'][Math.floor(azar(k, x + y, 9) * 3)]); caja(g, bx + 1, by + 1, bw - 2, 2, 0, '#de8459');
  }
}
const guadua = (g, x, y, w, h) => { const a = w > h, n = Math.max(1, Math.round(Math.max(w, h) / 24)); caja(g, x, y, w, h, 5, '#6d6420'); caja(g, x + 1, y + 1, w - 2, h - 3, 4, '#c9bd5c'); if (a) caja(g, x + 3, y + 2, w - 6, 2.4, 1, '#ece39a'); else caja(g, x + 2, y + 3, 2.4, h - 6, 1, '#ece39a'); for (let k = 1; k < n; k++) { if (a) caja(g, x + k * w / n, y, 3, h, 1, '#7d7328'); else caja(g, x, y + k * h / n, w, 3, 1, '#7d7328'); } };
const amarre = (g, x, y) => { caja(g, x, y, 12, 12, 2, '#8a6a3b'); caja(g, x + 1, y + 3, 10, 2, 0, '#dcbf85'); caja(g, x + 1, y + 7, 10, 2, 0, '#dcbf85'); };
// Un solo espacio: todo revuelto en un cajón.
function unCajon(g) {
  caja(g, 14, 18, 100, 98, 7, 'rgba(20,30,20,.32)');
  relleno(g, 16, 16, 90, 88, '#4a3018', ['#3a2416', '#54351f', '#6d2a2a', '#6f7a34'], 70, 6, 65);
  for (const x of [11, 98]) guadua(g, x, 9, 12, 101); for (const y of [11, 97]) guadua(g, 10, y, 101, 12);
  for (const x of [11, 98]) for (const y of [11, 97]) amarre(g, x, y);
}
// Dos cajones de guadua: la pulpa fresca en uno y, en el otro, el abono ya negro.
function dosCajones(g) {
  caja(g, 8, 12, 113, 111, 7, 'rgba(20,30,20,.32)');
  relleno(g, 12, 12, 44, 96, '#54351f', PULPA, 60, 5, 21); relleno(g, 66, 12, 44, 96, '#2f1c11', MADURO, 46, 4, 22);
  for (const x of [3, 47, 60, 104]) guadua(g, x, 3, 13, 114);
  for (const y of [4, 103]) { guadua(g, 3, y, 57, 13); guadua(g, 61, y, 57, 13); }
  for (const x of [4, 47, 62, 105]) for (const y of [4, 103]) amarre(g, x, y);
}
function cajonesLadrillo(g) {
  caja(g, 9, 13, 113, 110, 4, 'rgba(20,30,20,.32)');
  relleno(g, 12, 30, 46, 80, '#54351f', PULPA, 60, 5, 21); relleno(g, 64, 30, 46, 80, '#3a2416', MADURO, 40, 4, 22);
  muro(g, 4, 30, 13, 88); muro(g, 105, 30, 13, 88); muro(g, 55, 30, 12, 80); muro(g, 4, 106, 114, 13);
  // Techo de zinc sobre madera: tapa la mitad de atrás y da sombra al material.
  caja(g, 17, 46, 88, 8, 0, 'rgba(20,14,8,.4)'); caja(g, 2, 3, 118, 46, 3, '#4c5f66'); caja(g, 4, 4, 114, 42, 2, '#93abb1');
  for (let k = 0; k < 10; k++) { caja(g, 6 + k * 11.4, 4, 4.5, 42, 1, '#c6d6d8'); caja(g, 11.5 + k * 11.4, 4, 2.4, 42, 0, '#6f878e'); }
  caja(g, 2, 22, 118, 6, 1, '#6b4423'); caja(g, 3, 22, 116, 2.4, 1, '#a9743f');
}
/** @type {import("./trazos").Diseno} */
export const compostera = {
  lado: 2, estados: ['lleno'],
  dibuja(g, nivel) { [unCajon, dosCajones, cajonesLadrillo][nivel](g); },
  gira: null,
  // Las lombrices se retuercen mientras hacen el abono.
  mueve: (nivel) => [[[30, 40], [64, 34], [46, 64], [72, 76], [28, 88]], [[76, 34], [84, 60], [75, 88]], [[73, 62], [85, 79], [71, 95]]][nivel].map(([x, y], k) => ({ x: x - 3, y: y - 7, ancho: 23, alto: 14, dibuja: (g) => lombriz(g, x, y), como: (t) => ({ x: onda(t, 3.1 + k * 0.4, k * 0.3) * 4, y: onda(t, 2.3 + k * 0.3, k * 0.5) * 2, gira: onda(t, 1.7 + k * 0.2, k * 0.2) * 0.5 }) })),
  brilla: null,
};
