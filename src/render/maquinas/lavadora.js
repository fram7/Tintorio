import { TAU, azar, caja, circulo } from './trazos';
import { burbujas, onda } from './moviles';

// Canal de correteo: el mismo recorrido en S; lo que evoluciona es quién empuja el café.
const CARRILES = [12, 46, 80];
const canalS = (g, n) => {
  const [borde, losa, luz, fondo, agua] = [['#8a867c', '#c4beb0', '#d6d1c4', '#4d7f92', '#69c0e4'], ['#7f9aa3', '#f1f5f3', '#ffffff', '#2c6d8c', '#69c0e4']][n];
  caja(g, 8, 13, 114, 110, 5, 'rgba(20,30,20,.32)'); caja(g, 5, 5, 112, 112, 5, borde); caja(g, 6, 5, 110, 108, 5, losa);
  if (n) caja(g, 9, 6, 104, 3, 1.5, luz);
  if (n) { g.strokeStyle = '#c3d2d4'; g.lineWidth = 1.6; for (let k = 16; k < 112; k += 11) { g.beginPath(); g.moveTo(k, 7); g.lineTo(k, 111); g.moveTo(8, k); g.lineTo(114, k); g.stroke(); } } // Enchape blanco.
  for (const y of CARRILES) caja(g, 13, y, 96, 24, 3, fondo);
  caja(g, 85, 12, 24, 58, 3, fondo); caja(g, 13, 46, 24, 58, 3, fondo);
  for (const y of CARRILES) caja(g, 15, y + 2, 92, 20, 2, agua);
  caja(g, 87, 14, 20, 54, 2, agua); caja(g, 15, 48, 20, 54, 2, agua);
  g.strokeStyle = 'rgba(235,250,255,.85)'; g.lineWidth = 2.2; g.lineCap = 'round';
  for (let k = 0; k < 12; k++) { const y = [19, 53, 87][k % 3] + azar(k, 3, 63) * 10, x = 22 + azar(k, 4, 63) * 66; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 7, y - 3, x + 14, y); g.stroke(); }
  for (let k = 0; k < 44; k++) grano(g, 18 + azar(k, 1, 63) * 84, [18, 52, 86][k % 3] + azar(k, 2, 63) * 13, k);
  caja(g, 3, 18, 14, 10, 3, '#5d6b70'); caja(g, 105, 88, 14, 9, 2, agua);
};
const grano = (g, x, y, k) => { g.save(); g.translate(x, y); g.rotate(k); g.fillStyle = k % 2 ? '#f5eccb' : '#e0cf9c'; g.beginPath(); g.ellipse(0, 0, 4, 2.7, 0, 0, TAU); g.fill(); g.restore(); };
const pala = (g) => { g.save(); g.translate(64, 60); g.rotate(-0.62); caja(g, -44, -2.4, 72, 5.4, 2, '#54371f'); caja(g, -44, -3, 72, 4.4, 2, '#c08a50'); caja(g, 24, -12, 9, 24, 2, '#54371f'); caja(g, 25, -11.5, 7, 22, 2, '#a9733f'); g.restore(); };
// Rastrillo de acero, con cabo azul, que arrastra el café de una pasada.
const rastrillo = (g) => {
  g.save(); g.translate(62, 60); g.rotate(-0.62);
  caja(g, -52, 1, 82, 7, 3, 'rgba(20,30,20,.3)'); caja(g, -54, -4, 84, 8, 3, '#174564'); caja(g, -53, -3.5, 82, 5, 2, '#3d8fc4'); caja(g, -54, -4, 16, 8, 3, '#25211f');
  caja(g, 25, -14, 9, 28, 3, '#2f3a40'); caja(g, 26.5, -13, 5.5, 25.5, 2, '#c9d4d8');
  for (let k = 0; k < 4; k++) { caja(g, 32, -13.5 + k * 7.3, 10, 5, 2, '#2f3a40'); caja(g, 32, -12.5 + k * 7.3, 8.5, 2.8, 1.4, '#eef4f5'); }
  g.restore();
};
// Canal redondo: el agua da la vuelta sola y dos rastrillos barren el café.
const redondo = (g) => {
  caja(g, 8, 13, 114, 110, 14, 'rgba(20,30,20,.32)'); caja(g, 4, 4, 114, 114, 14, '#6d8791'); caja(g, 6, 5, 110, 110, 13, '#e6eef0'); caja(g, 14, 7, 94, 3, 1.5, '#ffffff');
  circulo(g, 61, 61, 51, '#2c6d8c'); circulo(g, 61, 61, 48, '#69c0e4');
  g.lineCap = 'round'; g.strokeStyle = 'rgba(235,250,255,.85)'; g.lineWidth = 2.6; for (let k = 0; k < 9; k++) { const r = [26, 34, 42][k % 3], v = k * 0.75; g.beginPath(); g.arc(61, 61, r, v, v + 0.42); g.stroke(); }
  for (let k = 0; k < 46; k++) { const v = k * 2.4, r = 22 + azar(k, 1, 63) * 22; grano(g, 61 + Math.cos(v) * r, 61 + Math.sin(v) * r, k); }
  circulo(g, 61, 61, 17, '#2c6d8c'); circulo(g, 61, 60, 15, '#e6eef0');
  caja(g, 3, 18, 16, 11, 3, '#5d6b70'); caja(g, 105, 92, 15, 10, 3, '#69c0e4');
};
const barredor = (g) => {
  g.translate(50, 50);
  for (let k = 0; k < 2; k++) {
    g.rotate(TAU / 2); caja(g, 8, -1, 39, 8, 3, 'rgba(15,50,70,.35)'); caja(g, 6, -4, 40, 8, 3, '#174564'); caja(g, 7, -3.5, 38, 5, 2, '#3d8fc4');
    for (let d = 0; d < 4; d++) { caja(g, 19 + d * 7, 2, 5, 13, 2, '#2f3a40'); caja(g, 20 + d * 7, 2, 2.8, 11.5, 1.4, '#eef4f5'); }
  }
  circulo(g, 0, 0, 11, '#174564'); circulo(g, 0, -0.5, 9, '#3d8fc4'); circulo(g, 0, -0.5, 4, '#e6eef0');
};
/** @type {import("./trazos").Diseno} */
export const lavadora = {
  lado: 2, estados: ['lleno'],
  dibuja(g, nivel) { if (nivel === 2) { redondo(g); return; } canalS(g, nivel); },
  // Quien lava empuja el café por el canal.
  mueve: (nivel) => nivel === 2 ? burbujas([[30, 40, 5], [88, 78, 6], [42, 92, 4]], '#eafcff') : [{ x: 6, y: 14, ancho: 110, alto: 92, eje: [28, 88], dibuja: [pala, rastrillo][nivel], como: (t) => ({ x: onda(t, 1.8) * 6, y: -onda(t, 1.8) * 4, gira: onda(t, 1.8, 0.25) * 0.14 }) }],
  gira: (nivel) => nivel === 2 ? { x: 61, y: 61, lado: 100, dibuja: barredor } : null,
  brilla: null,
};
