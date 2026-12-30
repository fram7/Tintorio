import { TAU, azar, caja, circulo } from './trazos';

/** @type {import("./trazos").Diseno} */
export const camas = (() => {
  const TONOS = { vacio: null, honey: ['#e58a35', '#c96f22', '#f5b05c'], natural: ['#a5282b', '#7d2a2a', '#c94a3a'], bio: ['#6d3a8c', '#4a2466', '#9a62bb'] };
  const SOMBRA = 'rgba(20,30,20,.32)';
  const linea = (g, color, ancho, ...p) => { g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  // Piso del lote: tierra pisada (0 y 1) o gravilla (2); une las camas en una sola máquina.
  const piso = (g, borde, fondo, claro, oscuro) => {
    caja(g, 3, 3, 186, 186, 16, borde); caja(g, 6, 6, 180, 180, 14, fondo);
    for (let n = 0; n < 46; n++) { g.fillStyle = n % 2 ? claro : oscuro; g.beginPath(); g.ellipse(14 + azar(n, 1, 31) * 164, 14 + azar(n, 2, 31) * 164, 2 + azar(n, 3, 31) * 3, 1.8, 0, 0, TAU); g.fill(); }
  };
  // Malla de la cama con el café regado encima.
  const malla = (g, x, y, w, h, paso, fondo, hilo, tonos, s) => {
    caja(g, x, y, w, h, 2, fondo);
    for (let i = paso / 2; i < w; i += paso) linea(g, hilo, 1.4, x + i, y + 1, x + i, y + h - 1);
    for (let j = paso / 2; j < h; j += paso) linea(g, hilo, 1.4, x + 1, y + j, x + w - 1, y + j);
    if (tonos) for (let n = 0; n < w * h / 34; n++) { g.save(); g.translate(x + 6 + azar(n, s, 74) * (w - 12), y + 4 + azar(n, s, 75) * (h - 8)); g.rotate(azar(n, s, 76) * 3); g.fillStyle = tonos[n % 3]; g.beginPath(); g.ellipse(0, 0, 4.4, 3.1, 0, 0, TAU); g.fill(); g.restore(); }
  };
  const guadua = (g, x, y, w, h) => { // vara con nudos
    const a = w > h; caja(g, x, y, w, h, 4, '#7a6a2c'); caja(g, x + 1.5, y + 1.5, w - 3, h - 3, 3, '#c9b155');
    if (a) caja(g, x + 3, y + 2, w - 6, 2, 1, '#eadb8c'); else caja(g, x + 2, y + 3, 2, h - 6, 1, '#eadb8c');
    for (let k = 22; k < (a ? w : h) - 6; k += 30) a ? caja(g, x + k, y, 2.5, h, 1, '#7a6a2c') : caja(g, x, y + k, w, 2.5, 1, '#7a6a2c');
  };
  const camaGuadua = (g, y, h, t) => {
    caja(g, 14, y + 14, 174, h, 6, SOMBRA); for (const x of [16, 91, 166]) caja(g, x, y + h - 6, 10, 18, 3, '#6b5a24');
    malla(g, 12, y + 6, 168, h - 12, 8, '#4d5148', 'rgba(214,220,200,.5)', t, 0);
    guadua(g, 6, y, 180, 10); guadua(g, 6, y + h - 10, 180, 10); guadua(g, 9, y - 3, 10, h + 6); guadua(g, 173, y - 3, 10, h + 6);
    for (const x of [14, 178]) for (const b of [y + 5, y + h - 5]) { linea(g, '#6e4a26', 3, x - 5, b - 5, x + 5, b + 5); linea(g, '#6e4a26', 3, x + 5, b - 5, x - 5, b + 5); }
  };
  const camaMadera = (g, y, h, t, s) => {
    caja(g, 12, y + 12, 176, h, 5, SOMBRA); for (const x of [12, 90, 168]) caja(g, x, y + 4, 12, h + 6, 2, '#54371f');
    caja(g, 5, y, 182, h, 4, '#6f3f1e'); caja(g, 5, y, 182, h - 4, 4, '#b5703a'); caja(g, 8, y + 1.5, 176, 2.5, 1, '#dc9c60');
    malla(g, 14, y + 8, 164, h - 20, 7, '#4d5148', 'rgba(214,220,200,.5)', t, s);
    caja(g, 92, y + 4, 8, h - 12, 1, '#8a5128'); for (const x of [9.5, 182.5]) for (const b of [y + 7, y + h - 11]) circulo(g, x, b, 2, '#4a2b14');
  };
  // La misma cama de madera, más pulida, con la tela que la tapa de noche recogida en la punta.
  const camaFina = (g, y, t, s) => {
    const h = 50; caja(g, 12, y + 11, 176, h, 5, SOMBRA); for (const x of [12, 90, 168]) caja(g, x, y + 4, 12, h + 5, 2, '#5b3216');
    caja(g, 5, y, 182, h, 4, '#7a431c'); caja(g, 5, y, 182, h - 4, 4, '#cf8a4a'); caja(g, 8, y + 1.5, 176, 2.5, 1, '#f3bd80');
    malla(g, 12, y + 7, 168, h - 18, 5, '#4d5148', 'rgba(226,230,212,.5)', t, s);
    caja(g, 152, y - 2, 32, h + 1, 6, '#a88f5e'); caja(g, 153.5, y - 1, 29, h - 2, 5, '#f4ead0');
    for (const x of [160, 167, 174]) linea(g, '#d3bf92', 2.2, x, y + 4, x - 1.5, y + h / 2, x, y + h - 7);
    caja(g, 150, y + 18, 36, 6, 2, '#c8352b');
  };
  // Puesto reservado para la próxima cama: estacas, cuerda y los huecos ya cavados para las patas.
  const reservado = (g, x, y, w, h) => {
    caja(g, x, y, w, h, 3, '#a57f4b');
    for (const a of [.18, .5, .82]) { caja(g, x + w * a - 7, y + h / 2 - 7, 14, 14, 3, '#c39d67'); caja(g, x + w * a - 4.5, y + h / 2 - 4.5, 9, 9, 1.5, '#5b3d20'); }
    linea(g, '#f3e6c0', 2, x, y, x + w, y, x + w, y + h, x, y + h, x, y);
    for (const a of [x, x + w]) for (const b of [y, y + h]) { caja(g, a - 2, b - 2, 9, 10, 2, SOMBRA); caja(g, a - 4, b - 5, 8, 11, 2, '#5b3a1c'); caja(g, a - 2.5, b - 4, 5, 6, 1, '#e3b878'); }
  };
  const canasto = (g, x, y, r, t) => {
    circulo(g, x + 4, y + 5, r, SOMBRA); circulo(g, x, y, r, '#6e4a26'); circulo(g, x, y, r - 2, '#d3a05a'); circulo(g, x, y, r - 5.5, '#5b3a1c');
    for (let n = 0; n < 12; n++) { const a = n * TAU / 12; linea(g, '#8a5d2e', 1.6, x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5), x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); }
    if (t) for (let n = 0; n < 14; n++) { const a = n * 2.4, d = Math.sqrt(n) * (r - 8) / 3.7; circulo(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 3, t[n % 3]); }
  };
  const rastrillo = (g, x, y, largo) => { // de palo, acostado, para revolver el café
    linea(g, SOMBRA, 5, x + 4, y + 5, x + largo + 4, y + 5); linea(g, '#5b3a1c', 6, x, y, x + largo, y); linea(g, '#d9a866', 3, x, y, x + largo, y);
    for (let k = -12; k <= 12; k += 6) linea(g, '#5b3a1c', 3, x + largo, y + k, x + largo + 9, y + k); caja(g, x + largo - 3, y - 15, 7, 30, 2, '#5b3a1c'); caja(g, x + largo - 1.5, y - 13.5, 4, 27, 1, '#c08a4c');
  };
  return {
    lado: 3, estados: ['vacio', 'honey', 'natural', 'bio'],
    dibuja(g, nivel, estado) {
      const t = TONOS[estado];
      if (nivel < 2) piso(g, '#7d6236', '#b08a55', '#c39d67', '#99743f'); else piso(g, '#7f7c70', '#b9b4a3', '#d3cfc0', '#98937f');
      if (nivel === 0) { camaGuadua(g, 18, 74, t); reservado(g, 20, 124, 86, 46); canasto(g, 136, 131, 15, t); rastrillo(g, 118, 163, 44); }
      else if (nivel === 1) { camaMadera(g, 9, 54, t, 0); camaMadera(g, 74, 54, t, 1); reservado(g, 20, 148, 104, 27); canasto(g, 156, 161, 14, t); }
      else for (let k = 0; k < 3; k++) camaFina(g, 9 + k * 59, t, k);
    },
    gira: () => null, brilla: null,
  };
})();
