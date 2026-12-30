import { TAU, azar, caja, circulo } from './trazos';

/** @type {import("./trazos").Diseno} */
export const despulpadora = (() => {
  const SOMBRA = 'rgba(20,30,20,.32)', ROJO = '#c8352b', ROJO_O = '#6d1712', ROJO_C = '#ea6a58';
  const linea = (g, color, ancho, ...p) => { g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const poli = (g, color, ...p) => { g.fillStyle = color; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); };
  const cerezas = (g, x, y, col, fil, dx = 6.4, dy = 9) => { for (let n = 0; n < col * fil; n++) { const c = n % col, a = x + c * dx, b = y + Math.floor(n / col) * dy + (c % 2) * 2; circulo(g, a, b + 1, 4.6, '#7c1919'); circulo(g, a, b, 4.2, ['#e2433a', '#d9352b', '#f0705c'][(n + Math.floor(n / col)) % 3]); circulo(g, a - 1.3, b - 1.4, 1.1, '#ffc9b8'); } };
  const baba = (g, y, h, borde) => { caja(g, 92, y, 22, h, 3, borde); caja(g, 94, y + 2, 18, h - 4, 2, '#efe0b0'); for (let n = 0; n < h / 4; n++) circulo(g, 98 + azar(n, 1, 71) * 11, y + 6 + azar(n, 2, 71) * (h - 12), 2.6, '#fff8e0'); };
  const pulpa = (g, x, w, borde) => { caja(g, x, 100, w, 15, 3, borde); caja(g, x + 2, 102, w - 4, 11, 2, '#7d1f2a'); const c = Math.floor((w - 8) / 6), x0 = x + w / 2 - (c - 1) * 3; for (let n = 0; n < c; n++) { g.fillStyle = n % 2 ? '#a5333a' : '#c4545a'; g.beginPath(); g.ellipse(x0 + n * 6, 107 + (n % 2 ? 1.6 : -1.6), 3.6, 2.2, n, 0, TAU); g.fill(); } };
  // Tolva de lámina vista desde arriba: cuatro faldones que bajan hasta la boca.
  const tolva = (g, x, y, w, h, m, [borde, arriba, izq, der, abajo]) => {
    caja(g, x + 3, y + 4, w, h, 5, 'rgba(30,20,15,.38)'); caja(g, x, y, w, h, 5, borde);
    const a = x + 2.5, b = y + 2.5, c = x + w - 2.5, d = y + h - 2.5, A = x + m, B = y + m, C = x + w - m, D = y + h - m;
    poli(g, arriba, [a, b], [c, b], [C, B], [A, B]); poli(g, izq, [a, b], [A, B], [A, D], [a, d]); poli(g, der, [c, b], [c, d], [C, D], [C, B]); poli(g, abajo, [a, d], [A, D], [C, D], [c, d]);
    caja(g, A - 1, B - 1, C - A + 2, D - B + 2, 3, '#4d100c');
  };
  const piso = (g, oscuro, claro, junta) => {
    caja(g, 8, 13, 114, 110, 5, SOMBRA); caja(g, 5, 5, 112, 113, 5, oscuro); caja(g, 7, 6, 108, 108, 4, claro);
    for (const k of junta.en) { linea(g, junta.color, 1.6, [8, k], [114, k]); linea(g, junta.color, 1.6, [k, 7], [k, 113]); }
  };
  const niveles = [
    (g) => { // A mano: hierro fundido sobre mesa de madera.
      caja(g, 8, 13, 114, 110, 5, SOMBRA); caja(g, 5, 5, 112, 113, 4, '#54371f');
      for (let k = 0; k < 6; k++) { caja(g, 7, 6 + k * 18, 108, 16.6, 2, ['#b0763f', '#a06935', '#bb824a'][k % 3]); g.strokeStyle = 'rgba(70,42,20,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(12, 12 + k * 18); g.quadraticCurveTo(50, 9 + k * 18, 108, 14 + k * 18); g.stroke(); }
      for (const x of [12, 110]) for (const y of [11, 111]) circulo(g, x, y, 2.6, '#3a2412');
      caja(g, 22, 14, 78, 88, 10, 'rgba(30,14,8,.4)'); caja(g, 18, 10, 78, 88, 10, ROJO_O); caja(g, 20, 11, 74, 82, 9, ROJO); caja(g, 24, 14, 66, 5, 2, ROJO_C);
      caja(g, 27, 20, 60, 28, 5, '#4d100c'); caja(g, 30, 22, 54, 23, 4, '#7a1c15'); cerezas(g, 35, 29, 8, 2);
      circulo(g, 59, 74, 26, '#4d100c'); circulo(g, 59, 73, 23.5, '#8a231b');
      baba(g, 60, 26, '#4b4540'); pulpa(g, 40, 38, '#4b4540');
    },
    (g) => { // Con motor: placa de cemento, tolva de lámina galvanizada, polea y correa.
      piso(g, '#77736a', '#b9b4a6', { color: '#9c978a', en: [61] });
      caja(g, 19, 46, 80, 57, 7, 'rgba(30,20,15,.4)'); caja(g, 15, 42, 80, 57, 7, ROJO_O); caja(g, 17, 43, 76, 52, 6, ROJO);
      baba(g, 57, 32, '#4b4540'); pulpa(g, 40, 48, '#4b4540');
      tolva(g, 14, 9, 80, 47, 10, ['#59656a', '#dbe3e3', '#c2cdce', '#94a2a5', '#84939a']); cerezas(g, 28.5, 23.5, 9, 3, 6.4, 7);
      caja(g, 14, 59, 32, 40, 6, '#173a55'); caja(g, 16, 60, 28, 36, 5, '#3f8fc4'); for (const y of [68, 86, 91]) linea(g, '#1f5378', 2, [19, y], [41, y]); linea(g, '#a4d6f2', 2.4, [20, 63.5], [40, 63.5]);
      poli(g, '#231f1d', [28, 70.5], [70, 55], [70, 97], [29, 85.5]); circulo(g, 29, 78, 7.6, '#231f1d'); circulo(g, 70, 76, 21, '#231f1d'); poli(g, '#a32a21', [46, 71], [58, 66], [58, 86], [46, 82.5]);
      circulo(g, 29, 78, 4.6, '#b9b3a6'); circulo(g, 29, 78, 2.2, '#231f1d');
    },
    (g) => { // Módulo de acero: tolva inoxidable grande, zaranda cilíndrica y desmucilaginador vertical.
      piso(g, '#46565c', '#8b9fa5', { color: '#748a90', en: [34, 61, 88] });
      caja(g, 18, 15, 88, 88, 6, 'rgba(20,30,35,.4)'); caja(g, 14, 10, 88, 89, 6, ROJO_O); caja(g, 16, 11, 84, 84, 5, ROJO); caja(g, 81, 14, 16, 4, 2, ROJO_C); caja(g, 16, 64, 62, 27, 3, '#dfe8e9');
      baba(g, 58, 38, '#56666c'); pulpa(g, 16, 72, '#56666c');
      caja(g, 17, 68, 40, 24, 8, '#4a595f'); caja(g, 19, 69, 36, 20, 7, '#93a5aa'); caja(g, 22, 71, 30, 4, 2, '#f4f9f9'); for (let n = 0; n < 12; n++) circulo(g, 24 + (n % 6) * 5.4, 79 + Math.floor(n / 6) * 5.4, 1.5, '#3b484d');
      tolva(g, 13, 8, 66, 58, 9, ['#56666c', '#ffffff', '#e6eeee', '#b3c3c6', '#9fb1b5']); cerezas(g, 27, 21.5, 7, 5, 6.4, 7.2);
      caja(g, 82, 27, 17, 25, 3, '#1f2a2e'); caja(g, 84, 29, 13, 12, 1.5, '#2f8a6a'); circulo(g, 87, 46.5, 2.2, '#e2564e'); circulo(g, 94, 46.5, 2.2, '#4c7a3a');
      circulo(g, 77, 78.5, 20.5, 'rgba(20,30,35,.35)'); circulo(g, 76, 76, 21, '#46555b'); circulo(g, 76, 75.5, 18.6, '#f1f6f6'); circulo(g, 76, 76, 15.5, '#c99a45');
    },
  ];
  const giros = [
    { x: 59, y: 72, lado: 48, dibuja(g) { // El volante de hoy, con su manivela.
      g.translate(24, 24); g.lineCap = 'butt';
      g.strokeStyle = '#1d1a18'; g.lineWidth = 6.5; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.stroke(); g.strokeStyle = '#6b655c'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.stroke();
      g.strokeStyle = '#2b2724'; g.lineWidth = 4; for (let n = 0; n < 5; n++) { const a = n * TAU / 5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + 0.5) * 10, Math.sin(a + 0.5) * 10, Math.cos(a) * 17, Math.sin(a) * 17); g.stroke(); }
      circulo(g, 0, 0, 5, '#8d857a'); circulo(g, 0, 0, 2.2, '#1d1a18'); circulo(g, 14, 0, 5.4, '#54371f'); circulo(g, 14, -0.5, 4.2, '#d9a86a');
    } },
    { x: 70, y: 76, lado: 38, dibuja(g) { // Polea maciza con tres huecos.
      g.translate(19, 19); circulo(g, 0, 0, 17.6, '#6f6a62'); circulo(g, 0, 0, 15.4, '#cfc9bb');
      for (let n = 0; n < 3; n++) { const a = n * TAU / 3; circulo(g, Math.cos(a) * 9, Math.sin(a) * 9, 4.6, '#5b1812'); }
      circulo(g, 0, 0, 4, '#6f6a62'); circulo(g, 0, 0, 1.8, '#231f1d');
    } },
    { x: 76, y: 76, lado: 32, dibuja(g) { // Rotor de aspas del desmucilaginador, entre la baba.
      g.translate(16, 16); for (let n = 0; n < 9; n++) circulo(g, Math.cos(n * 2.4) * (8 + n % 3 * 2), Math.sin(n * 2.4) * (8 + n % 3 * 2), 2.5, '#fff1c4');
      for (let n = 0; n < 4; n++) { const a = n * TAU / 4, p = [Math.cos(a) * 12, Math.sin(a) * 12]; linea(g, '#3f4d53', 6, [0, 0], p); linea(g, '#e9f1f1', 3, [0, 0], p); }
      circulo(g, 0, 0, 6, '#3f4d53'); circulo(g, 0, 0, 4.2, ROJO);
    } },
  ];
  return {
    lado: 2, estados: ['lleno'],
    dibuja: (g, nivel) => niveles[nivel](g),
    gira: (nivel) => giros[nivel],
    brilla: (g, nivel) => { if (nivel < 2) return; caja(g, 84, 29, 13, 12, 1.5, '#7dffc0'); linea(g, '#1f6a50', 1.6, [86, 37], [89, 33], [92, 37], [95, 32]); circulo(g, 94, 46.5, 2.6, '#a8ff6a'); },
  };
})();
