import { TAU, azar, caja, circulo } from './trazos';
import { caen } from './moviles';

/** @type {import("./trazos").Diseno} */
export const trilladora = (() => {
  const V = { osc: '#17382a', borde: '#24523b', verde: '#3f8a62', luz: '#6db58a', hierro: '#2b2724' };
  const SOMBRA = 'rgba(20,30,20,.32)';
  const linea = (g, pts, ancho, color) => { g.strokeStyle = color; g.lineWidth = ancho; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  const granos = (g, x, y, w, h, n, s, color, t = 4) => { for (let k = 0; k < n; k++) { const c = Math.max(1, Math.round(Math.sqrt(n * w / h))), f = Math.ceil(n / c); g.fillStyle = color; g.beginPath(); g.ellipse(x + (k % c + 0.2 + azar(k, 1, s) * 0.6) * w / c, y + (Math.floor(k / c) + 0.2 + azar(k, 2, s) * 0.6) * h / f, t, t * 0.65, k * 1.3, 0, TAU); g.fill(); } };
  // Bloque con contorno, cara de arriba y brillo.
  const bloque = (g, x, y, w, h, r, osc, color, luz) => { caja(g, x + 4, y + 5, w, h, r, SOMBRA); caja(g, x, y, w, h, r, osc); caja(g, x + 2, y + 2, w - 4, h - 6, r - 1, color); caja(g, x + 5, y + 3.5, w - 10, 2.6, 1, luz); };
  // Tolva vista desde arriba: paredes que bajan hacia el pergamino.
  const tolva = (g, x, y, w, h, s, osc, clara, media) => {
    caja(g, x + 3, y + 5, w, h, 5, SOMBRA); caja(g, x, y, w, h, 5, osc); caja(g, x + 2, y + 2, w - 4, h - 4, 4, clara);
    g.fillStyle = media; g.beginPath(); g.moveTo(x + w - 2, y + 2); g.lineTo(x + w - 2, y + h - 2); g.lineTo(x + 2, y + h - 2); g.lineTo(x + 9, y + h - 9); g.lineTo(x + w - 9, y + 9); g.fill();
    caja(g, x + 7, y + 7, w - 14, h - 14, 3, osc); caja(g, x + 8.5, y + 8.5, w - 17, h - 17, 2, '#f7d774'); granos(g, x + 10, y + 10, w - 20, h - 20, Math.round(w * h / 200), s, '#c79a3c', 3.4);
  };
  // Salida del café verde.
  const salida = (g, x, y, w, h) => { caja(g, x, y, w, h, 4, V.osc); caja(g, x + 2, y + 2, w - 4, h - 4, 3, '#a9c08d'); granos(g, x + 6, y + 6, w - 12, h - 12, Math.round(w * h / 75), 9, '#6f8f62', 3); };
  const saco = (g, x, y, r) => { circulo(g, x + 3, y + 4, r, SOMBRA); circulo(g, x, y, r, '#7d5e30'); circulo(g, x, y - 1, r - 2, '#dcbf85'); circulo(g, x, y, r - 6, '#8a6a3b'); circulo(g, x, y, r - 7.5, '#f0dfae'); granos(g, x - r / 3, y - r / 3, r / 1.5, r / 1.5, 7, 5, '#c9a566', 3); };

  const manual = (g) => {
    caja(g, 17, 18, 98, 104, 6, SOMBRA);
    // Bastidor de tablas; encima, el cuerpo verde de hierro.
    for (const x of [14, 90]) { caja(g, x, 10, 18, 108, 3, '#5f4021'); caja(g, x + 2, 11, 14, 103, 2, '#b07d45'); caja(g, x + 3, 13, 3, 99, 1, '#dcab70'); }
    for (const y of [16, 96]) { caja(g, 12, y, 98, 16, 3, '#5f4021'); caja(g, 14, y + 1.5, 94, 11, 2, '#c08a50'); caja(g, 17, y + 2.5, 88, 2.4, 1, '#e4b880'); for (const x of [21, 101]) circulo(g, x, y + 8, 2.6, '#4a3018'); }
    bloque(g, 18, 34, 88, 66, 14, V.borde, V.verde, V.luz);
    tolva(g, 32, 13, 50, 38, 66, '#5f4021', '#dcab70', '#a06d39');
    salida(g, 74, 66, 27, 25);
    circulo(g, 45, 77, 25, SOMBRA);
  };
  const motor = (g) => {
    bloque(g, 6, 5, 111, 113, 8, V.borde, V.verde, V.luz);
    // Cilindro de trilla, de lámina, bajo una tolva de lámina más grande.
    bloque(g, 14, 48, 62, 30, 8, V.osc, '#8fa39a', '#d5e0da'); for (const x of [24, 62]) caja(g, x, 50, 4, 22, 1, '#4c5d55');
    tolva(g, 13, 9, 64, 46, 66, '#33413b', '#d5e0da', '#7f9489');
    // Boca que echa el cisco en su saco.
    caja(g, 70, 47, 16, 13, 2, V.osc); caja(g, 70, 49, 14, 8, 1, '#8fa39a'); saco(g, 95, 52, 18);
    salida(g, 80, 73, 32, 16);
    // Motor con aletas y la correa que mueve la polea.
    bloque(g, 72, 91, 39, 23, 5, '#17384d', '#3d7fa6', '#8cc3de'); for (let k = 0; k < 4; k++) caja(g, 86 + k * 5.5, 95, 2.6, 13, 1, '#17384d');
    circulo(g, 40, 92, 23, V.osc);
    linea(g, [[50.7, 73.3], [81.5, 94.4]], 5, '#1d1a18'); linea(g, [[39.5, 108], [76.8, 109]], 5, '#1d1a18'); circulo(g, 77, 101, 10, '#1d1a18'); circulo(g, 77, 101, 5, '#b9b2a6');
  };
  const industrial = (g) => {
    bloque(g, 5, 5, 114, 113, 6, '#4c5a60', '#b9c5c8', '#eef3f3');
    bloque(g, 13, 46, 46, 46, 6, V.borde, V.verde, V.luz); for (const y of [76, 82]) caja(g, 18, y, 24, 2.6, 1, V.borde);
    tolva(g, 12, 9, 35, 42, 66, V.osc, V.luz, V.borde); tolva(g, 49, 9, 35, 42, 31, V.osc, V.luz, V.borde);
    salida(g, 13, 93, 46, 20);
    // Ciclón: el ducto sale del cuerpo y entra de lado, y el cisco da vueltas por dentro.
    circulo(g, 89, 87, 28, SOMBRA); circulo(g, 85, 82, 28, V.osc);
    circulo(g, 28, 64, 11, V.osc); linea(g, [[30, 64], [80, 61]], 17, V.osc); linea(g, [[30, 64], [80, 61]], 13, '#dbe4e5'); linea(g, [[30, 61], [80, 58]], 2.6, '#ffffff'); for (const x of [40, 54]) caja(g, x, 55, 3.6, 16, 1, '#6f7f84');
    circulo(g, 85, 82, 25.5, V.verde); g.strokeStyle = V.luz; g.lineWidth = 3; g.beginPath(); g.arc(85, 82, 23.5, Math.PI, Math.PI * 1.6); g.stroke();
    circulo(g, 85, 82, 20.5, V.osc); for (let k = 0; k < 3; k++) { g.strokeStyle = '#e9d6a0'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.arc(85, 82, 17.5, k * TAU / 3, k * TAU / 3 + 1.5); g.stroke(); }
    // Tablero.
    caja(g, 87, 34, 25, 17, 3, V.hierro); caja(g, 89, 36, 12, 12, 2, '#2f6f63'); circulo(g, 106.5, 39.5, 2.6, '#c8352b'); circulo(g, 106.5, 46, 2.6, '#f2b632');
  };
  const volante = (g) => {
    g.translate(26, 26); g.strokeStyle = '#1d1a18'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.stroke(); g.strokeStyle = '#6b655c'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.stroke();
    for (let n = 0; n < 5; n++) { const a = n * TAU / 5; linea(g, [[0, 0], [Math.cos(a) * 19, Math.sin(a) * 19]], 4, V.hierro); }
    circulo(g, 0, 0, 5, '#8d857a'); circulo(g, 15, 0, 6, '#54371f'); circulo(g, 15, -0.5, 4.6, '#d9a86a');
  };
  const polea = (g) => {
    g.translate(23, 23); circulo(g, 0, 0, 21, '#1d1a18'); circulo(g, 0, 0, 17.5, '#c3cdd0');
    for (let n = 0; n < 4; n++) circulo(g, Math.cos(n * TAU / 4) * 10.5, Math.sin(n * TAU / 4) * 10.5, 4.4, '#4c5a60');
    circulo(g, 0, 0, 5, '#4c5a60'); circulo(g, 0, 0, 2.4, '#eef3f3');
  };
  const ventilador = (g) => {
    g.translate(20, 20); g.scale(0.78, 0.78);
    for (let n = 0; n < 6; n++) { g.save(); g.rotate(n * TAU / 6); g.fillStyle = '#eef3f3'; g.beginPath(); g.moveTo(2, -3); g.quadraticCurveTo(12, -9, 18, -3); g.lineTo(16, 3); g.quadraticCurveTo(9, -2, 2, 3); g.fill(); g.restore(); }
    circulo(g, 0, 0, 6, '#4c5a60'); circulo(g, 0, 0, 3.4, '#f2b632');
  };
  const GIRA = [{ x: 45, y: 78, lado: 52, dibuja: volante }, { x: 40, y: 89, lado: 46, dibuja: polea }, { x: 85, y: 82, lado: 40, dibuja: ventilador }];
  return {
    lado: 2, estados: ['lleno'], dibuja: (g, n) => [manual, motor, industrial][n](g), gira: (n) => GIRA[n],
    // El pergamino entra y la almendra sale a su bandeja.
    mueve: (n) => caen(...[[84, 48, 3, 26], [78, 50, 22, 2], [33, 78, 2, 24]][n], n === 1 ? ['#e6cf98', '#dcbf85', '#f0dfae'] : ['#a9c08d', '#8fae78', '#c2d3a4'], 0.6),
    brilla: (g, n) => { if (n === 2) { caja(g, 91, 38, 8, 2.4, 1, '#bff0c8'); caja(g, 91, 43, 5, 2.4, 1, '#bff0c8'); circulo(g, 106.5, 46, 2.6, '#ffe07a'); } },
  };
})();
