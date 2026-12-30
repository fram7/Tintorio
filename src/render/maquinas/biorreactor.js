import { TAU, caja, circulo } from './trazos';
import { burbujas } from './moviles';

/** @type {import("./trazos").Diseno} */
export const biorreactor = (() => {
  const linea = (g, color, ancho, puntos) => { g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...puntos[0]); for (const p of puntos.slice(1)) p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p); g.stroke(); };
  const tubo = (g, puntos, oscuro, claro, ancho) => { linea(g, oscuro, ancho, puntos); linea(g, claro, ancho - 3.4, puntos); };
  const reflejo = (g, x, y, r, ancho) => { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineCap = 'round'; g.lineWidth = ancho; g.beginPath(); g.arc(x, y, r, 3.5, 4.7); g.stroke(); };
  // Seña de la máquina en los tres niveles: el centro morado.
  const morado = (g, x, y, r) => { circulo(g, x, y + 1, r + 4, '#3d4750'); circulo(g, x, y, r, '#6d3a8c'); circulo(g, x, y, r * .72, '#a56cc4'); };
  const cerezas = (g, x, y, r) => { morado(g, x, y, r); circulo(g, x, y, r - 1, '#4a2466'); for (let n = 0; n < 40; n++) { const a = n * 2.4, d = Math.sqrt(n) * 4.6; if (d < r - 4) circulo(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 3.8, ['#a56cc4', '#85509f', '#bd8ad8'][n % 3]); } reflejo(g, x, y, r - 4, 3); };
  const manometro = (g, x, y, r) => { circulo(g, x + 2, y + 3, r, 'rgba(20,30,20,.32)'); circulo(g, x, y, r, '#33241a'); circulo(g, x, y, r - 2.6, '#fff7de'); linea(g, '#c8352b', 2.6, [[x, y + 1], [x + r * .4, y - r * .45]]); };
  const pernos = (g, x, y, r) => { for (let n = 0; n < 8; n++) circulo(g, x + Math.cos((n + .5) * TAU / 8) * r, y + Math.sin((n + .5) * TAU / 8) * r, 3.2, '#4a5560'); };
  const sonda = (g, x, y, color) => { circulo(g, x, y + 1, 6, '#25303a'); circulo(g, x, y, 4.2, color); };

  const caneca = (g) => {
    // Estiba de madera, caneca plástica y manguera a un frasco con agua: por ahí sale el gas y no entra aire.
    caja(g, 11, 15, 108, 106, 4, 'rgba(20,30,20,.32)');
    for (const y of [10, 55, 100]) caja(g, 9, y, 104, 14, 2, '#54371f');
    for (let k = 0; k < 5; k++) { caja(g, 9 + k * 21.4, 6, 18, 112, 2, '#6f4a28'); caja(g, 10 + k * 21.4, 6, 15.5, 109, 2, k % 2 ? '#a9733f' : '#bb824a'); }
    circulo(g, 60, 65, 44, 'rgba(20,20,10,.34)'); circulo(g, 55, 58, 44, '#8a7f66'); circulo(g, 55, 57, 42, '#efe6cc'); circulo(g, 55, 57, 35, '#c9bd9c'); circulo(g, 55, 57, 33, '#fbf5e2');
    reflejo(g, 55, 57, 38.5, 4); for (const a of [.3, 2.4, 4.9]) { g.save(); g.translate(55, 57); g.rotate(a); caja(g, 36, -6, 10, 12, 2, '#4b4540'); g.restore(); }
    morado(g, 55, 57, 22); for (let n = 0; n < 12; n++) { const a = n * TAU / 12; linea(g, '#4a2466', 3, [[55 + Math.cos(a) * 18.5, 57 + Math.sin(a) * 18.5], [55 + Math.cos(a) * 21, 57 + Math.sin(a) * 21]]); } reflejo(g, 55, 57, 13, 3);
    tubo(g, [[55, 57], [86, 52, 96, 90]], '#7d8f8c', '#e2f1ee', 7.5);
    circulo(g, 99, 100, 14, 'rgba(20,20,10,.34)'); circulo(g, 96, 96, 14, '#3f7480'); circulo(g, 96, 95.5, 11.5, '#bfe6ea'); circulo(g, 96, 96, 8, '#86c9d4'); circulo(g, 94, 94, 2.6, '#fff'); circulo(g, 99, 98, 2, '#fff');
  };
  const acero = (g) => {
    // Tanque de acero atornillado: manómetro, llave de salida y una sonda.
    circulo(g, 67, 69, 53, 'rgba(20,30,20,.34)');
    circulo(g, 61, 60, 54, '#4a5560'); circulo(g, 61, 58, 52, '#aebac2'); circulo(g, 61, 57, 44, '#dfe7eb'); circulo(g, 61, 58, 38, '#b7c3ca'); reflejo(g, 61, 57, 41, 5); pernos(g, 61, 58, 48);
    cerezas(g, 61, 57, 24);
    tubo(g, [[61, 98], [61, 114]], '#4a5560', '#d5dee3', 13); caja(g, 46, 104, 30, 7, 3, '#7c1f18'); caja(g, 46, 103, 30, 5, 2.5, '#d9443a');
    manometro(g, 29, 86, 14); sonda(g, 92, 38, '#f2b632'); linea(g, '#25303a', 3, [[92, 42], [106, 60, 94, 84]]); caja(g, 84, 80, 20, 16, 3, '#25303a'); caja(g, 87, 83, 14, 8, 1.5, '#9fd08a');
  };
  const X = 53, Y = 51;
  const reactor = (g) => {
    // Patín de acero con todo el equipo: chaqueta fría, sondas al tablero, bomba y cilindro de CO2.
    caja(g, 9, 13, 113, 109, 8, 'rgba(20,30,20,.34)'); caja(g, 5, 5, 113, 113, 8, '#2c363e'); caja(g, 7, 6, 109, 108, 7, '#54636d');
    for (let k = 0; k < 6; k++) caja(g, 12, 80 + k * 6, 100, 2, 1, '#45525b');
    circulo(g, X + 4, Y + 7, 45, 'rgba(10,16,20,.4)'); circulo(g, X, Y + 1, 45, '#1f5a5c'); circulo(g, X, Y, 43, '#4fb9b2');
    for (let n = 0; n < 20; n++) { const a = n * TAU / 20; linea(g, '#d8f6f0', 3, [[X + Math.cos(a) * 36, Y + Math.sin(a) * 36], [X + Math.cos(a) * 41, Y + Math.sin(a) * 41]]); }
    circulo(g, X, Y, 34, '#3d4750'); circulo(g, X, Y - 1, 32, '#eef3f5'); cerezas(g, X, Y, 24);
    // Cilindro de CO2 acostado, con su regulador.
    tubo(g, [[107, 44], [106, 35, 88, 38]], '#25303a', '#aebac2', 6.5); caja(g, 99, 46, 18, 62, 8, '#1f2a22'); caja(g, 100, 46, 15, 59, 7, '#8d979c'); caja(g, 102, 50, 4, 50, 2, '#dfe7eb'); caja(g, 100, 60, 15, 8, 0, '#5f6b70'); caja(g, 103, 38, 9, 10, 2, '#d9a441');
    // Bomba de recirculación.
    tubo(g, [[24, 102], [10, 84, 20, 66]], '#25303a', '#d5dee3', 9); tubo(g, [[24, 102], [46, 104, 46, 88]], '#25303a', '#d5dee3', 9); circulo(g, 26, 101, 14, '#25303a'); circulo(g, 26, 100, 11.5, '#c9d3d8');
    // Sondas cableadas al tablero.
    [[76, 28, '#f2b632'], [83, 52, '#e2574c'], [72, 74, '#7fd06a']].forEach(([x, y, c], n) => { linea(g, '#1b2228', 3, [[x, y], [[100, 58, 90, 90], [88, 70, 81, 90], [73, 82, 72, 90]][n]]); sonda(g, x, y, c); });
    caja(g, 53, 86, 44, 31, 4, 'rgba(10,16,20,.45)'); caja(g, 50, 82, 44, 32, 4, '#1b2228'); caja(g, 52, 83, 40, 28, 3, '#e9eef0'); caja(g, 55, 86, 25, 21, 2, '#1b2228'); linea(g, '#8a5fa6', 2.4, [[58, 102], [64, 96], [69, 99], [77, 90]]);
    circulo(g, 86, 90, 2.8, '#4d8a45'); circulo(g, 86, 97, 2.8, '#b88a2a'); circulo(g, 86, 104, 2.8, '#a5382f');
  };
  return {
    lado: 2, estados: ['lleno'],
    dibuja: (g, nivel) => [caneca, acero, reactor][nivel](g),
    mueve: (nivel) => burbujas([[[93, 98, 4], [100, 93, 3.4], [55, 60, 6]], [[50, 50, 6], [68, 62, 5], [56, 72, 4]], [[44, 46, 5], [58, 58, 6], [46, 64, 4]]][nivel], nivel ? '#f1dcff' : '#ffffff', 1.4),
    gira: (nivel) => nivel < 2 ? null : { x: 26, y: 100, lado: 24, dibuja(g) { g.translate(12, 12); for (let n = 0; n < 4; n++) { g.rotate(TAU / 4); g.fillStyle = '#6d3a8c'; g.beginPath(); g.ellipse(0, -5.4, 2.8, 5, .5, 0, TAU); g.fill(); } circulo(g, 0, 0, 3, '#25303a'); } },
    brilla(g, nivel) {
      if (nivel === 0) { circulo(g, 94, 94, 3.6, '#fff'); circulo(g, 101, 91, 2.6, '#fff'); circulo(g, 99, 100, 3, '#fff'); }
      if (nivel === 1) { caja(g, 87, 83, 14, 8, 1.5, '#d8ff9a'); for (const [x, y] of [[54, 52], [67, 60], [58, 67]]) circulo(g, x, y, 3, '#f0d8ff'); }
      if (nivel === 2) { caja(g, 55, 86, 25, 21, 2, '#3b1d57'); linea(g, '#e7b8ff', 3, [[58, 102], [64, 96], [69, 99], [77, 90]]); circulo(g, 86, 90, 3.4, '#8dff7a'); circulo(g, 86, 97, 3.4, '#ffd75e'); for (const [x, y] of [[46, 47], [58, 53], [50, 60]]) circulo(g, x, y, 3, '#f0d8ff'); }
    },
  };
})();
