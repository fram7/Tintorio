import type { IdComprador } from '../../data/catalogo';
import coca from './logos/coca.webp?inline';
import colgate from './logos/colgate.webp?inline';
import diana from './logos/diana.webp?inline';
import espumas from './logos/espumas.webp?inline';
import familia from './logos/familia.webp?inline';
import rey from './logos/rey.webp?inline';
import saltin from './logos/saltin.webp?inline';
import sello from './logos/sello.webp?inline';
import zenu from './logos/zenu.webp?inline';
import alpina from './logos/alpina.svg?inline';
import antillana from './logos/antillana.webp?inline';
import ardilla from './logos/ardilla.webp?inline';
import avianca from './logos/avianca.svg?inline';
import cargo from './logos/avianca-cargo.svg?inline';
import axion from './logos/axion.webp?inline';
import caracol from './logos/caracol.webp?inline';
import colanta from './logos/colanta.webp?inline';
import pergamino from './logos/pergamino.webp?inline';
import federacion from './logos/federacion.webp?inline';
import frisby from './logos/frisby.webp?inline';
import fruco from './logos/fruco.webp?inline';
import haceb from './logos/haceb.webp?inline';
import nequi from './logos/nequi.svg?inline';
import popsy from './logos/popsy.webp?inline';
import ramo from './logos/ramo.webp?inline';
import rappi from './logos/rappi.svg?inline';
import rcn from './logos/rcn.webp?inline';
import servientrega from './logos/servientrega.svg?inline';
import si from './logos/si.webp?inline';
import starbucks from './logos/starbucks.svg?inline';
import totto from './logos/totto.webp?inline';
import tottocolor from './logos/tottocolor.webp?inline';
import vaca from './logos/vaca.webp?inline';

/** Los logos son de cada empresa. No se publican sin su permiso. */
export const LOGOS = { alpina, antillana, ardilla, avianca, axion, cargo, caracol, colanta, espumas, federacion, frisby, fruco, haceb, nequi, pergamino, popsy, ramo, rappi, rcn, servientrega, si, starbucks, totto, tottocolor, vaca, coca, colgate, diana, familia, rey, saltin, sello, zenu };
export type Logo = keyof typeof LOGOS;
/** Un pedazo de un logo, dentro de otro dibujo. */
const recorte = (a: Logo, w: number, h: number, vb: string) => `<svg viewBox="${vb}"><image href="${LOGOS[a]}" width="${w}" height="${h}"/></svg>`;
const BARCO = '<path d="M4 24H36L32 33H9z" fill="#1d5f8a"/>' + ['#c8352b', '#f2b632', '#2f7d5b'].map((c, i) => `<rect x="${8 + i * 7}" y="17" width="6.4" height="6" fill="${c}"/>`).join('') + ['#e58a2c', '#1d5f8a'].map((c, i) => `<rect x="${11.5 + i * 7}" y="10" width="6.4" height="6" fill="${c}"/>`).join('') + '<rect x="30" y="11" width="5" height="12" fill="#33475a"/><path d="M3 36q4 -3 8 0t8 0t8 0t8 0" fill="none" stroke="#3f9bb8" stroke-width="2" stroke-linecap="round"/>';
/** El distintivo de cada comprador, para botones y tablas. */
export const EMBLEMA: Record<IdComprador, string> = {
  federacion: recorte('federacion', 714, 414, '172 5 370 332'),
  intermediario: `<svg viewBox="0 0 40 40"><image href="${LOGOS.starbucks}" width="40" height="40"/></svg>`,
  tostadora: recorte('pergamino', 447, 447, '0 0 447 447'),
  exportador: `<svg viewBox="0 0 40 40">${BARCO}</svg>`,
};

type Imagen = HTMLImageElement | null;
const carga = (src: string) => (typeof Image === 'undefined' ? Promise.resolve(null) : new Promise<Imagen>((listo) => { const i = new Image(); i.onload = () => listo(i); i.onerror = () => listo(null); i.src = src; }));
const [fnc, sbux, perga, barco, servi, carguero, ave, moto] = await Promise.all([federacion, starbucks, pergamino, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="160" height="160">${BARCO}</svg>`)}`, servientrega, cargo, avianca, rappi].map(carga));
/** El dibujo de un solo color, más grande, para que no salga borroso. */
function tinte(i: Imagen, k: number): HTMLCanvasElement | null {
  if (!i || typeof document === 'undefined') return null;
  const l = document.createElement('canvas'), g = l.getContext('2d')!; l.width = i.width * k; l.height = i.height * k;
  g.drawImage(i, 0, 0, l.width, l.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, l.width, l.height);
  return l;
}
/** Solo el símbolo de Avianca, en blanco. */
const simbolo = (() => { const w = tinte(ave!, 4); if (!w) return null; const l = document.createElement('canvas'); l.width = l.height = 160; l.getContext('2d')!.drawImage(w, 520, 0, 156, 160, 0, 0, 156, 160); return l; })();
/** Los que van pintados en el transporte. Si uno no carga, queda sin él. */
export const PINTADOS = { serviB: servi!, cargo: carguero!, ave: simbolo, rappiB: tinte(moto!, 3) };
/** El letrero redondo del Despacho, con el distintivo de quien compra. Mide 60 × 60. */
export function letreroDe(c: IdComprador, g: CanvasRenderingContext2D) {
  const [i, x, y, w, h] = ({ federacion: [fnc, 172, 5, 370, 332], intermediario: [sbux, 0, 0, sbux?.width ?? 1, sbux?.height ?? 1], tostadora: [perga, 0, 0, perga?.width ?? 1, perga?.height ?? 1], exportador: [barco, 0, 0, 160, 160] } as const)[c], k = Math.min(40 / w, 40 / h) * (c === 'intermediario' ? 1.22 : 1);
  const disco = (cx: number, cy: number, q: number, f: string) => { g.fillStyle = f; g.beginPath(); g.arc(cx, cy, q, 0, Math.PI * 2); g.fill(); };
  disco(31, 33, 27, 'rgba(20,20,15,.35)'); disco(30, 29, 27, '#33241a'); disco(30, 29, 25, '#fffdf4');
  if (i) g.drawImage(i, x, y, w, h, 30 - w * k / 2, 29 - h * k / 2, w * k, h * k);
}
