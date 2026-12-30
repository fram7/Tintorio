import { azar, caja, circulo } from './trazos';
import carulla from './logos/carulla.svg?inline';
import d1 from './logos/d1.png?inline';
import olimpica from './logos/olimpica.svg?inline';

const SOMBRA = 'rgba(20,30,20,.34)';
// Los logos son los de cada empresa, usados por convenio. Se cargan antes de dibujar; si uno falla, va el nombre escrito.
const carga = (src) => (typeof Image === 'undefined' ? null : new Promise((listo) => { const i = new Image(); i.onload = () => listo(i); i.onerror = () => listo(null); i.src = src; }));
const [LOGO_D1, LOGO_OLIMPICA, LOGO_CARULLA] = await Promise.all([d1, olimpica, carulla].map(carga));
// Una cadena por nivel, con sus colores. `w` y `h`: el letrero; `lw`: el ancho del logo dentro de él.
const CADENA = [
  { nombre: 'D1', logo: LOGO_D1, w: 48, h: 48, lw: 48, fuerte: '#ffffff', cara: '#e4002b', claro: '#ff8a96', raya: '#ffffff' },
  { nombre: 'OLIMPICA', logo: LOGO_OLIMPICA, w: 114, h: 28, lw: 106, fuerte: '#e10000', cara: '#0047bb', claro: '#7fa8ee', raya: '#ffffff' },
  { nombre: 'Carulla', logo: LOGO_CARULLA, w: 80, h: 44, lw: 74, fuerte: '#7ab800', cara: '#7ab800', claro: '#d3ec94', raya: '#ffffff' },
];
const letrero = (g, c, y) => {
  const x = 62, { w, h, lw, logo } = c;
  if (c.fuerte !== c.cara) caja(g, x - w / 2 + 2, y - h / 2 + 3, w, h, 4, 'rgba(20,20,15,.45)'); // El de Carulla va pintado en el techo.
  caja(g, x - w / 2, y - h / 2, w, h, 4, c.fuerte);
  if (logo) { const lh = lw * logo.height / logo.width; g.drawImage(logo, x - lw / 2, y - lh / 2, lw, lh); return; }
  g.fillStyle = c.fuerte === '#ffffff' ? c.cara : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 18px sans-serif'; g.fillText(c.nombre, x, y);
};
const toldo = (g, c, y, alto) => { caja(g, 4, y + alto - 1, 118, 9, 2, 'rgba(30,20,12,.4)'); for (let k = 0; k < 8; k++) { const t = k % 2 ? c.raya : c.cara; caja(g, 4 + k * 14.6, y, 14.6, alto, 1, t); circulo(g, 11.3 + k * 14.6, y + alto, 7.2, t); } caja(g, 4, y, 116.8, 3, 1, c.claro); };
const fruta = (g, x, y, w, c, madera, fondo) => { caja(g, x, y, w, 30, 3, madera); caja(g, x + 2.5, y + 2.5, w - 5, 25, 2, fondo); for (let n = 0; n < 9; n++) { const a = x + 8 + n % 3 * (w - 16) / 2, b = y + 8 + Math.floor(n / 3) * 7.5; circulo(g, a, b + 1, 4.6, 'rgba(60,30,10,.6)'); circulo(g, a, b, 4.1, c); } };
const FRUTAS = ['#f58a1c', '#f4d02c', '#7fb43c'];

// Caseta de tabla con guacales.
function caseta(g, c) {
  caja(g, 8, 13, 116, 112, 5, SOMBRA); caja(g, 6, 6, 112, 112, 4, '#5f3d20');
  for (let y = 9; y < 114; y += 15) { caja(g, 8, y, 108, 13.4, 1.5, ['#c79a58', '#b98a4a', '#d0a564'][(y / 15 | 0) % 3]); }
  toldo(g, c, 6, 46); letrero(g, c, 30);
  for (const [k, f] of FRUTAS.entries()) fruta(g, 10 + k * 36, 74, 32, f, '#5b3a22', '#33241a');
}
// Local de ladrillo con piso de baldosa y vitrina.
function local(g, c) {
  caja(g, 8, 13, 116, 112, 5, SOMBRA); caja(g, 6, 6, 112, 112, 4, '#6e2d1c');
  for (let j = 0; j < 9; j++) for (let i = -1; i < 6; i++) { const x = 8 + i * 20 + (j % 2) * 10, a = Math.max(8, x), b = Math.min(116, x + 18.4); if (b > a) caja(g, a, 8 + j * 12, b - a, 10.4, 1, azar(i, j, 9) > 0.5 ? '#b5563a' : '#c26546'); }
  caja(g, 10, 66, 104, 50, 3, '#4a3a2e'); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) caja(g, 11.5 + i * 17, 67.5 + j * 16, 16, 15, 1, (i + j) % 2 ? '#e9dcc0' : '#cbb893');
  toldo(g, c, 6, 38); letrero(g, c, 26);
  caja(g, 14, 72, 66, 36, 4, '#4a5a60'); for (const [k, f] of FRUTAS.entries()) fruta(g, 16 + k * 21, 75, 20, f, '#aebbc0', '#5d6b72');
  caja(g, 86, 74, 24, 34, 3, '#33241a'); caja(g, 88, 76, 20, 30, 2, c.cara); caja(g, 90, 78, 16, 11, 1, c.claro); circulo(g, 98, 98, 3, '#fff7de');
}
// Supermercado: techo claro, puertas de vidrio y nevera.
function mercado(g, c) {
  caja(g, 8, 13, 116, 112, 9, SOMBRA); caja(g, 5, 5, 114, 114, 8, '#8b999f'); caja(g, 7, 6, 110, 110, 7, '#eef3f3');
  caja(g, 7, 6, 110, 46, 6, c.fuerte); caja(g, 7, 6, 110, 42, 6, c.cara); caja(g, 12, 9, 100, 3.5, 1.5, c.claro);
  letrero(g, c, 30);
  caja(g, 12, 60, 64, 50, 4, '#5d6b72'); caja(g, 14, 62, 60, 46, 3, '#cfe6ee');
  for (let j = 0; j < 2; j++) for (const [k, f] of FRUTAS.entries()) { const x = 16 + k * 19, y = 65 + j * 21; caja(g, x, y, 17.5, 18, 2, '#fff'); for (let n = 0; n < 4; n++) { circulo(g, x + 5 + n % 2 * 7.5, y + 5.6 + (n >> 1) * 7, 3.6, 'rgba(60,30,10,.35)'); circulo(g, x + 5 + n % 2 * 7.5, y + 5 + (n >> 1) * 7, 3.4, f); } }
  caja(g, 82, 60, 30, 50, 3, '#4a5a60'); caja(g, 84, 62, 12.4, 46, 1, '#9fd2e6'); caja(g, 97.6, 62, 12.4, 46, 1, '#9fd2e6'); for (const x of [86, 99.6]) caja(g, x, 65, 3.4, 26, 1, '#e8f7fc'); caja(g, 93, 80, 2.4, 11, 1, '#33241a'); caja(g, 98.8, 80, 2.4, 11, 1, '#33241a');
}
/** @type {import("./trazos").Diseno} */
export const tienda = {
  lado: 2, estados: [''],
  dibuja(g, nivel) { [caseta, local, mercado][nivel](g, CADENA[nivel]); },
  gira: null,
};
