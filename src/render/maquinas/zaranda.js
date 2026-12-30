import { TAU, azar, caja, circulo } from './trazos';
import { asoma, onda, vuelta } from './moviles';

/** @type {import("./trazos").Diseno} */
export const zaranda = (() => {
  const VERDE = ['#a9c98a', '#bfd99c', '#93b874'], PASILLA = ['#8a6a42', '#a5814f', '#6b4e30'];
  const grano = (g, x, y, r, a, color) => {
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = 'rgba(40,45,25,.75)'; g.beginPath(); g.ellipse(0, 0.6, r + 1, r * 0.7 + 1, 0, 0, TAU); g.fill();
    g.fillStyle = color; g.beginPath(); g.ellipse(0, 0, r, r * 0.7, 0, 0, TAU); g.fill();
    if (r > 3.8) { g.strokeStyle = 'rgba(60,80,40,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-r * 0.7, 0); g.lineTo(r * 0.7, 0); g.stroke(); }
    g.restore();
  };
  // Granos en rejilla movida: así llenan parejo sin amontonarse.
  const regar = (g, x, y, w, h, r, paso, colores, s) => {
    const alto = r * 0.8, nf = Math.max(1, Math.round((h - 2 * alto) / (paso * 0.85)) + 1), nc = Math.max(2, Math.floor((w - 2 * r) / paso) + 1);
    const dy = nf > 1 ? (h - 2 * alto) / (nf - 1) : 0, dx = (w - 2 * r) / (nc - 0.5);
    for (let j = 0; j < nf; j++) for (let i = 0; i < nc; i++)
      grano(g, x + r + (i + (j % 2) / 2) * dx, y + alto + j * dy, r, (azar(i, j, s) - 0.5) * 1.3, colores[(i + j * 2) % colores.length]);
  };
  // Cajón de salida: supremo, excelso o pasilla, cada uno con su tamaño de grano.
  const SALE = [[5, 10.4, VERDE], [3.3, 7, VERDE], [2.2, 5, PASILLA]];
  const cajon = (g, x, y, w, h, cual, borde, luz, fondo) => {
    caja(g, x + 2, y + 3, w, h, 3, 'rgba(20,30,20,.32)'); caja(g, x, y, w, h, 3, borde); caja(g, x + 1.5, y + 1.5, w - 3, h - 4, 2, luz); caja(g, x + 4, y + 4, w - 8, h - 8, 1, fondo);
    const [r, p, c] = SALE[cual]; regar(g, x + 4, y + 4, w - 8, h - 8, r, p, c, 40 + cual);
  };
  // Lámina con huecos redondos.
  const malla = (g, x, y, w, h, r, paso, borde, lamina) => {
    caja(g, x + 3, y + 4, w, h, 3, 'rgba(20,30,20,.32)'); caja(g, x, y, w, h, 3, borde); caja(g, x + 3, y + 2.5, w - 6, h - 6, 2, lamina);
    const nx = Math.floor((w - 8) / paso), ny = Math.floor((h - 8) / paso), ox = x + (w - (nx - 1) * paso) / 2, oy = y + (h - 1 - (ny - 1) * paso) / 2;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) circulo(g, ox + i * paso, oy + j * paso, r, '#3a464b');
  };
  const cuerpo = (g, oscuro, claro, luz) => { caja(g, 8, 11, 116, 113, 9, 'rgba(20,30,20,.32)'); caja(g, 4, 5, 116, 115, 9, oscuro); caja(g, 6, 6, 112, 108, 8, claro); caja(g, 11, 7.5, 102, 3, 1.5, luz); };
  const suelto = (g, lista, colores) => lista.forEach(([x, y, r], k) => grano(g, x, y, r, k * 1.3, colores[k % colores.length]));

  // Lo que se sacude va aparte del resto.
  const aro = (g) => {
    circulo(g, 64, 50, 38, '#5f4222'); circulo(g, 64, 49, 36, '#d3a15f'); circulo(g, 64, 50, 31, '#5f4222'); circulo(g, 64, 50, 29.4, '#e6dab4');
    g.save(); g.beginPath(); g.arc(64, 50, 29.4, 0, TAU); g.clip(); g.strokeStyle = '#8f7d55'; g.lineWidth = 1.5;
    for (let k = -28; k <= 28; k += 7) { g.beginPath(); g.moveTo(64 + k, 20); g.lineTo(64 + k, 80); g.moveTo(34, 50 + k); g.lineTo(94, 50 + k); g.stroke(); } g.restore();
    for (let k = 0; k < 30; k++) { const a = k * 2.4, r = Math.sqrt(k / 30) * 24; grano(g, 62 + Math.cos(a) * r, 50 + Math.sin(a) * r, k % 4 ? 4.6 : 2.6, a, k % 4 ? VERDE[k % 3] : PASILLA[k % 3]); }
  };
  const PISOS = [[13, 12, 3.3, 9.4, 5], [17, 36, 2.4, 7, 3.7], [21, 60, 1.5, 4.8, 2.3]];
  const piso = (g, k) => {
    const [x, y, r, p, t] = PISOS[k];
      malla(g, x, y, 54, 25, r, p, '#4b5a60', '#c3d0d3');
      caja(g, x, y + 21, 54, 6, 2, '#3a464b'); caja(g, x + 1.5, y + 21.5, 51, 3.6, 1.5, SALIDA[k]);
      suelto(g, [[x + 11, y + 9, t], [x + 23, y + 15, t], [x + 34, y + 8, t], [x + 45, y + 14, t], [x + 60, y + 11.5, Math.min(t, 4.4)]], k < 2 ? VERDE : PASILLA);
  };
  const manual = (g) => {
    // Marco de guadua abierto: se ve el pasto. El aro cuelga de cuatro cabuyas.
    for (const [x, y, w, h] of [[10, 12, 108, 8], [10, 78, 108, 8], [12, 10, 8, 80], [108, 10, 8, 80]]) { caja(g, x + 3, y + 5, w, h, 3, 'rgba(20,30,20,.32)'); caja(g, x, y, w, h, 3, '#5f4222'); caja(g, x + 1.5, y + 1.5, w - 3, h - 4, 2, '#b98d4f'); }
    circulo(g, 67, 56, 39, 'rgba(20,30,20,.32)');
    g.strokeStyle = '#ead9a8'; g.lineWidth = 3; for (const [x, y, u, v] of [[16, 16, 38, 25], [112, 16, 90, 25], [16, 82, 38, 73], [112, 82, 90, 73]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); circulo(g, x, y, 5, '#5f4222'); circulo(g, x, y - 0.6, 3.2, '#ead9a8'); }
    cajon(g, 18, 90, 44, 27, 1, '#5f4222', '#c39455', '#54391d'); cajon(g, 66, 90, 44, 27, 2, '#5f4222', '#c39455', '#54391d');
  };

  const vibratoria = (g) => {
    cuerpo(g, '#1d4a66', '#3f86ad', '#8cc3dd');
    // Resortes en las cuatro puntas de la bandeja.
    for (const [x, y] of [[66, 88], [97, 88], [30, 88], [110, 39], [68, 39]]) { circulo(g, x, y, 6, '#22313a'); circulo(g, x, y, 4, '#d7e0e2'); circulo(g, x, y, 1.8, '#22313a'); }
    // Tolva que le echa a la primera malla.
    caja(g, 16, 14, 40, 32, 4, '#22313a'); caja(g, 18, 15.5, 36, 27, 3, '#e8eeee'); caja(g, 22, 19, 28, 20, 2, '#4d6040'); regar(g, 22, 19, 28, 20, 3.4, 6.8, [...VERDE, PASILLA[1]], 9);
    // Motor con su aleta y el eje; la rueda va aparte.
    caja(g, 60, 16, 36, 20, 4, '#22313a'); caja(g, 62, 17.5, 26, 15, 3, '#e0862f'); caja(g, 64, 18.5, 22, 3, 1.5, '#ffc27a'); for (const x of [67, 73, 79]) caja(g, x, 23, 2.4, 9, 1, '#8f4d14');
    [2, 1, 0].forEach((c, k) => { const x = 14 + k * 33.5; caja(g, x + 8, 80, 17, 14, 2, '#22313a'); caja(g, x + 10, 80, 13, 12, 1, '#aebcc0'); cajon(g, x, 90, 32, 27, c, '#22313a', '#e8eeee', '#33424a'); });
  };

  const SALIDA = ['#57c26a', '#2f9fc4', '#e0862f'];
  const optica = (g) => {
    cuerpo(g, '#6d7d83', '#e9efee', '#ffffff');
    // Escalera de tres mallas: huecos grandes arriba, finos abajo; cada una bota por su canal hacia la cámara.
    PISOS.forEach(([x, y]) => {
      caja(g, x + 46, y + 5, 90 - x - 46, 14, 2, '#3a464b'); caja(g, x + 46, y + 7, 90 - x - 46, 9, 1, '#9fb0b6');
    });
    // Selectora: cabina oscura con ventana, cámaras y haz de luz.
    caja(g, 83, 32, 34, 60, 5, 'rgba(20,30,20,.32)'); caja(g, 80, 28, 34, 60, 5, '#14232b'); caja(g, 82, 29.5, 30, 55, 4, '#2d4552'); caja(g, 85, 34, 24, 46, 3, '#0d1a20');
    for (const y of [44, 57, 70]) { caja(g, 85, y - 2.5, 24, 5, 0, '#1f8fa6'); caja(g, 83, y - 4, 5, 8, 1.5, '#dfe9ea'); caja(g, 106, y - 4, 5, 8, 1.5, '#dfe9ea'); }
    [0, 1, 2].forEach((c, k) => { const x = 14 + k * 33.5; caja(g, x + 6, 85, 21, 9, 2, '#3a464b'); caja(g, x + 8, 86, 17, 7, 1, '#9fb0b6'); cajon(g, x, 91, 32, 26, c, '#3a464b', SALIDA[c], '#26343a'); });
  };

  const tiembla = (x, y, ancho, alto, dibuja, fase) => ({ x, y, ancho, alto, dibuja, como: (t) => ({ x: onda(t, 0.17, fase) * 1.8, y: onda(t, 0.23, fase) * 0.9 }) });
  const mallaFina = (g) => { malla(g, 13, 41, 50, 43, 1.7, 5.4, '#22313a', '#d7e0e2'); suelto(g, [[22, 54, 4.8], [33, 51, 3.4], [43, 56, 4.8], [28, 63, 2.4], [39, 67, 4.8], [52, 50, 3.4], [54, 64, 4.8], [24, 74, 3.4], [47, 76, 4.8]], [VERDE[0], VERDE[1], VERDE[2], PASILLA[1]]); };
  const mallaGruesa = (g) => { malla(g, 63, 41, 50, 43, 3, 9, '#22313a', '#d7e0e2'); suelto(g, [[72, 52, 5.2], [84, 60, 5.2], [74, 71, 3.6], [96, 51, 5.2], [97, 69, 5.2], [106, 60, 5.2], [87, 76, 5.2]], VERDE); };

  return {
    lado: 2, estados: ['lleno'],
    dibuja: (g, nivel) => [manual, vibratoria, optica][nivel](g),
    mueve: (nivel) => [
      // El aro se mece en redondo, como a mano.
      [{ x: 24, y: 9, ancho: 82, alto: 82, dibuja: aro, como: (t) => ({ x: Math.cos(t * 7) * 3.4 - 3.4, y: Math.sin(t * 7) * 3, gira: onda(t, 1.8) * 0.12 }) }],
      [tiembla(12, 40, 54, 49, mallaFina, 0), tiembla(62, 40, 54, 49, mallaGruesa, 0.5)],
      [...PISOS.map(([x, y], k) => tiembla(x - 1, y - 1, 78, 30, (g) => piso(g, k), k / 3)),
        ...[39, 51, 63.5, 76].map((y, k) => ({ x: 90, y: y - 6, ancho: 14, alto: 12, dibuja: (g) => grano(g, 97, y, k < 2 ? 4.4 : 3.4, k * 1.3, k < 3 ? VERDE[k % 2] : PASILLA[1]), como: (t) => { const u = vuelta(t, 1.5, k / 4); return { y: 36 + u * 42 - y, gira: u * 3, alfa: asoma(u) }; } }))],
    ][nivel],
    gira: (nivel) => nivel !== 1 ? null : { x: 93, y: 26, lado: 22, dibuja(g) { circulo(g, 11, 11, 10.5, '#22313a'); circulo(g, 11, 11, 8.6, '#d7e0e2'); g.fillStyle = '#5d6d74'; g.beginPath(); g.moveTo(11, 11); g.arc(11, 11, 8.6, 0, Math.PI); g.fill(); circulo(g, 11, 11, 2.8, '#22313a'); } },
    brilla: (g, nivel) => {
      if (nivel < 2) return;
      for (const y of [44, 57, 70]) { caja(g, 86, y - 5, 22, 10, 3, 'rgba(90,235,255,.35)'); caja(g, 87, y - 1.5, 20, 3, 1, '#b8fbff'); }
    },
  };
})();
