import { TAU, azar, caja, circulo } from './trazos';

const TONOS_MQ = { seco: ['#f7d774', '#e9c257', '#fbe59b'], honey: ['#e58a35', '#c96f22', '#f5b05c'], natural: ['#a5282b', '#7d2a2a', '#c94a3a'] };
const SOMBRA_MQ = 'rgba(20,30,20,.32)';
// Grano regado dentro de un rectángulo; «paso» chico = capa más llena.
function granoMQ(g, x, y, w, h, paso, tonos, s) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const c = Math.ceil(w / paso), f = Math.ceil(h / paso);
  for (let i = 0; i < c; i++) for (let j = 0; j < f; j++) {
    g.save(); g.translate(x + (i + .15 + azar(i, j, s) * .7) * w / c, y + (j + .15 + azar(i, j, s + 1) * .7) * h / f); g.rotate(azar(i, j, s + 2) * 3);
    g.fillStyle = tonos[Math.floor(azar(i, j, s + 3) * 3)]; g.beginPath(); g.ellipse(0, 0, 4.6, 3.1, 0, 0, TAU); g.fill(); g.restore();
  }
  g.restore();
}
// Bandeja con borde, fondo y grano.
function bandejaMQ(g, x, y, w, h, borde, claro, fondo, paso, tonos, s) {
  caja(g, x, y, w, h, 3, borde); caja(g, x + 1.5, y + 1.5, w - 3, h - 4, 2, claro); caja(g, x + 4, y + 4, w - 8, h - 9, 1, fondo);
  granoMQ(g, x + 4, y + 4, w - 8, h - 9, paso, tonos, s);
}
function reflejoMQ(g, x, y, w, h, corre, a) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x + corre, y); g.lineTo(x + corre + w, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill(); }
// Guadua: caña con nudos, acostada o parada.
function guaduaMQ(g, x, y, largo, parada) {
  g.save(); g.translate(x, y); if (parada) { g.rotate(Math.PI / 2); g.scale(1, -1); }
  caja(g, 0, 0, largo, 9, 3, '#6b5a22'); caja(g, 1, 1, largo - 2, 6.5, 3, '#b9a144'); caja(g, 2, 1.8, largo - 4, 2, 1, '#dccb74');
  for (let k = 14; k < largo - 6; k += 25) caja(g, k, 0, 2.6, 9, 1, '#6b5a22'); g.restore();
}
/** @type {import("./trazos").Diseno} */
export const marquesina = {
  lado: 3, estados: ['seco', 'honey', 'natural'],
  dibuja(g, nivel, estado) {
    const t = TONOS_MQ[estado];
    if (nivel === 0) { // Ranchito de guadua: cuatro cuadros apretados, plástico remendado y zinc viejo.
      caja(g, 33, 24, 136, 160, 6, SOMBRA_MQ); caja(g, 28, 20, 134, 158, 4, '#6f4a28'); caja(g, 32, 24, 126, 150, 3, '#a2743c');
      granoMQ(g, 36, 52, 118, 118, 10, t, 64);
      caja(g, 32, 24, 126, 150, 3, 'rgba(214,240,245,.16)'); reflejoMQ(g, 40, 50, 24, 122, 40, .3);
      g.save(); g.translate(128, 146); g.rotate(-.16); caja(g, -13, -10, 26, 20, 2, 'rgba(255,255,255,.5)'); g.restore();
      guaduaMQ(g, 91, 40, 138, true); guaduaMQ(g, 26, 108, 138); guaduaMQ(g, 26, 170, 138); guaduaMQ(g, 24, 28, 154, true); guaduaMQ(g, 157, 28, 154, true);
      caja(g, 24, 16, 148, 42, 3, 'rgba(20,20,15,.36)'); caja(g, 20, 10, 150, 42, 3, '#5f6b70');
      for (let k = 0; k < 18; k++) caja(g, 21.5 + k * 8.2, 11, 7, 39 - (k % 5 === 2 ? 3 : 0), 2, k % 6 === 2 || k === 13 ? '#b9774a' : k % 2 ? '#c6d0d1' : '#9eabae');
      caja(g, 20, 28, 150, 4, 1, '#eef3f3');
    } else if (nivel === 1) { // Túnel de madera: seis paseras separadas por pasillos, arcos y teja nueva.
      caja(g, 11, 12, 178, 174, 7, SOMBRA_MQ); caja(g, 5, 6, 180, 176, 6, '#6f4a28'); caja(g, 8, 9, 174, 170, 4, '#d8cfb8');
      for (let f = 0; f < 2; f++) for (let c = 0; c < 3; c++) { const x = 14 + c * 56, y = 54 + f * 62; caja(g, x + 3, y + 5, 50, 55, 3, 'rgba(60,45,25,.4)'); bandejaMQ(g, x, y, 50, 56, '#5e3b1c', '#c08a50', '#7a4f2a', 7.6, t, 70 + f * 3 + c); }
      caja(g, 8, 40, 174, 139, 4, 'rgba(214,240,245,.1)'); reflejoMQ(g, 22, 44, 22, 134, 46, .28); reflejoMQ(g, 52, 44, 8, 134, 46, .28);
      for (const y of [109, 173]) { caja(g, 5, y, 180, 8, 3, '#6f4a28'); caja(g, 6, y + 1, 178, 4, 2, '#d9a767'); }
      for (const x of [4, 178]) { caja(g, x, 8, 9, 174, 3, '#5e3b1c'); caja(g, x + 1.5, 10, 4, 170, 2, '#d9a767'); }
      tejaMQ(g);
    } else { // Invernadero de acero: bandejas largas en tres pisos, techo de policarbonato con ventana cenital.
      caja(g, 9, 10, 182, 178, 6, SOMBRA_MQ); caja(g, 2, 2, 186, 182, 6, '#46545b'); caja(g, 5, 5, 180, 176, 4, '#c9cfc4');
      caja(g, 90, 48, 10, 133, 0, '#e6e8dc');
      for (let f = 0; f < 2; f++) for (const x of [12, 101]) {
        const y = 50 + f * 66; caja(g, x + 4, y + 6, 77, 60, 3, 'rgba(40,50,55,.4)');
        // Los pisos de abajo asoman por delante, cada uno con su capa de grano.
        for (let p = 2; p >= 0; p--) bandejaMQ(g, x, y + p * 11, 77, 39, '#46545b', '#f1f5f5', '#77807a', 5.2, t, 80 + f * 9 + p * 2 + x);
        for (const p of [1, 2]) caja(g, x + 1.5, y + 39 + (p - 1) * 11, 74, 2.5, 0, 'rgba(20,30,35,.4)');
      }
      caja(g, 5, 111, 180, 5, 0, '#46545b'); caja(g, 5, 111.5, 180, 3, 0, '#9fd3e6');
      reflejoMQ(g, 18, 48, 20, 133, 46, .24); reflejoMQ(g, 112, 48, 20, 133, 46, .24);
      for (const x of [2, 181]) { caja(g, x, 4, 7, 180, 3, '#46545b'); caja(g, x + 1.5, 6, 4, 176, 2, '#9fd3e6'); }
      caja(g, 2, 8, 186, 44, 3, 'rgba(20,30,35,.3)'); caja(g, 0, 0, 190, 45, 4, '#46545b');
      for (let k = 0; k < 6; k++) { const x = 3 + k * 31; caja(g, x, 3, 28, 39, 2, '#8ccbe2'); caja(g, x, 3, 28, 12, 2, '#c4e8f2'); }
      caja(g, 18, 17, 48, 17, 2, '#23333b'); caja(g, 18, 11, 48, 12, 2, '#f1f5f5'); caja(g, 20, 13, 44, 7, 1, '#c4e8f2');
      caja(g, 124, 17, 48, 17, 2, '#23333b'); caja(g, 124, 11, 48, 12, 2, '#f1f5f5'); caja(g, 126, 13, 44, 7, 1, '#c4e8f2');
      circulo(g, 97, 26, 24, SOMBRA_MQ); circulo(g, 95, 23, 23, '#46545b'); circulo(g, 95, 23, 21, '#f1f5f5'); circulo(g, 95, 23, 17.5, '#23333b');
    }
  },
  gira: (nivel) => nivel < 2 ? null : { x: 95, y: 23, lado: 36, dibuja(g) {
    for (let k = 0; k < 4; k++) { g.save(); g.translate(18, 18); g.rotate(k * TAU / 4); g.fillStyle = '#aeb8bb'; g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(9, -11, 15, -5); g.quadraticCurveTo(15, 2, 0, 3); g.fill(); g.restore(); }
    circulo(g, 18, 18, 5, '#46545b'); circulo(g, 18, 18, 3.2, '#f1f5f5');
  } },
  brilla: null,
};
// Techo a dos aguas de teja de barro.
function tejaMQ(g) {
  caja(g, 3, 8, 186, 46, 3, 'rgba(20,20,15,.36)'); caja(g, 0, 1, 190, 46, 3, '#7a3018');
  for (let k = 0; k < 17; k++) { const x = 1.5 + k * 11; caja(g, x, 2, 10, 20, 3, '#d9774a'); caja(g, x, 25, 10, 20, 3, '#b9552f'); caja(g, x + 2, 4, 3, 16, 1, '#eb9a6c'); caja(g, x + 2, 27, 3, 15, 1, '#d0693f'); }
  caja(g, 0, 20, 190, 7, 3, '#7a3018'); caja(g, 1, 20.5, 188, 4, 2, '#f0ab7f');
}
