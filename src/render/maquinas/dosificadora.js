import { TAU, caja, circulo } from './trazos';
import { AZUL, bolsaCafe, KRAFT, NEGRA, ROJA, VERDE } from './bolsas';
import { acero, hierro, mesa, pantalla, tolvaCafe } from './empacadora';

// Bolsitas en fila, sello de caucho y almohadilla: la marca se estampa a mano.
function conSello(g) {
  mesa(g); tolvaCafe(g, '#5d3417', '#c08a45');
  caja(g, 13, 52, 66, 60, 3, '#54371f'); caja(g, 15, 53, 62, 57, 2, '#7d5530');
  for (const [k, c] of [KRAFT, KRAFT, KRAFT, KRAFT, KRAFT, KRAFT].entries()) bolsaCafe(g, 18 + k % 3 * 20, 56 + Math.floor(k / 3) * 27, 16, 23, c);
  circulo(g, 97, 33, 14, '#33241a'); circulo(g, 97, 32, 12, '#fff7de'); g.strokeStyle = '#c8352b'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(97, 33); g.lineTo(91, 25); g.stroke();
  caja(g, 86, 86, 24, 22, 3, '#33241a'); caja(g, 88, 88, 20, 16, 2, '#a3281f');
}
/** El plato que da vueltas con las bolsitas paradas. */
const plato = (cuantas, radio, borde, cara, colores) => (g) => {
  const c = radio + 3; circulo(g, c + 2, c + 3, radio, 'rgba(20,14,8,.3)'); circulo(g, c, c, radio, borde); circulo(g, c, c, radio - 2.5, cara);
  for (let k = 0; k < cuantas; k++) { g.save(); g.translate(c, c); g.rotate(k * TAU / cuantas); bolsaCafe(g, -6.5, -radio + 2, 13, 18, colores[k % colores.length]); g.restore(); }
  circulo(g, c, c, radio * 0.32, borde); circulo(g, c, c, radio * 0.24, '#f2b632'); circulo(g, c, c, radio * 0.09, borde);
};
const chorro = (g, c) => { g.strokeStyle = '#25211f'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(68, 34); g.quadraticCurveTo(80, 36, 80, 48); g.stroke(); g.strokeStyle = c; g.lineWidth = 6; g.stroke(); };
function carrusel(g) {
  hierro(g, '#143e5e', '#2d72a3', '#8cc6ea'); tolvaCafe(g, '#25211f', '#d9a441'); chorro(g, '#cfd6d8');
  // Rollo de etiquetas con la marca.
  caja(g, 10, 60, 24, 46, 3, '#143e5e'); circulo(g, 22, 72, 9.5, '#fff3d6'); circulo(g, 22, 72, 3.4, '#143e5e'); caja(g, 15, 78, 14, 24, 1, '#fff3d6'); for (const y of [81, 90]) { caja(g, 17, y, 10, 7, 1, '#c8352b'); circulo(g, 22, y + 3.5, 1.8, '#fff3d6'); }
}
function multicabezal(g) {
  acero(g); tolvaCafe(g, '#3a2015', '#c9a06a'); chorro(g, '#eef4f5');
  // Balancitas: cada una pesa un puñado.
  for (const [k, y] of [54, 72, 90].entries()) { caja(g, 10, y, 25, 15, 4, '#2b3338'); caja(g, 12, y + 1, 21, 11, 3, '#aebbc0'); circulo(g, 18, y + 6.5, 3.6, '#6b3a1c'); caja(g, 24, y + 4, 7, 5, 1, ['#57c26a', '#f2b632', '#57c26a'][k]); }
  caja(g, 86, 8, 28, 32, 5, '#2b3338'); g.save(); g.translate(6, -6); pantalla(g, '#2f8a6f'); g.restore();
}
const sello = (g) => { caja(g, 90, 58, 16, 20, 3, '#33241a'); caja(g, 92, 60, 12, 14, 2, '#c08a45'); circulo(g, 98, 57, 7, '#33241a'); circulo(g, 98, 56, 5.2, '#dcab70'); };
/** @type {import("./trazos").Diseno} */
export const dosificadora = {
  lado: 2, estados: ['lleno'],
  dibuja(g, nivel) { [conSello, carrusel, multicabezal][nivel](g); },
  // Unta el sello en la almohadilla y marca una bolsita.
  mueve: (nivel) => nivel ? [] : [{ x: 88, y: 48, ancho: 20, alto: 32, dibuja: sello, como: (t) => { const u = (t / 1.6) % 2, v = u % 1, z = Math.sin(v * Math.PI); return u < 1 ? { y: 22 * z } : { x: -45 * z, y: 14 * Math.sin(v * Math.PI) ** 6, escala: 1 }; } }],
  gira: (nivel) => (nivel ? { x: 77, y: 78, lado: 72, dibuja: nivel === 1 ? plato(6, 33, '#25211f', '#cfd6d8', [KRAFT, NEGRA]) : plato(8, 33, '#2b3338', '#dfe8ea', [ROJA, NEGRA, VERDE, AZUL]) } : null),
  brilla: (g, nivel) => { if (nivel === 2) { g.save(); g.translate(6, -6); pantalla(g, '#4fd6a4'); g.restore(); for (const y of [54, 72, 90]) caja(g, 24, y + 4, 7, 5, 1, '#a8ffb8'); } },
};
