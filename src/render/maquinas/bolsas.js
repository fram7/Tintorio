import { TAU, caja, circulo } from './trazos';

const grano = (g, x, y, t, c, raya) => { g.save(); g.translate(x, y); g.rotate(0.6); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, t, t * 0.66, 0, 0, TAU); g.fill(); g.strokeStyle = raya; g.lineWidth = Math.max(1, t * 0.2); g.beginPath(); g.moveTo(-t * 0.8, 0); g.quadraticCurveTo(0, t * 0.3, t * 0.8, 0); g.stroke(); g.restore(); };
/** La bolsa de café de siempre: fuelles a los lados, boca doblada, válvula y etiqueta. */
export function bolsaCafe(g, x, y, w, h, { cuerpo, pliegue, etiqueta, tinta }) {
  const p = w * 0.17, b = h * 0.15;
  caja(g, x + w * 0.09, y + h * 0.06, w, h, 2, 'rgba(20,14,8,.42)');
  caja(g, x, y, w, h, 2, pliegue); caja(g, x + p, y + 1, w - p * 2, h - 2, 1, cuerpo); caja(g, x + 1, y + b, w - 2, h - b - 1.5, 1.5, cuerpo);
  g.fillStyle = pliegue; for (const [u, v] of [[x + 1, 1], [x + w - 1, -1]]) { g.beginPath(); g.moveTo(u, y + b); g.lineTo(u + v * p, y + h * 0.5); g.lineTo(u, y + h - 2); g.fill(); }
  caja(g, x - w * 0.03, y - 1, w * 1.06, b, 1, pliegue); caja(g, x, y, w, b * 0.55, 1, cuerpo);
  circulo(g, x + w / 2, y + h * 0.27, w * 0.075, pliegue); circulo(g, x + w / 2, y + h * 0.27, w * 0.035, '#f3ead6');
  caja(g, x + w * 0.15, y + h * 0.38, w * 0.7, h * 0.46, 1.5, etiqueta); grano(g, x + w / 2, y + h * 0.56, w * 0.17, tinta, etiqueta); caja(g, x + w * 0.27, y + h * 0.73, w * 0.46, h * 0.045, 0, tinta);
}
export const KRAFT = { cuerpo: '#cf9a5c', pliegue: '#8f6233', etiqueta: '#fff3d6', tinta: '#5a2f16' };
export const NEGRA = { cuerpo: '#38312d', pliegue: '#171311', etiqueta: '#f2b632', tinta: '#3a1d0e' };
export const ROJA = { cuerpo: '#c8352b', pliegue: '#7e1c16', etiqueta: '#fff3d6', tinta: '#7e1c16' };
export const VERDE = { cuerpo: '#2f7a58', pliegue: '#17402d', etiqueta: '#ffe08a', tinta: '#17402d' };
export const AZUL = { cuerpo: '#2d72a3', pliegue: '#143e5e', etiqueta: '#fff3d6', tinta: '#143e5e' };
