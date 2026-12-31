import { TAU, caja, circulo } from './trazos';

/**
 * Las máquinas dibujadas desde arriba según fotos reales. Cada nivel es una función del tiempo: `t`, en segundos, mueve todo lo que se mueve.
 * El mapa no las pinta en cada cuadro: `src/render/tiras.ts` saca una vez los cuadros de una vuelta y los va pasando.
 */
const S = 'rgba(20,24,18,.32)', N = '#1a1e21';
const L = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const P = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
const aro = (g, x, y, r, c, w, a = 0, b = TAU) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const en = (g, f) => { g.save(); f(); g.restore(); };
const recorte = (g, x, y, w, h, r, f) => en(g, () => { g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); f(); });
const al = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const uno = (n) => ((n % 1) + 1) % 1;

const VERDE = ['#a9bd7c', '#8fa863', '#bccb92', '#7d9753'], PERGAMINO = ['#e6cc92', '#d8b877', '#f0dcab', '#c9a562'], TOSTADO = ['#5a2f16', '#74401f', '#4a2511', '#8a4f24'], CEREZA = ['#d8322b', '#ee7a2c', '#c4241f', '#f0a52e'];
const grano = (g, x, y, r, a, c, raya = 'rgba(50,30,12,.5)') => en(g, () => { g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, r, r * 0.68, 0, 0, TAU); g.fill(); g.strokeStyle = raya; g.lineWidth = r * 0.24; g.beginPath(); g.moveTo(-r * 0.7, 0); g.quadraticCurveTo(0, r * 0.28, r * 0.7, 0); g.stroke(); });
/** Llena un rectángulo de granos parejos, con un temblor leve. */
const monton = (g, x, y, w, h, r, colores, t = 0, fondo) => recorte(g, x, y, w, h, 2, () => {
  if (fondo) caja(g, x, y, w, h, 2, fondo);
  const px = r * 1.62, py = r * 1.3; let k = 0;
  for (let j = 0; j * py < h + r; j++) for (let i = 0; i * px < w + r; i++, k++) grano(g, x + i * px + (j % 2) * px / 2 + (al(k) - 0.5) * r * 0.5 + Math.sin(t * 9 + k) * 0.25, y + j * py + (al(k + 50) - 0.5) * r * 0.4, r, al(k + 99) * 3.1, colores[Math.floor(al(k + 7) * colores.length)]);
});
const redondo = (g, x, y, R, r, colores, giro = 0) => en(g, () => {
  g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.translate(x, y); g.rotate(giro);
  const n = Math.round((R * R) / (r * r) * 0.95); for (let k = 0; k < n; k++) { const a = k * 2.39996, d = Math.sqrt((k + 0.5) / n) * R; grano(g, Math.cos(a) * d, Math.sin(a) * d, r, a * 1.7, colores[Math.floor(al(k) * colores.length)]); }
});

const madera = (g) => {
  caja(g, 9, 13, 113, 110, 5, S); caja(g, 5, 5, 112, 113, 4, '#54371f');
  for (let k = 0; k < 6; k++) { const y = 6 + k * 18; caja(g, 7, y, 108, 16.6, 2, ['#b0763f', '#a06935', '#bb824a'][k % 3]); L(g, 'rgba(70,42,20,.25)', 1.2, [14, y + 6], [50, y + 5], [106, y + 8]); }
  for (const x of [11, 111]) for (const y of [11, 111]) circulo(g, x, y, 2.2, '#3a2412');
};
const cemento = (g) => { caja(g, 9, 13, 113, 110, 5, S); caja(g, 5, 5, 112, 113, 5, '#77736a'); caja(g, 7, 6, 108, 108, 4, '#bbb6a8'); L(g, '#a19c8f', 1.5, [8, 60], [114, 60]); L(g, '#a19c8f', 1.5, [61, 7], [61, 113]); };
const baldosa = (g) => { caja(g, 9, 13, 113, 110, 5, S); caja(g, 5, 5, 112, 113, 5, '#7e898b'); caja(g, 7, 6, 108, 108, 4, '#e1e7e6'); for (const k of [33, 60, 87]) { L(g, '#c9d2d1', 1.2, [8, k], [114, k]); L(g, '#c9d2d1', 1.2, [k, 7], [k, 113]); } };
/** Caja con sombra, borde y luz arriba. */
const bloque = (g, x, y, w, h, r, borde, color, luz, sombra = 3) => { caja(g, x + sombra, y + sombra + 1, w, h, r, S); caja(g, x, y, w, h, r, borde); caja(g, x + 1.8, y + 1.8, w - 3.6, h - 3.6, Math.max(1, r - 1.8), color); if (luz) caja(g, x + r * 0.6 + 1.5, y + 2.6, w - r * 1.2 - 3, 1.8, 0.9, luz); };
const mango = (g, x, y, w, h) => { caja(g, x + 1.5, y + 2, w, h, Math.min(w, h) / 2, S); caja(g, x, y, w, h, Math.min(w, h) / 2, '#6b3a18'); caja(g, x + 1.3, y + 1.3, w - 2.6, h - 2.6, Math.min(w, h) / 2 - 1.3, '#c9793a'); if (w > h) caja(g, x + 3.5, y + 2.2, w - 9, 1.3, 0.6, '#efb27a'); else caja(g, x + 2.2, y + 3.5, 1.3, h - 9, 0.6, '#efb27a'); };
/** Cilindro acostado visto desde arriba: más claro en el lomo. */
const cilindro = (g, x, y, w, h, tonos, derecho = false) => { const n = tonos.length; tonos.forEach((c, i) => (derecho ? caja(g, x + (w * i) / n, y, w / n + 0.6, h, 0, c) : caja(g, x, y + (h * i) / n, w, h / n + 0.6, 0, c))); };
const ACERO = ['#93a2a6', '#b9c6c9', '#dce5e6', '#f4f8f8', '#dde6e7', '#bccacd', '#97a6aa', '#7a898d'];
/** Tolva cuadrada desde arriba: cuatro láminas que bajan hacia la boca, llena de grano. */
const tolva = (g, x, y, w, h, b, colores, t, [arriba, lado, abajo, borde] = ['#aab8bb', '#c6d2d4', '#eff4f4', '#4a585c'], r = 3) => {
  caja(g, x + 4, y + 5, w, h, 3, S); caja(g, x, y, w, h, 3, borde);
  const a = x + 1.8, c = y + 1.8, d = x + w - 1.8, e = y + h - 1.8, i = x + b, j = y + b, k = x + w - b, l = y + h - b;
  P(g, arriba, [a, c], [d, c], [k, j], [i, j]); P(g, lado, [a, c], [i, j], [i, l], [a, e]); P(g, lado, [d, c], [k, j], [k, l], [d, e]); P(g, abajo, [a, e], [i, l], [k, l], [d, e]);
  caja(g, i - 1.4, j - 1.4, k - i + 2.8, l - j + 2.8, 2, 'rgba(30,25,15,.55)'); monton(g, i, j, k - i, l - j, r, colores, t, '#6b4d24');
  en(g, () => { const z = g.createRadialGradient((i + k) / 2, (j + l) / 2, 1, (i + k) / 2, (j + l) / 2, (k - i) * 0.4); z.addColorStop(0, 'rgba(45,28,8,.5)'); z.addColorStop(1, 'rgba(45,28,8,0)'); g.fillStyle = z; g.fillRect(i, j, k - i, l - j); });
};
/** Motor acostado, con aletas y ventilador. */
const motor = (g, x, y, w, h, color, claro, t) => { bloque(g, x, y, w, h, 4, N, color, claro); for (let i = 0; i < Math.floor((w - 8) / 4); i++) L(g, 'rgba(0,0,0,.35)', 1.3, [x + 6 + i * 4, y + 5], [x + 6 + i * 4, y + h - 5]); caja(g, x + w * 0.3, y + h * 0.33, w * 0.4, h * 0.34, 1.5, N); caja(g, x + w * 0.3 + 1.2, y + h * 0.33 + 1.2, w * 0.4 - 2.4, h * 0.34 - 2.4, 1, '#8e9aa0'); };
/** Banda de caucho con dientes que corren. */
const correa = (g, x, y1, y2, t) => { caja(g, x - 4.5, y1 - 3, 9, y2 - y1 + 6, 3, '#33302c'); L(g, '#0f1112', 4.6, [x, y1], [x, y2]); g.save(); g.setLineDash([2.4, 3.6]); g.lineDashOffset = -t * 26; L(g, '#59605f', 2.2, [x, y1], [x, y2]); g.restore(); };
/** Volante visto de canto: el mango sube y baja. */
const volante = (g, x, cy, R, t, color = '#c4302a', claro = '#ee7466', borde = '#5e1512') => {
  const a = t * 2.6, y = cy + Math.sin(a) * (R - 4), cerca = Math.cos(a);
  caja(g, x - 2, cy - R + 5, 10, R * 2, 4, S); caja(g, x - 4.5, cy - R, 9, R * 2, 4, borde); recorte(g, x - 3, cy - R + 1.5, 6, R * 2 - 3, 3, () => { caja(g, x - 3, cy - R, 6, R * 2, 0, color); for (let i = 0; i < 5; i++) { const f = a + (i * TAU) / 5; if (Math.cos(f) > 0) caja(g, x - 3, cy + Math.sin(f) * R - 1.6, 6, 3.2, 0, borde); } caja(g, x - 2, cy - R, 1.6, R * 2, 0, claro); });
  const m = () => mango(g, x - 14 - cerca, y - 3.4, 13, 6.8 + cerca * 0.8); m(); circulo(g, x, cy, 3, '#3a4448'); circulo(g, x, cy, 1.6, '#c9d6d8');
};
const pantalla = (g, x, y, w, h, t, tinta = '#a7e07c', fondo = '#2f4a33') => { bloque(g, x, y, w, h, 3, '#0f1214', '#2a3136', '#4b555c'); caja(g, x + 4, y + 5, w - 12, h - 9, 1.2, fondo); const n = Math.floor((w - 13) / 3.6); for (let i = 0; i < n; i++) { const a = (h - 11) * (0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i * 0.9))); caja(g, x + 5 + i * 3.6, y + h - 5 - a, 2.4, a, 0.6, tinta); } circulo(g, x + w - 5, y + 7, 1.4, Math.sin(t * 5) > 0 ? '#ff6a4e' : '#7a2d22'); circulo(g, x + w - 5, y + 12, 1.4, '#8be36a'); };
const humo = (g, x, y, t, fuerza = 0.55) => { for (let n = 0; n < 4; n++) { const u = uno(t * 0.3 + n / 4); circulo(g, x + Math.sin(u * 5 + n * 2) * 3 + u * 6, y - u * 13, 2.2 + u * 4.5, `rgba(240,237,230,${fuerza * (1 - u)})`); } };

// ───────── Tostador ─────────
const tostador = [
  (g, t) => { // Tambor perforado de seis caras sobre estufa portátil.
    madera(g);
    bloque(g, 17, 20, 96, 91, 8, '#2f3f4c', '#7f98ad', '#b9ccda', 4);
    caja(g, 23, 27, 84, 60, 6, '#14181b'); caja(g, 25, 29, 80, 56, 5, '#262d31');
    // Quemador: la llama asoma por los dos lados del tambor.
    const pul = 0.5 + 0.5 * Math.sin(t * 7);
    en(g, () => { const z = g.createRadialGradient(65, 57, 6, 65, 57, 42); z.addColorStop(0, `rgba(255,150,40,${0.95 - 0.15 * pul})`); z.addColorStop(0.6, `rgba(255,95,25,${0.5 + 0.2 * pul})`); z.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = z; g.fillRect(25, 29, 80, 56); });
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, h = 5 + 2.4 * Math.sin(t * 11 + i * 2.1), x = 65 + Math.cos(a) * 25, y = 57 + Math.sin(a) * 21, u = Math.cos(a), v = Math.sin(a); P(g, '#4f9dff', [x - v * 2, y + u * 2], [x + u * h, y + v * h], [x + v * 2, y - u * 2]); P(g, '#d6efff', [x - v, y + u], [x + u * h * 0.5, y + v * h * 0.5], [x + v, y - u]); }
    for (const x of [31, 99]) for (const y of [34, 80]) { caja(g, x - 5, y - 1.7, 10, 3.4, 1.5, '#0c0f10'); caja(g, x - 1.7, y - 5, 3.4, 10, 1.5, '#0c0f10'); }
    // Marco y tambor: las caras giran de verdad.
    const cy = 57, R = 19, a0 = t * 1.1, x0 = 35, x1 = 95;
    caja(g, x0 - 1, cy - R + 5, x1 - x0 + 5, R * 2, 3, 'rgba(10,10,8,.4)');
    for (let k = 0; k < 6; k++) {
      const f0 = a0 + (k * TAU) / 6, f1 = f0 + TAU / 6, m = (f0 + f1) / 2; if (Math.cos(m) <= 0.02) continue;
      const y0 = cy + Math.sin(f0) * R, y1 = cy + Math.sin(f1) * R, luz = Math.max(0, Math.min(1, 0.62 + 0.42 * Math.cos(m + 0.55))), q = Math.round(118 + 122 * luz), alto = y1 - y0;
      if (alto < 0.4) continue; caja(g, x0, y0, x1 - x0, alto, 0, `rgb(${q - 8},${q},${q + 1})`);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const px = x0 + 4 + i * 4.75 + (r % 2) * 2.2, py = y0 + alto * (0.16 + r * 0.225); if (px > x1 - 2) continue; g.fillStyle = al(i * 7 + r + k * 31) > 0.45 ? '#5b3015' : '#3d4a4e'; g.beginPath(); g.ellipse(px, py, 1.55, Math.max(0.35, 1.5 * alto / R), 0, 0, TAU); g.fill(); }
      L(g, 'rgba(255,255,255,.75)', 1.1, [x0, y0 + 0.5], [x1, y0 + 0.5]); L(g, 'rgba(35,48,52,.55)', 0.9, [x0, y1], [x1, y1]);
    }
    for (const x of [x0 - 5, x1 - 1]) { caja(g, x, cy - R - 2, 6, R * 2 + 4, 2, '#46545a'); caja(g, x + 1.4, cy - R, 3, R * 2, 1.4, '#e2eaeb'); }
    // Eje y manivela, vista de canto.
    const a = t * 1.1 * 2, my = cy + Math.sin(a) * 15; L(g, '#39464b', 5, [30, cy], [15, cy]); L(g, '#d5dfe1', 2.4, [30, cy], [15, cy]); L(g, '#39464b', 5, [15, cy], [15, my]); L(g, '#d5dfe1', 2.4, [15, cy], [15, my]); circulo(g, 15, cy, 3.4, '#39464b'); circulo(g, 15, cy, 1.7, '#eef3f3');
    caja(g, 3.5, my - 2, 12, 8, 3.5, S); caja(g, 2, my - 4, 13, 8, 3.5, '#0f1214'); caja(g, 4, my - 2.6, 8, 2, 1, '#525c62');
    // Frente de la estufa.
    circulo(g, 32, 99, 7.4, '#22303a'); circulo(g, 32, 99, 5.6, '#11161a'); L(g, '#e8eef0', 1.8, [32, 99], [32, 95]);
    for (let i = 0; i < 6; i++) { caja(g, 50 + i * 4.6, 94, 2.4, 9, 1.2, '#2f3f4c'); if (i < 5) caja(g, 82 + i * 4.6, 94, 2.4, 9, 1.2, '#2f3f4c'); }
    humo(g, 70, 28, t, 0.45);
  },
  (g, t) => { // Negro de mesa: cilindro con ranuras, manijas de madera, bandeja de lámina y pantalla.
    cemento(g);
    bloque(g, 14, 27, 78, 82, 6, '#0c0e10', '#23292d', '#444e55', 4);
    // Cilindro acostado, con ranuras por donde se ve girar el café.
    caja(g, 22, 13, 62, 66, 6, S); caja(g, 19, 9, 62, 66, 6, '#090b0c');
    recorte(g, 21, 11, 58, 62, 5, () => {
      cilindro(g, 21, 11, 58, 62, ['#1c2125', '#262c31', '#333b41', '#434d54', '#4c575e', '#3d464d', '#2c3338', '#1f2529', '#15191c'], true);
      for (let r = 0; r < 4; r++) for (const [x, w] of [[26, 13], [43, 14], [61, 13]]) { const y = 34 + r * 9.5; caja(g, x, y, w, 4.4, 2.2, '#070809'); recorte(g, x + 0.7, y + 0.7, w - 1.4, 3, 1.5, () => { caja(g, x, y, w, 5, 0, '#8a2f0c'); for (let i = -1; i < 4; i++) grano(g, x + uno(t * 0.9 + r * 0.3) * 5 + i * 5, y + 2.2, 2.3, 0.5, '#e07a2c', 'rgba(80,20,0,.6)'); }); }
    });
    // Manija de arriba.
    L(g, '#0a0c0d', 5, [30, 15], [30, 23], [70, 23], [70, 15]); L(g, '#9aa6ab', 2, [30, 15], [30, 23], [70, 23], [70, 15]); mango(g, 33, 18.5, 34, 9);
    // Frente de acero con su mirilla y el embudo.
    bloque(g, 19, 73, 62, 13, 3, '#46545a', '#cfdadc', '#ffffff', 2); circulo(g, 36, 79.5, 5, '#22292d'); circulo(g, 36, 79.5, 3.3, '#e07a2c'); circulo(g, 35, 78.5, 1.1, '#ffd9a8');
    for (const x of [23, 77]) circulo(g, x, 79.5, 1.4, '#5f6d72');
    mango(g, 4, 60, 13, 7); mango(g, 4, 90, 13, 7);
    circulo(g, 27, 98, 6, '#0a0c0d'); circulo(g, 27, 98, 4.3, '#39434a'); L(g, '#eef3f3', 1.6, [27, 98], [27 + Math.cos(-1) * 3.6, 98 + Math.sin(-1) * 3.6]); circulo(g, 40, 98, 2.4, '#e8a33a');
    // Bandeja de lámina con el tostado y su manija.
    mango(g, 77, 103, 9, 17); bloque(g, 50, 82, 62, 28, 4, '#46545a', '#dfe7e8', '#ffffff', 3); caja(g, 54, 86, 54, 20, 2.5, '#8b999d'); monton(g, 55, 87, 52, 18, 3, TOSTADO, 0, '#3a1e0e');
    for (let i = 0; i < 4; i++) { const u = uno(t * 0.8 + i / 4); grano(g, 62 + i * 3, 80 + u * 9, 2.6, u * 7 + i, TOSTADO[i], undefined); }
    // Pantalla en su brazo.
    L(g, '#0c0e10', 3.6, [80, 48], [98, 48], [100, 40]); en(g, () => { g.translate(101, 32); g.rotate(-0.08); pantalla(g, -15, -11, 30, 22, t); });
    humo(g, 50, 14, t);
  },
  (g, t) => { // Clásico negro con dorados: tolva cuadrada, cuerpo redondo y plato grande con aspas.
    baldosa(g);
    const ORO = '#c99a35', ORO2 = '#f1d27a';
    // Chimenea.
    L(g, S, 14, [103, 22], [88, 34]); L(g, '#0c0e10', 13, [101, 18], [86, 30]); L(g, '#39424a', 8, [101, 18], [86, 30]); circulo(g, 102, 17, 9, '#0c0e10'); circulo(g, 102, 17, 7, '#4a555c'); circulo(g, 102, 17, 5, '#0a0c0d'); humo(g, 102, 16, t);
    // Cuerpo: tambor acostado con cinchos dorados.
    caja(g, 25, 19, 78, 56, 9, S); caja(g, 21, 14, 78, 56, 9, '#0a0c0d');
    recorte(g, 23, 16, 74, 52, 7, () => { cilindro(g, 23, 16, 74, 52, ['#15191c', '#20262a', '#2e363b', '#3e484f', '#4a555d', '#3e484f', '#2e363b', '#20262a', '#15191c'], true); });
    for (const y of [22, 58]) { L(g, '#7a5a17', 3.4, [23, y], [97, y]); L(g, ORO2, 1.4, [23, y - 0.4], [97, y - 0.4]); }
    // Tolva con café verde y su escudo dorado.
    tolva(g, 38, 8, 44, 40, 9, VERDE, t, ['#0f1214', '#1f2529', '#39434a', '#07090a'], 2.7); L(g, ORO, 1.5, [40, 10], [80, 10], [80, 46], [40, 46], [40, 10]);
    circulo(g, 60, 43.6, 3.6, '#6f5313'); circulo(g, 60, 43.6, 2.6, ORO2);
    // Mandos y manija del costado.
    circulo(g, 30, 50, 5.4, '#0a0c0d'); circulo(g, 30, 50, 4.2, ORO); circulo(g, 30, 50, 2.9, '#fbf6e6'); L(g, '#c4302a', 1.1, [30, 50], [30 + Math.cos(-1.6 + Math.sin(t) * 0.8) * 2.6, 50 + Math.sin(-1.6 + Math.sin(t) * 0.8) * 2.6]);
    L(g, ORO, 3, [94, 46], [104, 46]); mango(g, 102, 42.5, 13, 7);
    // Boca por donde cae al plato.
    caja(g, 50, 56, 22, 14, 3, '#0a0c0d'); caja(g, 52, 57.5, 18, 11, 2, ORO); caja(g, 54, 59.5, 14, 9, 1.5, '#2a1408');
    // Plato con borde dorado; las aspas revuelven.
    const px = 61, py = 87; circulo(g, px + 4, py + 5, 31, S); circulo(g, px, py, 31, '#0a0c0d'); circulo(g, px, py, 28.8, ORO); aro(g, px, py, 27.8, ORO2, 1.6, 2.6, 5.4); circulo(g, px, py, 26, '#20130a');
    redondo(g, px, py, 25.2, 3.1, TOSTADO, t * 0.25);
    for (let i = 0; i < 4; i++) { const u = uno(t * 0.9 + i / 4); grano(g, 55 + i * 4, 60 + u * 10, 2.7, u * 6 + i, TOSTADO[i]); }
    en(g, () => { g.translate(px, py); g.rotate(t * 1.5); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); caja(g, 0, -1, 24, 5, 2, 'rgba(0,0,0,.35)'); caja(g, 0, -2.4, 24, 4.8, 2, '#12161a'); caja(g, 2, -1.3, 20, 2, 1, '#dfe7e8'); caja(g, 17, -6, 5, 12, 1.6, '#12161a'); caja(g, 18.2, -4.8, 2.4, 9.6, 1, ORO2); } });
    circulo(g, px, py, 5.6, '#0a0c0d'); circulo(g, px, py, 4, ORO); circulo(g, px - 0.8, py - 0.8, 1.6, '#fff1bd');
    mango(g, 99, 92, 17, 8); caja(g, 91, 93.5, 9, 5, 1.5, '#0a0c0d');
  },
];

// ───────── Trilladora ─────────
/** Abanico de lámina con separadores: el café baja y se abre, de pergamino a verde. */
const abanico = (g, cx, y0, a0, y1, a1, t) => {
  P(g, S, [cx - a0 + 3, y0 + 4], [cx + a0 + 3, y0 + 4], [cx + a1 + 4, y1 + 4], [cx - a1 + 4, y1 + 4]); P(g, '#46545a', [cx - a0 - 2, y0], [cx + a0 + 2, y0], [cx + a1 + 2, y1], [cx - a1 - 2, y1]); P(g, '#dbe4e5', [cx - a0, y0], [cx + a0, y0], [cx + a1 - 0.6, y1], [cx - a1 + 0.6, y1]);
  en(g, () => { g.beginPath(); g.moveTo(cx - a0 + 1.5, y0); g.lineTo(cx + a0 - 1.5, y0); g.lineTo(cx + a1 - 2, y1); g.lineTo(cx - a1 + 2, y1); g.clip(); for (let k = 0; k < 90; k++) { const u = uno(al(k) + t * 0.42), f = (al(k + 200) * 2 - 1) * 0.95, y = y0 + u * (y1 - y0 + 3), x = cx + f * (a0 + (a1 - a0) * u); grano(g, x, y, 2.5, al(k + 9) * 3 + u * 2, (al(k + 400) < 1.05 - u * 1.15 ? PERGAMINO : VERDE)[k % 4]); } });
  for (const f of [-1, -0.36, 0.36, 1]) { L(g, '#46545a', 3.4, [cx + f * a0, y0], [cx + f * a1, y1]); L(g, '#ffffff', 1.4, [cx + f * a0 - 0.4, y0], [cx + f * a1 - 0.4, y1]); }
};
/** Tambor acostado con la malla que gira. */
const tambor = (g, x, y, w, h, t) => { caja(g, x + 4, y + 5, w, h, 6, S); caja(g, x, y, w, h, 6, '#3f4d52'); recorte(g, x + 2, y + 2, w - 4, h - 4, 4.5, () => { cilindro(g, x, y + 2, w, h - 4, ACERO); for (let r = 0; r < 9; r++) { const f = uno(r / 9 + t * 0.35) * Math.PI - Math.PI / 2, py = y + h / 2 + Math.sin(f) * (h / 2 - 2); for (let i = 0; i < w / 5; i++) { g.fillStyle = 'rgba(58,72,77,.75)'; g.beginPath(); g.ellipse(x + 9 + i * 5 + (r % 2) * 2.5, py, 1.4, Math.max(0.25, 1.3 * Math.cos(f)), 0, 0, TAU); g.fill(); } } }); for (const q of [x, x + w - 7]) { caja(g, q, y - 1.5, 7, h + 3, 2.5, '#3f4d52'); caja(g, q + 1.6, y, 3.6, h, 1.8, '#dfe7e8'); } };
const cascarilla = (g, x0, y0, x1, y1, t, n = 14) => { for (let k = 0; k < n; k++) { const u = uno(k / n + t * 0.45), x = x0 + (x1 - x0) * u + Math.sin(u * 9 + k) * 3, y = y0 + (y1 - y0) * u + Math.cos(u * 7 + k * 2) * 3; en(g, () => { g.globalAlpha = Math.min(1, (1 - u) * 3); g.translate(x, y); g.rotate(u * 9 + k); caja(g, -2, -0.9, 4, 1.8, 0.9, k % 2 ? '#f2dfae' : '#dcbf80'); }); } };
const costal = (g, x, y, w, h, colores) => { caja(g, x + 3, y + 4, w, h, 6, S); caja(g, x, y, w, h, 6, '#7a5426'); caja(g, x + 1.6, y + 1.6, w - 3.2, h - 3.2, 5, '#d5ab69'); for (let i = 0; i < w / 5; i++) L(g, 'rgba(110,72,28,.45)', 1, [x + 4 + i * 5, y + 2], [x + 3 + i * 5, y + 6]); monton(g, x + 5, y + 6, w - 10, h - 11, 2.8, colores, 0, '#4d5a2c'); };
const trilladora = [
  (g, t) => { // A mano: tolva de lámina, tambor con volante y abanico sobre una lona.
    madera(g);
    caja(g, 25, 99, 86, 17, 3, S); caja(g, 22, 95, 86, 18, 3, '#2c7f77'); caja(g, 23.5, 96.5, 83, 15, 2, '#6fc4b6'); redondo(g, 65, 103, 7.5, 2.6, VERDE); monton(g, 34, 98, 62, 11, 2.7, VERDE);
    for (const y of [49, 79]) { caja(g, 23, y, 90, 5, 2, '#4a2e17'); caja(g, 24, y + 0.8, 88, 2.4, 1, '#8a5a2c'); }
    abanico(g, 65, 74, 17, 98, 33, t); tambor(g, 30, 50, 74, 27, t);
    tolva(g, 36, 8, 58, 46, 9, PERGAMINO, t);
    L(g, '#39464b', 5, [30, 63], [19, 63]); L(g, '#d5dfe1', 2.2, [30, 63], [19, 63]); volante(g, 19, 63, 24, t, '#5f6e74', '#a9b7bc', '#20282c');
  },
  (g, t) => { // Con motor: chasis negro, correa y caneca para la cascarilla.
    cemento(g);
    for (const x of [12, 105]) { caja(g, x + 2, 12, 6, 90, 2, S); caja(g, x, 9, 6, 90, 2, '#15191c'); caja(g, x + 1.4, 10, 1.6, 88, 0.8, '#59656b'); }
    for (const y of [46, 92]) { caja(g, 12, y, 99, 6, 2, '#15191c'); caja(g, 14, y + 1.2, 95, 1.6, 0.8, '#59656b'); }
    abanico(g, 58, 72, 17, 97, 25, t); tambor(g, 26, 48, 66, 28, t); costal(g, 31, 94, 54, 23, VERDE);
    tolva(g, 27, 7, 62, 45, 9, PERGAMINO, t);
    motor(g, 9, 78, 25, 21, '#2f6a9e', '#7fb2dc', t); correa(g, 20, 62, 84, t); caja(g, 14, 58, 13, 8, 2, '#0f1214'); caja(g, 15.5, 59.5, 10, 2, 1, '#6d7a80');
    circulo(g, 104, 85, 15, S); circulo(g, 101, 81, 15, '#123f6d'); circulo(g, 101, 81, 13.2, '#2f7cc4'); circulo(g, 101, 81, 11, '#0f3257'); redondo(g, 101, 81, 10.4, 2.4, PERGAMINO); aro(g, 101, 81, 14, '#8cc4f2', 1.4, 3.4, 4.9);
    cascarilla(g, 88, 64, 101, 80, t);
  },
  (g, t) => { // De acero: ventilador que se lleva la cascarilla, tablero y tres salidas limpias.
    baldosa(g);
    bloque(g, 12, 38, 84, 58, 6, '#56656a', '#b4c1c4', '#edf3f3', 4); for (const [x, y] of [[17, 43], [91, 43], [17, 91], [91, 91]]) circulo(g, x, y, 1.6, '#66757a');
    abanico(g, 54, 72, 18, 97, 27, t); tambor(g, 20, 48, 68, 28, t); costal(g, 26, 94, 56, 23, VERDE);
    tolva(g, 20, 7, 66, 45, 9, PERGAMINO, t);
    // Ventilador grande con su tubo.
    L(g, S, 15, [92, 66], [104, 66], [104, 40]); L(g, '#46545a', 14, [88, 62], [101, 62], [101, 34]); L(g, '#d3dee0', 10, [88, 62], [101, 62], [101, 34]); L(g, '#ffffff', 2.2, [89, 59.5], [98.5, 59.5]);
    cascarilla(g, 88, 62, 101, 46, t, 8);
    circulo(g, 105, 30, 17, S); circulo(g, 101, 26, 17, '#3f4d52'); circulo(g, 101, 26, 15, '#dbe4e5'); circulo(g, 101, 26, 11.5, '#20282c');
    en(g, () => { g.translate(101, 26); g.rotate(t * 7); for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); P(g, '#aebcc0', [0, -2], [10, -4.5], [10.5, 2], [0, 2]); } }); circulo(g, 101, 26, 3.4, '#c4302a'); aro(g, 101, 26, 13.4, '#8b999d', 1.2);
    pantalla(g, 88, 80, 26, 22, t, '#ffc24d', '#4a3413');
  },
];

// ───────── Zaranda ─────────
const malla = (g, x, y, w, h, paso, hueco, dx = 0) => recorte(g, x, y, w, h, 2, () => { caja(g, x, y, w, h, 0, '#8d999d'); let j = 0; for (let b = y + paso * 0.4; b < y + h; b += paso * 0.82, j++) for (let a = x + paso * 0.4; a < x + w + paso; a += paso) { circulo(g, a + (j % 2) * paso / 2 + dx, b, hueco, '#2d3639'); } });
const rueda = (g, x0, y0, x1, y1, n, r, t, semilla, colores = VERDE, v = 0.16) => { for (let k = 0; k < n; k++) { const u = uno(al(k + semilla) + t * v), y = y0 + al(k + semilla + 300) * (y1 - y0); grano(g, x0 + (x1 - x0) * u + Math.sin(t * 22 + k) * 0.5, y, r * (0.92 + 0.16 * al(k)), al(k + 40) * 3 + u * 4, colores[k % colores.length]); } };
const caen = (g, x0, x1, y0, y1, n, r, t, semilla, colores = VERDE) => { for (let k = 0; k < n; k++) { const u = uno(al(k + semilla) + t * 0.7); grano(g, x0 + al(k + semilla + 60) * (x1 - x0), y0 + (y1 - y0) * u, r, u * 6 + k, colores[k % colores.length]); } };
const RIPIO = ['#7f8a52', '#93844f', '#6d7446', '#a08a58'];
const cajon = (g, x, y, w, h, borde, color, claro, r, colores) => { bloque(g, x, y, w, h, 4, borde, color, claro); caja(g, x + 4, y + 4.5, w - 8, h - 8, 2, 'rgba(20,20,12,.6)'); monton(g, x + 5, y + 5.5, w - 10, h - 10, r, colores); };
const zaranda = [
  (g, t) => { // A mano: marco de madera colgado de cuerdas; lo pequeño cae al cajón.
    madera(g);
    const dx = Math.sin(t * 5) * 3.2;
    cajon(g, 24, 82, 80, 32, '#4a2e17', '#8f5c2c', '#c98d50', 2.1, RIPIO);
    for (const x of [18, 108]) { caja(g, x - 3 + 2, 8, 7, 14, 2, S); caja(g, x - 3.5, 6, 7, 14, 2, '#4a2e17'); caja(g, x - 2, 7.5, 4, 11, 1.4, '#c08548'); }
    for (const [x, u] of [[18, 26 + dx], [108, 100 + dx]]) { L(g, '#7a5a2a', 3.4, [x, 15], [u, 26]); L(g, '#ecd29a', 1.6, [x, 15], [u, 26]); }
    en(g, () => { g.translate(dx, 0); caja(g, 21, 25, 90, 58, 5, S); caja(g, 17, 20, 90, 58, 5, '#5a3516'); caja(g, 19, 22, 86, 54, 4, '#d0924f'); caja(g, 21, 23, 82, 2, 1, '#f2c48a'); caja(g, 25, 28, 74, 42, 2, '#3d2812'); malla(g, 26.5, 29.5, 71, 39, 5.4, 1.75);
      rueda(g, 29, 34, 95, 66, 52, 3.7, 0, 1); for (const x of [17, 107]) { caja(g, x - 4, 42, 8, 15, 3.5, '#5a3516'); caja(g, x - 2.5, 43.5, 5, 12, 2.4, '#e0a562'); } });
    caen(g, 34, 92, 78, 92, 12, 1.7, t, 7, RIPIO);
  },
  (g, t) => { // Con motor: la zaranda naranja de la foto, sobre marco azul.
    cemento(g);
    const v = Math.sin(t * 26) * 0.9;
    for (const y of [36, 88]) { caja(g, 9, y + 4, 106, 7, 2, S); caja(g, 7, y, 106, 7, 2, '#12315a'); caja(g, 8.5, y + 1.3, 103, 2, 1, '#5f93d8'); caja(g, 8.5, y + 3.3, 103, 2.4, 1, '#2a5ca4'); }
    for (const x of [8, 106]) { caja(g, x, 36, 7, 59, 2, '#12315a'); caja(g, x + 1.5, 38, 4, 55, 1.5, '#2a5ca4'); }
    // Lo pequeño, abajo; lo grande sale por la punta.
    cajon(g, 45, 91, 40, 24, '#30393d', '#8b999d', '#dfe7e8', 1.9, RIPIO); caen(g, 50, 80, 84, 98, 9, 1.7, t, 7, RIPIO);
    cajon(g, 88, 78, 27, 37, '#6b3c1c', '#d58a4a', '#efbd8c', 3.5, VERDE);
    en(g, () => { g.translate(0, v); P(g, S, [28, 45], [108, 41], [108, 89], [28, 87]); P(g, '#6b3c1c', [22, 38], [104, 34], [110, 44], [110, 80], [104, 86], [22, 84]); P(g, '#d58a4a', [24, 40], [103, 36], [108, 45], [108, 79], [103, 84], [24, 82]); L(g, '#efbd8c', 1.8, [26, 41.5], [102, 37.7]); caja(g, 30, 45, 76, 32, 2, '#4a2a14'); malla(g, 31, 46, 74, 30, 5.4, 1.75); rueda(g, 32, 49, 106, 73, 58, 3.5, t, 1); });
    for (let i = 0; i < 3; i++) { const u = uno(t * 0.8 + i / 3); grano(g, 104 + u * 3, 74 + u * 12, 3.4, u * 5, VERDE[i]); }
    // Tolva roja y motor de gasolina.
    tolva(g, 9, 9, 40, 40, 8, VERDE, t, undefined, 2.8);
    motor(g, 12, 86, 28, 25, '#c4302a', '#f08a7c', t); caja(g, 14, 88, 24, 8, 3, '#3f4a4e'); caja(g, 15.3, 89.2, 21.4, 5.5, 2, '#f2efe6'); correa(g, 26, 72, 92, t); caja(g, 19, 68, 14, 8, 2, '#0f1214'); caja(g, 21, 69.5, 10, 2, 1, '#6d7a80');
  },
  (g, t) => { // De acero: tres mallas de menor a mayor y un cajón para cada tamaño.
    baldosa(g);
    const v = Math.sin(t * 30) * 0.7, X = [35, 60.5, 86];
    X.forEach((x, i) => cajon(g, x, 84, 24, 31, '#3f4d52', ['#9fb0b4', '#b9c7ca', '#d58a4a'][i], ['#e2eaeb', '#ffffff', '#efbd8c'][i], [1.9, 2.7, 3.8][i], [RIPIO, VERDE, VERDE][i]));
    bloque(g, 27, 33, 88, 48, 6, '#3f4d52', '#c5d1d3', '#ffffff', 4);
    en(g, () => { g.translate(0, v); caja(g, 31, 38, 80, 38, 4, '#12315a'); caja(g, 32.5, 39.5, 77, 35, 3, '#3f73b5'); caja(g, 34, 40, 74, 1.6, 0.8, '#8fb8e8'); X.forEach((x, i) => { malla(g, x + 0.5, 44, 23, 26, [4, 5.4, 7][i], [1.1, 1.75, 2.5][i]); }); rueda(g, 36, 48, 60, 66, 18, 1.9, t, 1, RIPIO, 0.3); rueda(g, 36, 48, 85, 66, 24, 2.7, t, 500, VERDE); rueda(g, 36, 48, 109, 66, 22, 3.7, t, 900, VERDE, 0.11); });
    X.forEach((x, i) => { P(g, '#3f4d52', [x + 3, 74], [x + 21, 74], [x + 18, 87], [x + 6, 87]); P(g, '#e6edee', [x + 5, 75.5], [x + 19, 75.5], [x + 16.5, 86], [x + 7.5, 86]); caen(g, x + 8, x + 16, 74, 88, 4, [1.7, 2.5, 3.3][i], t, i * 70, [RIPIO, VERDE, VERDE][i]); });
    tolva(g, 8, 8, 42, 40, 8, VERDE, t, undefined, 2.8);
    pantalla(g, 78, 9, 36, 21, t, '#7fe3ee', '#123b45');
    motor(g, 8, 56, 21, 25, '#4d5a60', '#93a2a8', t); motor(g, 9, 88, 20, 22, '#4d5a60', '#93a2a8', t);
  },
];

// ───────── Tanques de acero del biorreactor (nivel 3) ─────────
const cerezas = (g, x, y, q, r, t) => { const n = Math.ceil((q * q) / (r * r) * 1.35); for (let k = 0; k < n; k++) { const a = k * 2.39996 + t * 0.12, d = Math.sqrt((k + 0.5) / n) * q, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; circulo(g, px, py, r, '#8d1a16'); circulo(g, px - 0.2, py - 0.3, r * 0.87, CEREZA[Math.floor(al(k * 5.3 + 2) * 4)]); circulo(g, px - r * 0.3, py - r * 0.35, r * 0.24, 'rgba(255,255,255,.7)'); } };
const tanqueAcero = (g, x, y, R, abierto, t) => {
  circulo(g, x + 4, y + 5, R, S); circulo(g, x, y, R, '#3f4d52'); circulo(g, x, y, R - 1.8, '#c3cfd2');
  for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { const a = ((i + r / 2) / 26) * TAU, d = R - 3.6 - r * 2.7; circulo(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.9, '#7c8b90'); } aro(g, x, y, R - 2.6, '#ffffff', 1.5, 3.3, 5);
  const q = R - 8.5; circulo(g, x, y, q + 1.5, '#4c5b60');
  if (abierto) { circulo(g, x, y, q, '#4a100d'); en(g, () => { g.beginPath(); g.arc(x, y, q, 0, TAU); g.clip(); cerezas(g, x, y, q, 2.9, t); }); aro(g, x, y, q - 0.6, 'rgba(30,8,5,.45)', 2.4, 3, 5.4); }
  else { circulo(g, x, y, q, '#dfe7e8'); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; L(g, '#b1bfc3', 1.2, [x + Math.cos(a) * 6, y + Math.sin(a) * 6], [x + Math.cos(a) * (q - 2), y + Math.sin(a) * (q - 2)]); } aro(g, x, y, q - 1.4, '#ffffff', 1.4, 3.3, 5.2); }
};
const tanques = (g, t) => {
  baldosa(g);
  // Tapa levantada detrás del tanque abierto.
  g.fillStyle = S; g.beginPath(); g.ellipse(39, 20, 22, 11, 0, 0, TAU); g.fill(); for (const [r, s, c] of [[22, 11, '#3f4d52'], [20.2, 9.4, '#aebcc0'], [15, 6.4, '#d5dfe1']]) { g.fillStyle = c; g.beginPath(); g.ellipse(36, 17, r, s, 0, 0, TAU); g.fill(); } L(g, '#f8fbfb', 1.6, [24, 14], [36, 11], [46, 12.5]); for (const x of [30, 42]) caja(g, x - 2.5, 24, 5, 8, 1.5, '#3f4d52');
  tanqueAcero(g, 36, 55, 27, true, t); tanqueAcero(g, 90, 47, 27, false, t);
  // Válvula de aire: burbujea.
  circulo(g, 92, 49, 7, S); circulo(g, 90, 47, 7, '#46545a'); circulo(g, 90, 47, 5.6, '#bfe6ee'); for (let i = 0; i < 4; i++) { const u = uno(t * 0.7 + i / 4); circulo(g, 90 + Math.sin(i * 2.3) * 2.6, 49.5 - u * 5, 0.7 + u * 0.9, `rgba(255,255,255,${1 - u * 0.7})`); } aro(g, 90, 47, 4.6, '#ffffff', 1, 3.4, 4.7);
  // Pasarela de rejilla con baranda.
  caja(g, 11, 90, 104, 16, 2, S); caja(g, 8, 86, 105, 16, 2, '#3f4d52'); caja(g, 9.5, 87.5, 102, 13, 1.2, '#8b999d'); for (let i = 0; i < 25; i++) L(g, '#5b6a6f', 1.4, [12 + i * 4.1, 89], [12 + i * 4.1, 99]); L(g, '#f1d04e', 2.6, [9, 86.5], [112, 86.5]); for (let i = 0; i < 5; i++) circulo(g, 11 + i * 25, 86.5, 2.4, '#9a7a12');
  // Tubo y llaves.
  for (const [x, y] of [[36, 82], [90, 74]]) { L(g, '#3f4d52', 6, [x, y], [x, 106]); L(g, '#e2eaeb', 2.8, [x, y], [x, 106]); }
  L(g, '#3f4d52', 7, [14, 108], [76, 108]); L(g, '#e2eaeb', 3.4, [14, 108], [76, 108]); for (let i = 0; i < 5; i++) caja(g, 16 + uno(t * 0.4 + i / 5) * 56, 107, 4, 2, 1, '#c4302a');
  circulo(g, 36, 108, 6, '#0f2f57'); circulo(g, 36, 108, 4.6, '#2f7cc4'); L(g, '#e6f2fb', 1.8, [33, 108], [39, 108]); L(g, '#e6f2fb', 1.8, [36, 105], [36, 111]);
  pantalla(g, 80, 96, 34, 20, t, '#ffc24d', '#4a3413');
};

// ───────── Despulpadora de honey ─────────
const AZ = '#0f2c52', AZ1 = '#24599c', AZ2 = '#6fa3e2', MIEL = ['#eda62c', '#f5bd4a', '#dc8f1c', '#f9cf6c'];
/** Embudo amarillo redondo, con la cereza girando hacia el hueco. */
const embudo = (g, x, y, R, t) => {
  circulo(g, x + 4, y + 5, R, S); circulo(g, x, y, R, '#8a5c06'); circulo(g, x, y, R - 1.8, '#f7c52b'); aro(g, x, y, R - 3.2, '#ffeb9c', 1.8, 3.1, 5.2); circulo(g, x, y, R - 5, '#c98c0c'); circulo(g, x, y, R - 6.2, '#4a100d');
  en(g, () => { g.beginPath(); g.arc(x, y, R - 6.2, 0, TAU); g.clip(); g.translate(x, y); g.rotate(t * 0.5); for (let k = 0; k < 95; k++) { const u = uno((k + 0.5) / 95 - t * 0.08), a = al(k + 500) * TAU + (k % 3) * 2.1 + (1 - u) * 1.2, d = Math.sqrt(u) * (R - 6); circulo(g, Math.cos(a) * d, Math.sin(a) * d, 2.9 * (0.65 + 0.35 * u), '#8d1a16'); circulo(g, Math.cos(a) * d - 0.2, Math.sin(a) * d - 0.3, 2.5 * (0.65 + 0.35 * u), k % 5 ? '#d8322b' : '#ee6a3c'); circulo(g, Math.cos(a) * d - 0.9, Math.sin(a) * d - 1, 0.7, 'rgba(255,255,255,.75)'); } });
};
/** Jaula de varillas que gira: por entre ellas se ve el café con su miel. */
const jaula = (g, x, y, w, h, t) => {
  caja(g, x + 4, y + 6, w, h, 5, S); caja(g, x, y, w, h, 5, '#3d2408'); const liso = w * 0.27, m = w - liso;
  recorte(g, x + 1.5, y + 1.5, w - 3, h - 3, 4, () => {
    for (let k = 0; k < 95; k++) { const u = uno(al(k) + t * 0.05), px = x + u * m, py = y + 3 + al(k + 300) * (h - 6) + Math.sin(t * 3 + k) * 0.9; grano(g, px, py, 2.9, al(k + 9) * 3 + t * 0.6, al(k + 77) > 0.9 ? '#b52b20' : MIEL[k % 4], 'rgba(120,66,6,.55)'); }
    const N = 34, cy = y + h / 2, R = h / 2;
    for (let i = 0; i < N; i++) { const f = t * 0.9 + (i / N) * TAU, c = Math.cos(f); if (c < 0) continue; const py = cy + Math.sin(f) * R, a = 0.5 + 0.75 * c; caja(g, x, py - a / 2 + 0.7, m, a, 0, 'rgba(40,24,6,.4)'); caja(g, x, py - a / 2, m, a, 0, c > 0.75 ? '#ffffff' : c > 0.4 ? '#dbe4e6' : '#9fafb3'); }
    for (const q of [0.33, 0.66]) { cilindro(g, x + m * q, y, 3.2, h, ACERO); }
    cilindro(g, x + m, y, liso, h, ACERO); L(g, '#5d6c71', 1.2, [x + m, y], [x + m, y + h]); for (let i = 0; i < 4; i++) { const f = t * 0.9 + i * TAU / 4; if (Math.cos(f) > 0) circulo(g, x + m + liso * 0.5, cy + Math.sin(f) * (R - 2), 1.3 * Math.max(0.5, Math.cos(f)), '#66757a'); }
    const z = g.createLinearGradient(0, y, 0, y + h); z.addColorStop(0, 'rgba(20,14,4,.38)'); z.addColorStop(0.3, 'rgba(255,255,255,.12)'); z.addColorStop(0.55, 'rgba(0,0,0,0)'); z.addColorStop(1, 'rgba(20,14,4,.5)'); g.fillStyle = z; g.fillRect(x, y, w, h);
  });
  for (const [q, a] of [[x - 3, 6], [x + w - 3, 7]]) { caja(g, q, y - 3, a, h + 6, 2.5, AZ); caja(g, q + 1.4, y - 1.5, a - 2.8, h + 3, 1.6, AZ1); caja(g, q + 1.4, y + 2, 1.4, h * 0.45, 0.7, AZ2); }
};
/** Bandeja de miel: el café sale bañado y brillante. */
const bandejaMiel = (g, x, y, w, h, t) => {
  bloque(g, x, y, w, h, 4, '#46545a', '#dfe7e8', '#ffffff'); caja(g, x + 3.5, y + 3.5, w - 7, h - 7, 3, '#8f5205'); recorte(g, x + 4.5, y + 4.5, w - 9, h - 9, 2.5, () => { caja(g, x, y, w, h, 0, '#e8961a'); monton(g, x + 3, y + 3, w - 6, h - 6, 3, MIEL); for (let i = 0; i < 3; i++) { const px = x + 8 + uno(t * 0.12 + i / 3) * (w - 16), py = y + h * (0.35 + 0.15 * i); g.fillStyle = 'rgba(255,240,180,.55)'; g.beginPath(); g.ellipse(px, py, 5, 1.5, -0.2, 0, TAU); g.fill(); } });
};
/** Hilos de miel con café que bajan de la jaula a la bandeja. */
const chorro = (g, x, y0, w, y1, t) => { P(g, '#46545a', [x - 2, y0], [x + w + 2, y0], [x + w - 1, y1], [x + 1, y1]); P(g, '#dfe7e8', [x, y0], [x + w, y0], [x + w - 3, y1], [x + 3, y1]); en(g, () => { g.beginPath(); g.moveTo(x + 1, y0); g.lineTo(x + w - 1, y0); g.lineTo(x + w - 4, y1 + 3); g.lineTo(x + 4, y1 + 3); g.clip(); for (let i = 0; i < 4; i++) L(g, '#f3b02f', 3 + Math.sin(t * 3 + i), [x + w * (0.16 + i * 0.23), y0], [x + w * (0.2 + i * 0.2), y1 + 3]); caen(g, x + 5, x + w - 5, y0 - 2, y1 + 3, 11, 2.8, t, 21, MIEL); }); };
const cajonPulpa = (g, x, y, w, h, t) => { bloque(g, x, y, w, h, 4, '#4a2e17', '#8f5c2c', '#c98d50'); caja(g, x + 4, y + 4, w - 8, h - 8, 2, '#4a100d'); recorte(g, x + 4.5, y + 4.5, w - 9, h - 9, 2, () => { for (let k = 0; k < 30; k++) { const px = x + 5 + al(k) * (w - 10), py = y + 5 + al(k + 60) * (h - 10); en(g, () => { g.translate(px, py); g.rotate(al(k + 8) * 6); g.fillStyle = ['#b32620', '#8e1a17', '#cf4436'][k % 3]; g.beginPath(); g.ellipse(0, 0, 3, 1.8, 0, 0, Math.PI * 1.25); g.fill(); }); } }); caen(g, x + 6, x + w - 6, y - 9, y + 6, 4, 2, t, 90, ['#b32620', '#cf4436']); };
const abeja = (g, t, x, y, rx, ry) => { const a = t * 0.9, px = x + Math.cos(a) * rx, py = y + Math.sin(a * 2) * ry, d = Math.atan2(Math.cos(a * 2) * 2 * ry, -Math.sin(a) * rx); g.fillStyle = 'rgba(20,24,18,.25)'; g.beginPath(); g.ellipse(px + 3, py + 6, 3.6, 2, 0, 0, TAU); g.fill(); en(g, () => { g.translate(px, py); g.rotate(d); const v = 0.6 + 0.4 * Math.sin(t * 40); for (const s of [-1, 1]) { g.fillStyle = 'rgba(240,250,255,.85)'; g.beginPath(); g.ellipse(-0.5, s * 3.4, 2.4, 3.3 * v, s * 0.4, 0, TAU); g.fill(); } g.fillStyle = '#2a1c08'; g.beginPath(); g.ellipse(0, 0, 4.8, 3.1, 0, 0, TAU); g.fill(); g.fillStyle = '#ffc52e'; g.beginPath(); g.ellipse(0, 0, 4, 2.4, 0, 0, TAU); g.fill(); for (const q of [-1.8, 0.4]) caja(g, q, -2.4, 1.2, 4.8, 0.4, '#2a1c08'); circulo(g, 3.7, 0, 1.6, '#2a1c08'); }); };
const marcoAzul = (g, x, y, w, h) => { for (const q of [y, y + h - 6]) { caja(g, x + 2, q + 3.5, w, 6, 2, S); caja(g, x, q, w, 6, 2, AZ); caja(g, x + 1.3, q + 1.2, w - 2.6, 3.4, 1.2, AZ1); caja(g, x + 3, q + 1.4, w - 6, 1.1, 0.5, AZ2); } for (const q of [x, x + w - 6]) { caja(g, q, y, 6, h, 2, AZ); caja(g, q + 1.3, y + 1.3, 3.4, h - 2.6, 1.2, AZ1); } for (const a of [x + 3, x + w - 3]) for (const b of [y + 3, y + h - 3]) circulo(g, a, b, 1.3, '#dfe7e8'); };
/** Despulpador azul debajo del embudo, con guarda de la polea. */
const cuerpoAzul = (g, x, y, w, h) => { bloque(g, x, y, w, h, 7, AZ, AZ1, AZ2, 4); for (const [a, b] of [[x + 5, y + 5], [x + w - 5, y + 5], [x + 5, y + h - 5], [x + w - 5, y + h - 5]]) circulo(g, a, b, 1.3, '#c4d6ea'); };
const honey = [
  (g, t) => {
    madera(g); marcoAzul(g, 20, 44, 93, 45);
    cajonPulpa(g, 21, 90, 33, 25, t); jaula(g, 50, 45, 57, 34, t); chorro(g, 62, 80, 32, 93, t); bandejaMiel(g, 57, 91, 54, 25, t);
    cuerpoAzul(g, 22, 34, 31, 47); embudo(g, 39, 31, 22, t);
    L(g, '#39464b', 5, [23, 66], [15, 66]); L(g, '#d5dfe1', 2.2, [23, 66], [15, 66]); volante(g, 16, 66, 20, t, '#e9ad1c', '#ffe08a', '#7a5206');
  },
  (g, t) => {
    cemento(g); marcoAzul(g, 9, 42, 105, 48);
    cajonPulpa(g, 37, 91, 27, 25, t); jaula(g, 45, 43, 63, 38, t); chorro(g, 70, 82, 32, 94, t); bandejaMiel(g, 66, 92, 48, 25, t);
    cuerpoAzul(g, 14, 32, 34, 48); motor(g, 9, 88, 26, 24, '#24599c', '#6fa3e2', t); correa(g, 22, 72, 95, t); caja(g, 15, 67, 14, 8, 2, AZ); caja(g, 17, 68.5, 10, 2, 1, AZ2);
    embudo(g, 34, 29, 24, t); abeja(g, t, 88, 24, 16, 7);
  },
  (g, t) => {
    baldosa(g); bloque(g, 9, 40, 107, 47, 6, '#56656a', '#c5d1d3', '#ffffff', 4); marcoAzul(g, 9, 40, 107, 47);
    cajonPulpa(g, 36, 90, 25, 26, t); jaula(g, 45, 40, 65, 40, t); chorro(g, 70, 81, 34, 94, t); bandejaMiel(g, 63, 92, 53, 25, t);
    cuerpoAzul(g, 13, 31, 35, 49); motor(g, 9, 88, 24, 25, '#24599c', '#6fa3e2', t); correa(g, 21, 72, 95, t); caja(g, 14, 67, 14, 8, 2, AZ); caja(g, 16, 68.5, 10, 2, 1, AZ2);
    embudo(g, 34, 30, 25, t); pantalla(g, 82, 9, 32, 21, t, '#ffc24d', '#4a3413'); abeja(g, t, 70, 23, 9, 8);
  },
];

// ───────── Despulpadora clásica ─────────
const VE = '#0c4a2c', VE1 = '#1f8a52', VE2 = '#63c98f', BABA = ['#f3e6bd', '#ead7a0', '#fbf2d4', '#dfc88a'];
const cuadroCereza = (g, x, y, w, h, r, t) => recorte(g, x, y, w, h, 2, () => {
  caja(g, x, y, w, h, 0, '#4a100d'); const px = r * 1.75, py = r * 1.5; let k = 0;
  for (let j = 0; j * py < h + r; j++) for (let i = 0; i * px < w + r; i++, k++) { const cx = x + i * px + (j % 2) * px / 2 + (al(k) - 0.5) * r * 0.7 + Math.sin(t * 5 + k * 2.3) * 0.5, cy = y + j * py + (al(k + 50) - 0.5) * r * 0.6 + Math.cos(t * 6 + k) * 0.4; circulo(g, cx, cy, r, '#7d1512'); circulo(g, cx - 0.2, cy - 0.3, r * 0.87, ['#d8322b', '#c4241f', '#e2463a', '#d8322b', '#ee7a2c'][Math.floor(al(k + 7) * 5)]); circulo(g, cx - r * 0.32, cy - r * 0.38, r * 0.25, 'rgba(255,255,255,.8)'); }
  en(g, () => { const z = g.createRadialGradient(x + w / 2, y + h / 2, 1, x + w / 2, y + h / 2, w * 0.45); z.addColorStop(0, 'rgba(60,5,5,.45)'); z.addColorStop(1, 'rgba(60,5,5,0)'); g.fillStyle = z; g.fillRect(x, y, w, h); });
});
/** Tolva de lámina con franja verde y roja en el labio. */
const tolvaCereza = (g, x, y, w, h, b, t) => {
  tolva(g, x, y, w, h, b, PERGAMINO, 0); cuadroCereza(g, x + b, y + b, w - 2 * b, h - 2 * b, 3.5, t);
  const f = y + h - b + 2.2, q = x + w - b - 6; for (const [d, c] of [[0, '#1f8a52'], [6, '#ffffff'], [9, '#d8322b']]) P(g, c, [q - 14 + d, f], [q - 9 + d, f], [q - 5 + d, y + h - 2.5], [q - 10 + d, y + h - 2.5]);
};
/** Tambor rojo con sus botones: suben y bajan por el lomo al girar. */
const tamborRojo = (g, x, y, w, h, t) => {
  caja(g, x + 3, y + 5, w, h, 4, S); caja(g, x, y, w, h, 4, '#5e1210');
  recorte(g, x + 1.6, y + 1.6, w - 3.2, h - 3.2, 3, () => { cilindro(g, x, y, w, h, ['#8f1d19', '#b32620', '#d23a31', '#ea6354', '#e04c40', '#c4302a', '#a3221d', '#7d1815']); for (let r = 0; r < 10; r++) { const f = t * 1.3 + (r / 10) * TAU, c = Math.cos(f); if (c < 0.05) continue; const py = y + h / 2 + Math.sin(f) * (h / 2 - 1.5); for (let i = 0; i < w / 5.4; i++) { const px = x + 4 + i * 5.4 + (r % 2) * 2.7; g.fillStyle = 'rgba(70,8,6,.6)'; g.beginPath(); g.ellipse(px + 0.4, py + 0.8, 1.6, 1.5 * c, 0, 0, TAU); g.fill(); g.fillStyle = '#ffc9a8'; g.beginPath(); g.ellipse(px, py, 1.35, 1.25 * c, 0, 0, TAU); g.fill(); } } });
};
/** Pata de hierro fundido, verde, con pernos. */
const pata = (g, x, y, w, h) => { bloque(g, x, y, w, h, 3.5, VE, VE1, VE2, 3); for (const q of [y + 7, y + h - 6]) { circulo(g, x + w / 2, q, 2.1, VE); circulo(g, x + w / 2 - 0.3, q - 0.4, 1.3, '#d5e8dc'); } };
/** Volante grande inclinado: se le ven los radios y gira. */
const volanteGrande = (g, cx, cy, rx, ry, t) => {
  const el = (x, y, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.stroke(); }, a = t * 1.3, pt = (f, k = 1) => [cx + Math.cos(f) * rx * k, cy + Math.sin(f) * ry * k];
  el(cx + 5, cy + 5, rx, ry, S, 6); el(cx + 2.4, cy + 0.6, rx, ry, '#5e1210', 6.5);
  for (let i = 0; i < 6; i++) { const f = a + (i * TAU) / 6, m = pt(f + 0.22, 0.55), e = pt(f); for (const [c, w] of [['#5e1210', 4.6], ['#d8372e', 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(...m, ...e); g.stroke(); } }
  el(cx, cy, rx, ry, '#5e1210', 6.5); el(cx, cy, rx, ry, '#d8372e', 3.8); g.strokeStyle = '#ff9a8a'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(cx - 0.6, cy - 0.6, rx, ry, 0, 2.6, 4.9); g.stroke();
  circulo(g, cx, cy, 4.8, '#5e1210'); circulo(g, cx, cy, 3.4, '#f0b429'); circulo(g, cx - 0.8, cy - 0.9, 1.1, '#fff0b8');
  const [mx, my] = pt(a); circulo(g, mx, my, 3, '#39464b'); mango(g, mx - 8, my - 3.5, 12, 7);
};
const cadena = (g, x, y1, y2, t) => { caja(g, x - 4, y1 - 4, 8, y2 - y1 + 8, 4, '#20282c'); g.save(); g.setLineDash([2, 2.2]); g.lineDashOffset = -t * 14; for (const q of [-1.9, 1.9]) L(g, '#c4ced0', 1.5, [x + q, y1], [x + q, y2]); g.restore(); for (const y of [y1, y2]) { circulo(g, x, y, 3.2, '#4d5a60'); circulo(g, x, y, 1.4, '#e2eaeb'); } };
/** Canal de lámina por donde baja la baba, y su bandeja. */
const salidaBaba = (g, x, y0, w, y1, h, t) => {
  P(g, S, [x + 5, y0 + 4], [x + w - 1, y0 + 4], [x + w + 5, y1 + 5], [x, y1 + 5]); P(g, '#46545a', [x + 2, y0], [x + w - 2, y0], [x + w + 1, y1 + 3], [x - 1, y1 + 3]); P(g, '#e6edee', [x + 4, y0], [x + w - 4, y0], [x + w - 1, y1 + 3], [x + 1, y1 + 3]); P(g, '#ffffff', [x + 8, y0], [x + 13, y0], [x + 10, y1 + 3], [x + 5, y1 + 3]);
  caen(g, x + 6, x + w - 6, y0, y1 + 5, 20, 2.8, t, 11, BABA); bloque(g, x - 3, y1, w + 6, h, 4, '#46545a', '#dfe7e8', '#ffffff'); caja(g, x + 0.5, y1 + 3.5, w - 1, h - 7, 2.5, '#a88d4e'); monton(g, x + 1.5, y1 + 4.5, w - 3, h - 9, 2.9, BABA, 0, '#d9c68e');
};
const clasica = [
  (g, t) => {
    madera(g); for (const y of [54, 82]) { caja(g, 36, y + 3, 78, 6, 2, S); caja(g, 34, y, 80, 6, 2, VE); caja(g, 35.3, y + 1.2, 77.4, 2.2, 1, VE1); }
    cajonPulpa(g, 13, 93, 32, 23, t); salidaBaba(g, 54, 74, 52, 95, 21, t); tamborRojo(g, 46, 48, 58, 30, t); pata(g, 38, 42, 10, 48); pata(g, 102, 42, 10, 48);
    tolvaCereza(g, 40, 7, 70, 43, 9, t); L(g, '#39464b', 6, [40, 63], [22, 63]); L(g, '#d5dfe1', 2.6, [40, 63], [22, 63]); cadena(g, 34, 52, 66, t); volanteGrande(g, 20, 60, 9, 27, t);
  },
  (g, t) => {
    cemento(g); for (const y of [54, 84]) { caja(g, 32, y + 3, 82, 6, 2, S); caja(g, 30, y, 84, 6, 2, VE); caja(g, 31.3, y + 1.2, 81.4, 2.2, 1, VE1); }
    cajonPulpa(g, 38, 94, 26, 22, t); salidaBaba(g, 70, 76, 41, 95, 21, t); tamborRojo(g, 44, 49, 62, 32, t); pata(g, 36, 43, 10, 50); pata(g, 104, 43, 10, 50);
    tolvaCereza(g, 37, 6, 76, 45, 9, t);
    // Motor de gasolina con su correa al volante.
    motor(g, 9, 91, 27, 23, '#c4302a', '#f08a7c', t); caja(g, 11, 93, 23, 7, 3, '#3f4a4e'); caja(g, 12.3, 94.2, 20.4, 4.6, 2, '#f2efe6');
    L(g, '#39464b', 6, [38, 58], [22, 58]); L(g, '#d5dfe1', 2.6, [38, 58], [22, 58]); correa(g, 29, 58, 94, t); volanteGrande(g, 17, 56, 8, 25, t); humo(g, 13, 92, t, 0.35);
  },
  (g, t) => {
    baldosa(g); bloque(g, 30, 42, 85, 50, 6, '#56656a', '#c5d1d3', '#ffffff', 4); for (const [x, y] of [[35, 87], [110, 87]]) circulo(g, x, y, 1.6, '#66757a');
    cajonPulpa(g, 37, 94, 27, 22, t); salidaBaba(g, 70, 80, 42, 95, 21, t);
    // Dos tambores, uno detrás del otro.
    tamborRojo(g, 44, 48, 62, 19, t); tamborRojo(g, 44, 65, 62, 19, t * 1.15); pata(g, 36, 43, 10, 47); pata(g, 104, 43, 10, 47);
    tolvaCereza(g, 34, 5, 64, 45, 9, t); motor(g, 9, 91, 26, 23, '#1f8a52', '#63c98f', t);
    L(g, '#39464b', 6, [38, 58], [22, 58]); L(g, '#d5dfe1', 2.6, [38, 58], [22, 58]); correa(g, 29, 58, 94, t); volanteGrande(g, 17, 56, 8, 25, t);
    L(g, '#20282c', 2.4, [107, 28], [107, 46]); pantalla(g, 96, 12, 23, 20, t);
  },
];

// ───────── Secadora (tres casillas: 192 por lado) ─────────
const SECO = ['#dcae6a', '#e9c48a', '#cb9148', '#f0d5a2'], GV = '#14502a', GV1 = '#37a04f', GV2 = '#8fdc97', AM = '#8a6206', AM1 = '#f5c81e', AM2 = '#fff0a0';
const piso3 = (g, f) => en(g, () => { g.scale(1.5, 1.5); f(g); });
/** Cama de café con surcos que el aire caliente va moviendo. */
const cama = (g, x, y, w, h, t, r = 3.8) => { monton(g, x, y, w, h, r, SECO, 0, '#7a5322'); recorte(g, x, y, w, h, 2, () => { for (let i = 0; i < h / 13; i++) { const b = y + 7 + i * 13; g.strokeStyle = 'rgba(90,55,15,.28)'; g.lineWidth = 4; g.beginPath(); for (let a = x; a <= x + w; a += 6) g.lineTo(a, b + Math.sin(a * 0.12 + i * 2) * 1.6); g.stroke(); } for (let i = 0; i < 5; i++) { const u = uno(t * 0.18 + i / 5), z = g.createRadialGradient(x + w * u, y + h * al(i + 4), 1, x + w * u, y + h * al(i + 4), 20); z.addColorStop(0, `rgba(255,190,90,${0.45 * Math.sin(u * Math.PI)})`); z.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = z; g.fillRect(x, y, w, h); } g.fillStyle = 'rgba(40,22,5,.35)'; g.fillRect(x, y, w, 4); g.fillRect(x, y, 4, h); }); };
const vapor = (g, x, y, w, h, t, n = 6) => { for (let i = 0; i < n; i++) { const u = uno(t * 0.22 + al(i + 3)), px = x + al(i + 30) * w + Math.sin(u * 6 + i) * 4; circulo(g, px, y + al(i + 60) * h - u * 20, 3 + u * 8, `rgba(255,252,244,${0.42 * Math.sin(u * Math.PI)})`); } };
const llamas = (g, x, y, w, h, t, azul = false) => { for (let i = 0; i < 4; i++) { const px = x + w * (i + 0.5) / 4, a = h * (0.65 + 0.3 * Math.sin(t * 10 + i * 1.9)), k = w / 8; for (const [c, f] of azul ? [['#3b86ff', 1], ['#bfe4ff', 0.55]] : [['#f2632a', 1], ['#ffd25a', 0.55]]) { g.fillStyle = c; g.beginPath(); g.moveTo(px - k * 1.1 * f, y + h); g.quadraticCurveTo(px - k * f, y + h - a * f * 0.5, px, y + h - a * f); g.quadraticCurveTo(px + k * f, y + h - a * f * 0.5, px + k * 1.1 * f, y + h); g.fill(); } } };
const secadora = [
  (g, t) => { // Estática: caja azul de lámina, café extendido y compuerta de acero al frente.
    piso3(g, madera);
    caja(g, 24, 22, 154, 138, 6, S); caja(g, 16, 13, 154, 138, 6, AZ); caja(g, 18.5, 15.5, 149, 133, 5, '#2663a8'); caja(g, 22, 17.5, 142, 2.6, 1.3, '#8fbdf0'); caja(g, 19.5, 22, 2.4, 118, 1.2, '#5c94d6');
    for (const x of [16, 55, 93, 131, 164]) { caja(g, x, 13, 6, 12, 1.5, AZ); caja(g, x + 1.3, 14, 3.4, 10, 1, '#3f7dc4'); }
    caja(g, 28, 27, 130, 100, 3, AZ); caja(g, 30, 29, 126, 96, 2, '#5b6a70'); malla(g, 30, 29, 126, 96, 5, 1.3); cama(g, 33, 32, 57, 90, t); cama(g, 96, 32, 57, 90, t + 2);
    caja(g, 90, 28, 6, 98, 1, AZ); caja(g, 91.3, 28, 2, 98, 1, '#6fa3e2');
    // Rastrillo que voltea el café.
    const ry = 78 + Math.sin(t * 0.9) * 30; caja(g, 42, ry + 4, 42, 6, 2, 'rgba(50,28,5,.35)'); L(g, '#5a3516', 5.5, [63, ry], [66, ry + 52]); L(g, '#d0924f', 2.8, [63, ry], [66, ry + 52]); caja(g, 40, ry - 3, 46, 7, 2.5, '#5a3516'); caja(g, 41.5, ry - 1.7, 43, 3.6, 1.5, '#d0924f'); for (let i = 0; i < 8; i++) caja(g, 43 + i * 5.3, ry + 3, 2.4, 5, 1, '#5a3516');
    // Puertas del costado, con sus bisagras.
    for (const x of [103, 132]) { caja(g, x, 132, 26, 13, 2, AZ); caja(g, x + 1.4, 133.4, 23.2, 10.2, 1.4, '#3473bd'); circulo(g, x + 21, 138.5, 1.8, '#dfe7e8'); }
    // Compuerta de acero con ventanilla: adentro se ve el fuego.
    bloque(g, 27, 128, 62, 48, 9, '#46545a', '#cfdadc', '#ffffff', 5); caja(g, 36, 136, 44, 30, 3, '#46545a'); caja(g, 38, 138, 40, 26, 2, '#2a0f06'); const q = 0.5 + 0.5 * Math.sin(t * 5); recorte(g, 38, 138, 40, 26, 2, () => { const z = g.createRadialGradient(58, 162, 2, 58, 162, 28); z.addColorStop(0, `rgba(255,150,50,${0.75 + 0.2 * q})`); z.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = z; g.fillRect(38, 138, 40, 26); llamas(g, 40, 143, 36, 21, t); });
    caja(g, 56.5, 137, 3, 28, 0, '#5d6c71'); caja(g, 37, 149.5, 42, 3, 0, '#5d6c71'); L(g, '#39464b', 5, [83, 152], [97, 158]); L(g, '#e2eaeb', 2.4, [83, 152], [97, 158]); circulo(g, 98, 158.5, 3.6, '#0f1214');
    for (const [x, y] of [[104, 162], [122, 162], [140, 162], [113, 155], [131, 155]]) { caja(g, x + 2, y + 3, 32, 9, 4, S); caja(g, x, y, 32, 9, 4, '#5a3516'); caja(g, x + 1.3, y + 1.3, 29.4, 6.4, 3, '#a56a35'); circulo(g, x + 28.5, y + 4.5, 3.6, '#e0b77c'); circulo(g, x + 28.5, y + 4.5, 1.5, '#b07a40'); }
    vapor(g, 40, 50, 105, 70, t);
  },
  (g, t) => { // De gas: torre verde con tapa amarilla, caracol de aire y quemador.
    piso3(g, cemento);
    // Torre.
    caja(g, 76, 23, 84, 122, 5, S); caja(g, 68, 13, 84, 122, 5, GV); caja(g, 70.5, 15.5, 79, 117, 4, GV1); caja(g, 74, 17.5, 72, 2.6, 1.3, GV2); caja(g, 71.5, 21, 2.4, 106, 1.2, GV2);
    for (const [x, y] of [[74.5, 128], [145.5, 128], [145.5, 20]]) circulo(g, x, y, 2, GV); caja(g, 79, 26, 62, 84, 3, GV); cama(g, 82, 29, 56, 78, t);
    // Paletas que revuelven adentro.
    en(g, () => { g.beginPath(); g.rect(82, 29, 56, 78); g.clip(); g.translate(110, 68); g.rotate(t * 0.8); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); caja(g, 0, 0.5, 30, 6, 2, 'rgba(50,28,5,.4)'); caja(g, 0, -2.8, 30, 5.6, 2, '#39464b'); caja(g, 2, -1.5, 26, 1.8, 0.9, '#e2eaeb'); } circulo(g, 0, 0, 7, '#39464b'); circulo(g, 0, 0, 5, '#dfe7e8'); circulo(g, 0, 0, 2, '#66757a'); });
    // Puerta amarilla abierta, con sus refuerzos.
    caja(g, 159, 30, 26, 86, 3, S); caja(g, 152, 23, 27, 86, 3, AM); caja(g, 154, 25, 23, 82, 2, AM1); caja(g, 156, 27, 2.2, 76, 1.1, AM2); for (const y of [42, 88]) { caja(g, 154, y, 23, 5, 1, AM); caja(g, 155, y + 1, 21, 2.2, 1, '#ffdf5e'); } caja(g, 162, 57, 6, 20, 3, '#39464b'); caja(g, 163.5, 58.5, 3, 17, 1.5, '#dfe7e8');
    for (const y of [32, 98]) { caja(g, 148, y, 9, 6, 2, '#39464b'); caja(g, 149.5, y + 1.5, 6, 2, 1, '#c4ced0'); }
    // Ducto y caracol de aire.
    caja(g, 48, 118, 42, 30, 4, S); caja(g, 46, 110, 42, 30, 4, AM); caja(g, 48, 112, 38, 26, 3, AM1); caja(g, 50, 114, 34, 2.6, 1.3, AM2); caja(g, 84, 108, 7, 34, 2, '#39464b'); caja(g, 85.5, 109.5, 3, 31, 1.5, '#c4ced0');
    circulo(g, 45, 130, 36, S); circulo(g, 40, 124, 36, AM); circulo(g, 40, 124, 33.5, AM1); aro(g, 40, 124, 31, AM2, 2.6, 3.2, 4.9); circulo(g, 40, 124, 25, AM); circulo(g, 40, 124, 23, '#1b2226');
    en(g, () => { g.translate(40, 124); g.rotate(t * 5); for (let i = 0; i < 9; i++) { g.rotate(TAU / 9); P(g, '#4d5a60', [5, -2.5], [21, -6], [21.5, 0], [6, 3]); P(g, '#c4ced0', [6, -2], [20, -5], [20.3, -2.5], [6, 0]); } }); circulo(g, 40, 124, 7, '#39464b'); circulo(g, 40, 124, 5, '#dfe7e8'); circulo(g, 40, 124, 2, '#c4302a'); aro(g, 40, 124, 15, 'rgba(230,240,242,.5)', 1.2);
    // Quemador a gas y pipeta.
    L(g, S, 6, [146, 166], [104, 172], [74, 168]); L(g, '#1b2226', 6, [143, 161], [104, 167], [72, 163]); L(g, '#e0902c', 2.8, [143, 161], [104, 167], [72, 163]); caja(g, 45, 159, 34, 24, 5, S); caja(g, 41, 153, 34, 24, 5, AM); caja(g, 43, 155, 30, 20, 4, AM1); caja(g, 46, 158, 24, 14, 2, '#14181b'); llamas(g, 47, 159, 22, 13, t, true);
    circulo(g, 158, 165, 19, S); circulo(g, 153, 159, 19, '#6d1512'); circulo(g, 153, 159, 17, '#d23a31'); aro(g, 153, 159, 14.5, '#ff9a8a', 2, 3.2, 4.8); circulo(g, 153, 159, 9, '#6d1512'); circulo(g, 153, 159, 7, '#39464b'); caja(g, 146, 156.5, 14, 5, 2, '#dfe7e8'); circulo(g, 153, 159, 2.6, '#c99a35');
    en(g, () => { g.translate(14, 34); caja(g, 5, 7, 42, 30, 4, S); caja(g, 1, 1, 42, 30, 4, '#46545a'); caja(g, 3, 3, 38, 26, 3, '#eef2f1'); caja(g, 7, 7, 15, 9, 1.5, '#2f4a33'); caja(g, 9, 10, 3 + 6 * Math.abs(Math.sin(t)), 3, 1, '#a7e07c'); circulo(g, 32, 11.5, 4, '#8f1d19'); circulo(g, 32, 11.5, 2.8, '#ea4f42'); circulo(g, 11, 23, 2.4, Math.sin(t * 4) > 0 ? '#4fd06a' : '#22703a'); circulo(g, 19, 23, 2.4, '#e8a33a'); }); L(g, '#1b2226', 3, [36, 66], [36, 78], [38, 90]);
    vapor(g, 85, 45, 50, 55, t, 5);
  },
  (g, t) => { // Rotativa: tambor verde de seis caras entre dos tapas amarillas, sobre su canal.
    piso3(g, baldosa);
    for (const x of [30, 152]) { caja(g, x + 4, 20, 9, 150, 2, S); caja(g, x, 14, 9, 150, 2, GV); caja(g, x + 1.6, 15.5, 5.8, 147, 1.5, GV1); caja(g, x + 2.2, 17, 1.8, 143, 0.9, GV2); }
    // Canal amarillo por donde sale el café seco.
    P(g, S, [48, 100], [156, 100], [150, 170], [58, 170]); P(g, AM, [40, 92], [152, 92], [143, 163], [49, 163]); P(g, AM1, [43, 94], [149, 94], [140.5, 161], [51.5, 161]); P(g, AM2, [45, 94], [50, 94], [57, 161], [53, 161]);
    en(g, () => { g.beginPath(); g.moveTo(48, 94); g.lineTo(144, 94); g.lineTo(136, 161); g.lineTo(56, 161); g.clip(); for (let k = 0; k < 85; k++) { const u = uno(al(k) + t * 0.3), f = al(k + 200) * 2 - 1; grano(g, 96 + f * (47 - 9 * u), 92 + u * 72, 3.9, al(k + 9) * 3 + u * 3, SECO[k % 4]); } });
    cajon(g, 47, 157, 98, 29, '#46545a', '#dfe7e8', '#ffffff', 3.9, SECO);
    // Tambor: las seis caras giran de verdad y por los huecos se ve el café.
    const x0 = 42, x1 = 150, cy = 62, R = 45, a0 = t * 0.75; caja(g, x0 + 6, cy - R + 12, x1 - x0, R * 2, 4, S);
    for (let k = 0; k < 6; k++) { const f0 = a0 + (k * TAU) / 6, f1 = f0 + TAU / 6, m = (f0 + f1) / 2; if (Math.cos(m) <= 0.02) continue; const y0 = cy + Math.sin(f0) * R, y1 = cy + Math.sin(f1) * R, alto = y1 - y0; if (alto < 0.5) continue; const l = Math.max(0, Math.min(1, 0.5 + 0.5 * Math.cos(m + 0.6))), c = (a, b) => Math.round(a + (b - a) * l); caja(g, x0, y0, x1 - x0, alto, 0, `rgb(${c(22, 88)},${c(92, 200)},${c(48, 108)})`);
      const filas = 7; for (let r = 0; r < filas; r++) for (let i = 0; i < 18; i++) { const px = x0 + 7 + i * 5.7 + (r % 2) * 2.8, py = y0 + alto * (0.14 + r * 0.72 / (filas - 1)); if (px > x1 - 5) continue; g.fillStyle = al(i * 7 + r + k * 31) > 0.4 ? '#d9a65c' : '#0f3f20'; g.beginPath(); g.ellipse(px, py, 1.7, Math.max(0.3, 1.6 * alto / R), 0, 0, TAU); g.fill(); }
      L(g, '#0f4423', 3.4, [x0, y0], [x1, y0]); L(g, '#b8efbd', 1.2, [x0, y0 + 1.4], [x1, y0 + 1.4]);
      if (k === 0 && alto > 12) { const my = (y0 + y1) / 2, mh = alto * 0.62; caja(g, 78, my - mh / 2, 36, mh, 3, '#0f4423'); caja(g, 80, my - mh / 2 + 1.5, 32, Math.max(1, mh - 3), 2, '#49b562'); caja(g, 90, my - 1.5, 12, 3, 1.5, '#dfe7e8'); } }
    for (const [q, w] of [[x0 - 8, 11], [x1 - 3, 13]]) { caja(g, q, cy - R - 5, w, R * 2 + 10, 4, AM); caja(g, q + 1.8, cy - R - 3.2, w - 3.6, R * 2 + 6.4, 3, AM1); caja(g, q + 2.6, cy - R, 2, R * 1.5, 1, AM2); for (let i = 0; i < 6; i++) { const f = a0 + i * TAU / 6; if (Math.cos(f) > 0.05) circulo(g, q + w / 2 + 0.5, cy + Math.sin(f) * (R - 2), 2, AM); } }
    // Transmisión a la derecha.
    L(g, '#39464b', 8, [160, cy], [176, cy]); L(g, '#dfe7e8', 3.6, [160, cy], [176, cy]); correa(g, 174, cy, 118, t); caja(g, 167, cy - 6, 14, 12, 3, '#1b2226'); caja(g, 169, cy - 4, 10, 2.6, 1.3, '#8e9aa0'); motor(g, 157, 108, 30, 27, '#37a04f', '#8fdc97', t);
    // Horno a la izquierda: la candela se ve por la ventana y el aire caliente sube por el ducto al tambor.
    const q = 0.5 + 0.5 * Math.sin(t * 6); pantalla(g, 3, 8, 31, 24, t, '#ffc24d', '#4a3413');
    caja(g, 13, 50, 20, 62, 3, S); caja(g, 9, 44, 20, 64, 3, '#46545a'); cilindro(g, 11, 46, 16, 62, ACERO, true); L(g, '#46545a', 17, [18, 53], [32, 53]); L(g, '#dfe7e8', 13, [18, 53], [32, 53]);
    for (const y of [72, 88]) { caja(g, 7.5, y, 23, 5, 1.5, '#46545a'); caja(g, 9, y + 1.3, 20, 1.8, 0.9, '#ffffff'); }
    for (let i = 0; i < 3; i++) { const u = uno(t * 0.7 + i / 3), y = 100 - u * 44; en(g, () => { g.globalAlpha = Math.sin(u * Math.PI); L(g, '#ff8a2a', 3, [14, y + 5], [18.5, y], [23, y + 5]); }); }
    bloque(g, 3, 104, 47, 60, 6, '#5e1210', '#c4302a', '#f08a7c', 5); caja(g, 8, 110, 37, 38, 4, '#39464b'); caja(g, 10, 112, 33, 34, 3, '#1d0a04');
    recorte(g, 10, 112, 33, 34, 3, () => { const z = g.createRadialGradient(26.5, 142, 3, 26.5, 142, 32); z.addColorStop(0, `rgba(230,90,20,${0.55 + 0.15 * q})`); z.addColorStop(1, "rgba(120,25,5,.1)"); g.fillStyle = z; g.fillRect(10, 112, 33, 34); llamas(g, 9, 115, 35, 32, t); });
    for (const x of [20, 31]) caja(g, x, 111, 2.4, 36, 0, '#39464b'); for (let i = 0; i < 6; i++) caja(g, 10 + i * 6, 153, 3.4, 6, 1.5, '#5e1210');
    en(g, () => { const z = g.createRadialGradient(26, 130, 14, 26, 130, 46); z.addColorStop(0, `rgba(255,140,40,${0.3 + 0.14 * q})`); z.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = z; g.fillRect(0, 84, 72, 92); });
    // El calor entra al tambor por la izquierda.
    en(g, () => { const z = g.createLinearGradient(x0 + 3, 0, x0 + 66, 0); z.addColorStop(0, `rgba(255,130,30,${0.62 + 0.18 * q})`); z.addColorStop(1, 'rgba(255,130,30,0)'); g.fillStyle = z; g.fillRect(x0 + 3, cy - R, 63, R * 2); });
    vapor(g, 60, 40, 80, 45, t, 5);
  },
];

// ───────── Empaque: costales, bolsas de kilo y de 250 g ─────────
// La tolva va siempre arriba a la izquierda: ahí pone el juego el letrero de lo que se está empacando.
const cinta = (g, x, y, w, h, t, vel = 16) => { caja(g, x + 3, y + 5, w, h, 3, S); caja(g, x, y, w, h, 3, '#39464b'); caja(g, x + 1, y + 1.5, w - 2, 3, 1.5, '#dfe7e8'); caja(g, x + 1, y + h - 4.5, w - 2, 3, 1.5, '#dfe7e8'); recorte(g, x + 1, y + 5, w - 2, h - 10, 1, () => { caja(g, x, y, w, h, 0, '#2a3136'); for (let a = x - 10 + (t * vel) % 10; a < x + w + 10; a += 10) L(g, '#444f56', 2, [a, y + 5], [a, y + h - 5]); }); };
/** Lo que viaja por la banda, parejo con ella. */
const viaja = (g, x, y, w, h, t, paso, f, vel = 16) => recorte(g, x + 1, y - 8, w - 2, h + 16, 0, () => { const ini = Math.floor((t * vel) / paso); for (let k = -1; k * paso < w + paso; k++) f(x + k * paso + (t * vel) % paso, y + h / 2, ini - k); });
const costalFique = (g, cx, cy, w, h) => { const x = cx - w / 2, y = cy - h / 2; caja(g, x + 3, y + 4, w, h, 6, S); caja(g, x, y, w, h, 6, '#7a5426'); caja(g, x + 1.6, y + 1.6, w - 3.2, h - 3.2, 5, '#d8b06d'); recorte(g, x + 1.6, y + 1.6, w - 3.2, h - 3.2, 5, () => { for (let a = 3; a < w; a += 3.6) L(g, 'rgba(120,80,30,.28)', 0.9, [x + a, y], [x + a, y + h]); for (let a = 3; a < h; a += 3.6) L(g, 'rgba(120,80,30,.28)', 0.9, [x, y + a], [x + w, y + a]); caja(g, x, cy - 6, w, 5, 0, '#f2b92c'); caja(g, x, cy - 1, w, 3, 0, '#1f5fa8'); caja(g, x, cy + 2, w, 3, 0, '#cf352b'); caja(g, x + 2, y + 2, 3, h, 1.5, 'rgba(255,240,200,.45)'); }); for (let a = 4; a < w - 2; a += 4) L(g, '#fff4d6', 1.3, [x + a, y + 2.5], [x + a + 1.6, y + 5.5]); };
const bolsa = (g, cx, cy, w, h, color, claro, etiqueta, k = 0) => { const x = cx - w / 2, y = cy - h / 2; caja(g, x + 2, y + 3, w, h, 2, S); P(g, 'rgba(10,8,6,.9)', [x - 0.6, y - 0.6], [x + w + 0.6, y - 0.6], [x + w - 0.6, y + h * 0.2], [x + w + 0.6, y + h + 0.6], [x - 0.6, y + h + 0.6], [x + 0.6, y + h * 0.2]); P(g, color, [x + 0.8, y + 0.8], [x + w - 0.8, y + 0.8], [x + w - 2, y + h * 0.2], [x + w - 0.9, y + h - 0.9], [x + 0.9, y + h - 0.9], [x + 2, y + h * 0.2]); caja(g, x + 1.4, y + 1.2, w - 2.8, h * 0.1, 0.6, claro); caja(g, x + w * 0.17, y + h * 0.42, w * 0.66, h * 0.44, 1, etiqueta); grano(g, cx, y + h * 0.6, w * 0.19, 0.7, '#5a2f16', etiqueta); caja(g, x + w * 0.28, y + h * 0.77, w * 0.44, h * 0.045, 0.4, '#5a2f16'); circulo(g, cx, y + h * 0.28, w * 0.07, claro); };
const VISTE = [['#2b2523', '#5c524e', '#f2b632'], ['#c4302a', '#f08a7c', '#fbf0d8'], ['#1f6f4a', '#63c98f', '#fbe7a4'], ['#1f5fa8', '#7fb2ea', '#fbf0d8'], ['#c99657', '#ecc48c', '#fbf0d8']];
const bolsaDe = (g, x, y, w, h, k) => bolsa(g, x, y, w, h, ...VISTE[((k % VISTE.length) + VISTE.length) % VISTE.length]);
/** Boca de un costal o bolsa parado: se va llenando. */
const boca = (g, cx, cy, rx, ry, lleno, tono, colores, t) => { const [oscuro, medio, claro] = tono, el = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }; el(cx + 4, cy + 6, rx + 1, ry + 1, S); el(cx, cy, rx, ry, oscuro); el(cx, cy, rx - 1.6, ry - 1.6, medio); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; L(g, i % 2 ? claro : oscuro, 1, [cx + Math.cos(a) * (rx - 5), cy + Math.sin(a) * (ry - 5)], [cx + Math.cos(a) * (rx - 2.4), cy + Math.sin(a) * (ry - 2.4)]); } el(cx, cy, rx - 5.5, ry - 5.5, oscuro); el(cx, cy, rx - 7, ry - 7, '#2a1a0c');
  en(g, () => { const k = Math.sqrt(Math.max(0.05, lleno)); g.beginPath(); g.ellipse(cx, cy, (rx - 7) * k, (ry - 7) * k, 0, 0, TAU); g.clip(); monton(g, cx - rx, cy - ry, rx * 2, ry * 2, 3.1, colores); }); };
const reloj = (g, x, y, r, f) => { circulo(g, x + 3, y + 4, r, S); circulo(g, x, y, r, '#39464b'); circulo(g, x, y, r - 2, '#fffaf0'); for (let i = 0; i <= 8; i++) { const a = 2.4 + (i / 8) * 4.6; L(g, '#39464b', i % 4 ? 0.8 : 1.6, [x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)], [x + Math.cos(a) * (r - 3.4), y + Math.sin(a) * (r - 3.4)]); } const a = 2.4 + Math.min(1, f) * 4.6; L(g, '#d0322a', 2.2, [x, y], [x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)]); circulo(g, x, y, 2, '#39464b'); };
const chorrito = (g, x, y0, y1, t, colores, n = 8, ancho = 4) => { for (let i = 0; i < n; i++) { const u = uno(t * 1.5 + i / n); grano(g, x + (al(i + 5) - 0.5) * ancho * 2, y0 + (y1 - y0) * u, 2.7, u * 7 + i, colores[i % colores.length]); } };
const pico = (g, x, y, w, h) => { P(g, '#46545a', [x - w / 2 - 1.8, y - 1], [x + w / 2 + 1.8, y - 1], [x + w * 0.28 + 1.6, y + h], [x - w * 0.28 - 1.6, y + h]); P(g, '#dfe7e8', [x - w / 2, y], [x + w / 2, y], [x + w * 0.28, y + h - 1.4], [x - w * 0.28, y + h - 1.4]); P(g, '#ffffff', [x - w / 2 + 2, y], [x - w / 2 + 5, y], [x - w * 0.28 + 3.5, y + h - 1.4], [x - w * 0.28 + 1.5, y + h - 1.4]); };
const cono = (g, x, y, c) => { circulo(g, x + 2, y + 3, 6.5, S); circulo(g, x, y, 6.5, '#8a7a55'); circulo(g, x, y, 5.4, c); aro(g, x, y, 3.8, 'rgba(120,95,50,.5)', 0.8); circulo(g, x, y, 1.8, '#5a4a2a'); };
const KRAFT = ['#7a5426', '#d2a064', '#f0cb95'], FIQUE = ['#7a5426', '#d8b06d', '#f6dfae'];

const ensacadora = [
  (g, t) => { // A mano: la bolsa de papel se llena parada sobre la báscula de reloj.
    madera(g); const u = uno(t * 0.2), f = Math.min(1, u / 0.72);
    bloque(g, 14, 52, 66, 62, 5, '#46545a', '#a9b7bb', '#e6edee', 4); for (let i = 0; i < 6; i++) L(g, '#8b999d', 1.2, [19, 61 + i * 9], [75, 61 + i * 9]);
    boca(g, 47, 84, 27, 24, f, KRAFT, VERDE, t); pico(g, 47, 44, 24, 18); if (u < 0.72) chorrito(g, 47, 61, 82, t, VERDE);
    tolva(g, 8, 6, 78, 42, 9, VERDE, t); L(g, '#39464b', 4.5, [78, 70], [97, 70], [97, 40]); L(g, '#c4ced0', 1.8, [78, 70], [97, 70], [97, 40]); reloj(g, 100, 30, 15.5, f);
    for (let i = 0; i < 4; i++) { const x = 87 - i * 0.8, y = 84 - i * 2.4; caja(g, x, y, 25, 30, 2, '#7a5426'); caja(g, x + 1.2, y + 1.2, 22.6, 27.6, 1.2, '#d8a86c'); } grano(g, 97, 91, 5, 0.7, '#7a5426', '#d8a86c'); cono(g, 104, 63, '#efe0b6');
  },
  (g, t) => { // Costal de fique: torre azul, cabezal que cose y banda.
    cemento(g); cinta(g, 6, 70, 112, 42, t); viaja(g, 6, 70, 112, 42, t, 40, (x, y) => costalFique(g, x, y, 31, 34));
    bloque(g, 8, 6, 74, 62, 5, AZ, '#2f7cc4', '#a5d0f4', 4); caja(g, 12, 52, 66, 13, 2, AZ); caja(g, 13.5, 53.5, 63, 10, 1.5, '#dfe7e8'); pico(g, 32, 56, 28, 17); chorrito(g, 32, 72, 82, t, VERDE, 4); tolva(g, 12, 9, 66, 42, 9, VERDE, t);
    caja(g, 55, 55, 9, 6, 1, '#2f4a33'); caja(g, 56.5, 57, 2 + 4 * uno(t * 0.4), 2, 0.5, '#a7e07c'); circulo(g, 69, 58, 2, '#c4302a'); circulo(g, 74, 58, 2, '#37a04f');
    // Cabezal de costura con sus conos de hilo.
    const b = Math.sin(t * 24) * 1.4; caja(g, 91, 26, 9, 48, 2, AZ); caja(g, 92.5, 27.5, 6, 45, 1.5, '#2f7cc4'); caja(g, 88, 14, 30, 5, 2, '#39464b'); cono(g, 92, 16, '#fff6df'); cono(g, 111, 16, '#f2b92c'); L(g, '#fff6df', 1, [92, 16], [96, 40], [96, 66]); L(g, '#f2b92c', 1, [111, 16], [101, 44], [98, 66]);
    caja(g, 85, 42, 33, 22, 4, S); caja(g, 82, 38, 33, 22, 4, '#39464b'); caja(g, 84, 40, 29, 18, 3, '#e9eef0'); caja(g, 86, 42, 25, 2, 1, '#ffffff'); circulo(g, 106, 49, 6, '#39464b'); circulo(g, 106, 49, 4.5, '#2f7cc4'); L(g, '#ffffff', 1.5, [106, 49], [106 + Math.cos(t * 12) * 3.5, 49 + Math.sin(t * 12) * 3.5]); caja(g, 87, 59, 14, 9 + b, 2, '#39464b'); L(g, '#ffffff', 1.8, [94, 66 + b], [94, 73 + b]);
  },
  (g, t) => { // Al vacío: dos básculas, brazo de chupas y prensa que sella.
    baldosa(g); cinta(g, 5, 70, 114, 42, t); const pren = Math.max(0, Math.sin((t * 16 / 38 + 0.2) * TAU));
    viaja(g, 5, 70, 114, 42, t, 38, (x, y) => { caja(g, x - 12, y - 13, 30, 33, 3, S); caja(g, x - 15, y - 17, 30, 34, 3, '#46545a'); caja(g, x - 13.5, y - 15.5, 27, 31, 2, '#b9c7ca'); for (const [a, b, c, d] of [[-10, -12, -4, 12], [10, -11, 5, 13], [-12, 4, 12, 9]]) L(g, 'rgba(255,255,255,.75)', 1.3, [x + a, y + b], [x + c, y + d]); caja(g, x - 13.5, y - 15.5, 27, 3.5, 1, '#e9f0f1'); caja(g, x - 7.5, y - 6, 15, 15, 1.5, '#c4302a'); grano(g, x, y + 1.5, 4.5, 0.7, '#fff3e0', '#c4302a'); });
    bloque(g, 7, 6, 74, 60, 5, '#56656a', '#c5d1d3', '#ffffff', 4); tolva(g, 11, 9, 66, 40, 8, VERDE, t); for (const x of [26, 60]) { pico(g, x, 50, 24, 17); chorrito(g, x, 65, 74, t + x, VERDE, 3, 3); }
    // Prensa con mangueras y chupas azules.
    caja(g, 88, 57 + 3, 27, 58, 4, S); for (const x of [87, 110]) { caja(g, x, 48, 5, 66, 2, '#39464b'); caja(g, x + 1.3, 49, 2, 64, 1, '#dfe7e8'); } L(g, '#39464b', 4.5, [94, 46], [92, 34], [101, 26]); L(g, '#e6f4f8', 2.2, [94, 46], [92, 34], [101, 26]); L(g, '#39464b', 4.5, [108, 46], [112, 36], [106, 26]); L(g, '#e6f4f8', 2.2, [108, 46], [112, 36], [106, 26]);
    const y = 60 + pren * 12; caja(g, 83, y, 36, 18, 4, AZ); caja(g, 85, y + 2, 32, 14, 3, '#2f7cc4'); caja(g, 87, y + 3, 28, 2, 1, '#a5d0f4'); for (const x of [93, 109]) { circulo(g, x, y + 9.5, 4, '#12315a'); circulo(g, x, y + 9.5, 2.6, '#7fc4f0'); } caja(g, 86, y + 17, 30, 3, 1.5, `rgba(255,${120 + 60 * pren},40,1)`); pantalla(g, 88, 8, 29, 20, t);
  },
];

/** Tolva redonda de acero, llena de café tostado. */
const tolvaRedonda = (g, x, y, R, colores, t) => { circulo(g, x + 4, y + 5, R, S); circulo(g, x, y, R, '#46545a'); circulo(g, x, y, R - 1.8, '#c9d5d8'); brilloAro(g, x, y, R - 3, '#ffffff', 2); aro(g, x, y, R - 3, '#93a2a6', 1.6, 0.3, 1.7); circulo(g, x, y, R - 5.5, '#5d6c71'); circulo(g, x, y, R - 7, '#2a1509'); redondo(g, x, y, R - 7.5, 3, colores, t * 0.15); en(g, () => { const z = g.createRadialGradient(x, y, 1, x, y, R * 0.6); z.addColorStop(0, 'rgba(25,10,2,.6)'); z.addColorStop(1, 'rgba(25,10,2,0)'); g.fillStyle = z; g.beginPath(); g.arc(x, y, R - 7, 0, TAU); g.fill(); }); };
const NEGRA = ['#0f0d0c', '#3a322f', '#7a6e69'];
const guante = (g, x, y, giro) => en(g, () => { g.translate(x, y); g.rotate(giro); caja(g, 9, -5, 15, 17, 5, S); caja(g, 8, -8.5, 16, 17, 5, '#aebac0'); caja(g, 9.5, -7, 13, 14, 4, '#f4f7f7'); L(g, '#c9d3d7', 1.3, [16, -6], [17, 6]); caja(g, 6.5, -8, 5, 16, 2, '#7fb2dc'); for (let i = 0; i < 4; i++) { caja(g, -9, -6.5 + i * 3.5, 14, 4, 2, '#5b8fbd'); caja(g, -8, -5.9 + i * 3.5, 12.5, 2.7, 1.3, '#a9d2f2'); } caja(g, 0, -6.5, 9, 13, 3, '#a9d2f2'); });
const empacadora = [
  (g, t) => { // Tolva redonda en su marco, báscula digital y selladora de mano.
    madera(g); const u = uno(t * 0.2), f = Math.min(1, u / 0.72);
    for (const y of [9, 64]) { caja(g, 11, y + 3, 66, 5, 1, S); caja(g, 9, y, 66, 5, 1, '#2a3136'); caja(g, 10, y + 1, 64, 1.4, 0.7, '#76848b'); } for (const x of [9, 70]) { caja(g, x, 9, 5, 60, 1, '#2a3136'); caja(g, x + 1, 10, 1.4, 58, 0.7, '#76848b'); }
    // Báscula: plato azul oscuro, pantalla y teclas.
    bloque(g, 12, 68, 64, 48, 5, '#6b7a80', '#f3f6f6', '#ffffff', 4); caja(g, 17, 72, 54, 32, 3, '#122a45'); caja(g, 18.5, 73.5, 51, 29, 2, '#1f4a78'); L(g, 'rgba(160,205,245,.5)', 2, [21, 77], [21, 98]);
    caja(g, 17, 106, 27, 7.5, 1.5, '#14202c'); const kg = (f).toFixed(2); g.fillStyle = '#ff5a48'; g.font = '700 6.5px monospace'; g.fillText(kg, 23, 112); for (let i = 0; i < 8; i++) caja(g, 48 + (i % 4) * 5.5, 106 + Math.floor(i / 4) * 4, 4.3, 3, 0.8, i === 7 ? '#c4302a' : '#5b8fbd');
    boca(g, 44, 88, 19, 14, f, NEGRA, TOSTADO, t); pico(g, 43, 62, 17, 15); if (u < 0.72) chorrito(g, 43, 76, 87, t, TOSTADO, 7, 2.5); tolvaRedonda(g, 42, 36, 27, TOSTADO, t);
    // Selladora de mano, turquesa.
    const b = u > 0.78 && u < 0.95 ? 3 : 0; caja(g, 84, 14 + 4, 32, 24, 3, S); caja(g, 81, 12, 34, 23, 4, '#17555a'); caja(g, 82.5, 13.5, 31, 20, 3, '#3fa9a8'); caja(g, 84, 15, 28, 2, 1, '#a4e6e2'); caja(g, 79, 25 + b, 38, 7, 2.5, '#39464b'); caja(g, 81, 26.3 + b, 34, 2.4, 1.2, b ? '#ff9a3c' : '#c4ced0'); L(g, '#1b2226', 2, [98, 12], [94, 6], [84, 7]);
    for (let i = 0; i < 2; i++) bolsaDe(g, 98, 60 + i * 36, 27, 34, 0);
  },
  (g, t) => { // Canal inclinado que vibra: el café baja solo y unas manos con guantes sostienen la bolsa.
    cemento(g); caja(g, 9, 10, 108, 106, 10, S);
    g.fillStyle = '#c3ced2'; g.beginPath(); g.roundRect(6, 6, 109, 108, 12); g.fill(); g.fillStyle = '#f6f9f9'; g.beginPath(); g.roundRect(7.5, 7.5, 106, 105, 11); g.fill(); for (const [a, b, c, d] of [[14, 70, 11, 104], [30, 108, 52, 111], [104, 14, 110, 44], [80, 110, 100, 104], [12, 84, 20, 108]]) L(g, '#d5dee1', 2.4, [a, b], [c, d]);
    bloque(g, 13, 12, 88, 66, 4, '#6b7a80', '#ccd7da', '#ffffff', 3); for (const [x, y] of [[18, 73], [96, 17], [96, 73]]) circulo(g, x, y, 1.6, '#66757a');
    for (let i = 0; i < 3; i++) bolsaDe(g, 22 + i * 22, 96, 19, 26, 0);
    // Tablero con su botón rojo.
    bloque(g, 77, 13, 32, 26, 3, '#39464b', '#e3e9ea', '#ffffff'); caja(g, 81, 18, 14, 8, 1.2, '#1b3f5c'); caja(g, 82.5, 20, 4 + 6 * Math.abs(Math.sin(t)), 3.6, 0.8, '#7fd0f0'); circulo(g, 102, 22, 3.6, '#8f1d19'); circulo(g, 102, 22, 2.5, '#ea4f42'); circulo(g, 84, 32, 2, '#37a04f'); circulo(g, 91, 32, 2, '#e8a33a');
    boca(g, 92, 90, 17, 15, 0.55 + 0.4 * Math.sin(t * 0.8) ** 2, NEGRA, TOSTADO, t);
    en(g, () => { g.translate(48 + Math.sin(t * 28) * 0.6, 40); g.rotate(0.83); caja(g, 0, -9, 60, 24, 3, S); P(g, '#46545a', [0, -14], [62, -9], [62, 9], [0, 14]); P(g, '#eef3f3', [1, -12.3], [60.5, -7.6], [60.5, 7.6], [1, 12.3]); P(g, '#7a898d', [1, -8.5], [60.5, -4.8], [60.5, 4.8], [1, 8.5]); for (let i = 0; i < 30; i++) { const u = uno(al(i) + t * 0.45); grano(g, 2 + u * 58, (al(i + 40) - 0.5) * (14 - u * 6), 2.9, al(i + 9) * 3 + u * 3, TOSTADO[i % 4]); } });
    tolvaRedonda(g, 40, 34, 26, TOSTADO, t); const m = Math.sin(t * 1.6) * 1.2; guante(g, 102 + m, 80, -0.25); guante(g, 100 + m, 103, 0.35);
  },
  (g, t) => { // Vertical con vidrio: rollo, tubo formador, mordaza que sella y bolsas que salen por la rampa.
    baldosa(g); const c = uno(t * 0.7);
    bloque(g, 8, 34, 72, 58, 6, '#56656a', '#aebcc0', '#ffffff', 4); caja(g, 13, 46, 62, 41, 3, '#22333c'); caja(g, 14.5, 47.5, 59, 38, 2, '#35505e');
    // Adentro, tras el vidrio: película negra bajando y mordaza.
    recorte(g, 14.5, 47.5, 59, 38, 2, () => { caja(g, 31, 44, 26, 44, 0, '#171312'); caja(g, 34, 44, 4, 44, 0, '#5c524e'); for (let i = -1; i < 3; i++) { const y = 46 + (i + c) * 20; caja(g, 37, y, 14, 9, 1, '#f2b632'); grano(g, 44, y + 4.5, 3, 0.7, '#5a2f16', '#f2b632'); } const a = Math.max(0, Math.sin(c * TAU)) * 7; for (const [x, s] of [[16 + a, 1], [58 - a, -1]]) { caja(g, x, 68, 15, 9, 2, AZ); caja(g, x + 1.3, 69.3, 12.4, 3, 1.3, '#5f9fe0'); caja(g, s > 0 ? x + 12.5 : x, 70, 2.5, 6, 1, '#ff9a3c'); } P(g, 'rgba(255,255,255,.22)', [18, 47], [30, 47], [16, 86], [14, 86], [14, 60]); P(g, 'rgba(255,255,255,.16)', [62, 47], [69, 47], [56, 86], [49, 86]); });
    caja(g, 42.5, 46, 3, 41, 0, 'rgba(230,240,242,.75)'); tolvaRedonda(g, 40, 29, 24, TOSTADO, t);
    // Pantalla táctil en su brazo.
    L(g, '#39464b', 5, [72, 40], [88, 34]); bloque(g, 80, 9, 37, 30, 4, '#46545a', '#dfe7e8', '#ffffff'); caja(g, 84, 14, 23, 16, 1.5, '#123a5c'); caja(g, 85.5, 15.5, 20, 13, 1, '#2f7cc4'); for (let i = 0; i < 4; i++) { const a = 3 + 7 * Math.abs(Math.sin(t * 1.4 + i)); caja(g, 87.5 + i * 4.5, 27.5 - a, 3, a, 0.5, '#e6f4ff'); } circulo(g, 112, 17, 2, '#c4302a'); circulo(g, 112, 24, 2, '#37a04f'); circulo(g, 112, 31, 2, '#f2b632');
    // Rampa y banda con las bolsas listas.
    P(g, '#46545a', [30, 88], [58, 88], [62, 100], [26, 100]); P(g, '#eef3f3', [32, 89], [56, 89], [60, 100], [28, 100]); cinta(g, 84, 44, 34, 72, 0); recorte(g, 85, 49, 32, 62, 1, () => { for (let a = -10 + (t * 20) % 10; a < 80; a += 10) L(g, '#444f56', 2, [89, 44 + a], [113, 44 + a]); }); caja(g, 8, 97, 80, 20, 3, '#39464b'); recorte(g, 9.5, 98.5, 78, 17, 2, () => { caja(g, 8, 97, 80, 20, 0, '#2a3136'); for (let a = -10 + (t * 20) % 10; a < 90; a += 10) L(g, '#444f56', 2, [8 + a, 98], [8 + a, 117]); });
    const paso = 34, av = (t * 20) % paso, ini = Math.floor(t * 20 / paso), VE4 = [0, 5, 6]; recorte(g, 84, 44, 34, 72, 3, () => { for (let i = -1; i < 4; i++) { const q = (((ini - i) % 3) + 3) % 3; bolsa(g, 101, 116 - (i * paso + av), 22, 30, ...[VISTE[0], ['#a7b3b8', '#eef3f4', '#fbf0d8'], ['#8a4b25', '#d08a58', '#fbf0d8']][VE4.indexOf(VE4[q])]); } }); bolsa(g, 24 + (t * 20) % 66 * 0.85, 106, 15, 18, ...VISTE[0]);
  },
];

const AMARILLA = ['#e9a90c', '#ffe27a', '#fff6d6'];
const dosificadora = [
  (g, t) => { // Selladora al vacío de mesa: chupa el aire y la bolsa transparente queda pegada al café.
    madera(g); const u = uno(t * 0.25), v = Math.min(1, Math.max(0, (u - 0.15) / 0.45)), fin = u > 0.65; tolva(g, 8, 6, 62, 38, 8, TOSTADO, t);
    // Bolsas vacías, en abanico.
    for (let i = 0; i < 5; i++) en(g, () => { g.translate(98, 40); g.rotate(-0.42 + i * 0.19); caja(g, -11, -33, 22, 36, 2, 'rgba(90,115,125,.55)'); caja(g, -10, -32, 20, 34, 1.5, 'rgba(236,246,250,.8)'); L(g, '#ffffff', 1.2, [-7, -29], [-7, -4]); });
    // La bolsa con su café: el plástico se encoge.
    const e = 4 * (1 - v); caja(g, 38 + 3, 80 + 4, 48, 37, 3, S); caja(g, 38 - e / 2, 76, 48 + e, 41, 4, 'rgba(120,150,160,.9)'); caja(g, 39.5 - e / 2, 76, 45 + e, 39.5, 3, '#e4f0f4'); caja(g, 42 - e / 3, 84, 40 + e * 0.66, 28.5, 4, '#3a1e0e'); monton(g, 43 - e / 3, 85, 38 + e * 0.66, 26.5, 3.1, TOSTADO); for (const [a, b, c, d] of [[45, 90, 56, 87], [66, 108, 78, 102], [44, 104, 48, 110], [72, 88, 79, 92]]) L(g, `rgba(255,255,255,${0.3 + 0.5 * v})`, 1.4, [a, b], [c, d]);
    for (let i = 0; i < 4 && !fin; i++) { const k = uno(t * 1.6 + i / 4); circulo(g, 47 + i * 10, 88 - k * 12, 1.5, `rgba(255,255,255,${(1 - k) * (u > 0.15 ? 1 : 0)})`); }
    // La máquina, plateada con panel negro.
    caja(g, 10, 57, 108, 30, 6, S); caja(g, 6, 51, 110, 30, 6, '#2a3136'); caja(g, 8, 53, 106, 24, 5, '#cbd5d8'); cilindro(g, 12, 54, 98, 21, ['#e9eff0', '#f8fbfb', '#dbe4e6', '#c3ced2', '#aebcc0']); for (const x of [6, 104]) { caja(g, x, 51, 12, 30, 5, '#1b2226'); caja(g, x + 2, 53, 8, 24, 3, '#39464b'); } caja(g, 34, 48, 56, 25, 4, '#0c0f11'); caja(g, 36, 50, 52, 20, 3, '#20282c'); caja(g, 38, 51, 48, 1.8, 0.9, '#5d6c71');
    const paso = u < 0.15 ? 0 : u < 0.6 ? 1 + Math.floor((u - 0.15) / 0.15) : 4; for (let i = 0; i < 5; i++) { caja(g, 40 + i * 9.3, 57, 7, 9, 1.5, i === paso ? '#7fd8ff' : '#4d5a60'); circulo(g, 43.5 + i * 9.3, 61.5, 1.7, i === paso ? '#ffffff' : '#8e9aa0'); } caja(g, 20, 77, 84, 2.6, 1.3, fin ? '#ff9a3c' : `rgba(80,170,255,${0.6 + 0.4 * Math.sin(t * 7)})`);
  },
  (g, t) => { // Vertical de rollo: la película amarilla baja, se llena y salen bolsitas.
    cemento(g); bloque(g, 8, 8, 72, 78, 5, '#56656a', '#c5d1d3', '#ffffff', 4); for (const y of [14, 80]) circulo(g, 74, y, 1.6, '#66757a');
    // Rollo de película, grande y brillante.
    const giro = t * 1.1; caja(g, 87, 12, 32, 40, 4, S); recorte(g, 84, 8, 31, 40, 4, () => { cilindro(g, 84, 8, 31, 40, ['#b37c06', '#e9a90c', '#ffd34a', '#fff0a8', '#ffdc62', '#eeb418', '#b37c06']); for (let i = -1; i < 4; i++) { const y = 8 + (i + uno(giro * 0.5)) * 14; caja(g, 91, y, 17, 7.5, 1.5, 'rgba(255,250,230,.9)'); grano(g, 99.5, y + 3.75, 3, 0.7, '#5a2f16', '#fff6d6'); } }); for (const x of [81, 113]) { caja(g, x, 6, 5, 44, 2, '#39464b'); caja(g, x + 1.3, 8, 2, 40, 1, '#c4ced0'); }
    P(g, '#8a6206', [85, 46], [114, 46], [62, 66], [36, 66]); P(g, '#f3bb22', [87, 46], [112, 46], [60, 65], [39, 65]); L(g, '#fff0a8', 1.8, [92, 47], [45, 64]);
    // Película con el café ya marcado, bajando por el frente.
    recorte(g, 34, 60, 30, 32, 2, () => { caja(g, 34, 60, 30, 32, 0, '#8a6206'); caja(g, 36, 60, 26, 32, 0, '#f3bb22'); caja(g, 38, 60, 3, 32, 0, '#ffe88a'); for (let i = -1; i < 3; i++) { const y = 60 + (i + uno(giro * 0.5)) * 17; caja(g, 42, y, 15, 9, 1.5, '#fff6d6'); grano(g, 49.5, y + 4.5, 3.2, 0.7, '#5a2f16', '#fff6d6'); } }); const a = Math.max(0, Math.sin(giro * 0.5 * TAU)) * 4; for (const x of [25 + a, 61 - a]) { caja(g, x, 83, 12, 9, 2, '#39464b'); caja(g, x + 1.3, 84.3, 9.4, 2.6, 1.3, '#c4ced0'); } caja(g, 34, 90.5, 30, 2.6, 1.3, '#ff7a2c');
    tolvaRedonda(g, 38, 31, 25, TOSTADO, t);
    // Tablero amarillo y verde.
    bloque(g, 10, 60, 20, 17, 3, '#39464b', '#eef2f1'); caja(g, 13, 63, 14, 7, 1, '#e8d34a'); caja(g, 14, 65, 3 + 8 * uno(t * 0.5), 3, 0.6, '#4a6a1a'); circulo(g, 15, 73.5, 1.5, '#37a04f'); circulo(g, 20, 73.5, 1.5, '#c4302a');
    // Bandeja de salida y canasta.
    P(g, S, [34, 96], [68, 96], [84, 120], [30, 120]); P(g, '#46545a', [32, 93], [66, 93], [72, 117], [26, 117]); P(g, '#eef3f3', [34, 94], [64, 94], [69.5, 115.5], [28.5, 115.5]); const k = uno(giro * 0.5); bolsa(g, 49, 92 + k * 20, 17, 22, ...AMARILLA);
    cajon(g, 77, 60, 40, 56, '#4a2e17', '#8f5c2c', '#c98d50', 1, ['#3a2410']); for (let i = 0; i < 6; i++) en(g, () => { g.translate(88.5 + (i % 2) * 17, 72 + Math.floor(i / 2) * 16.5); g.rotate((al(i + 3) - 0.5) * 0.3); bolsa(g, 0, 0, 15.5, 20, ...AMARILLA); });
  },
  (g, t) => { // Multicabezal: diez vasos pesan a la vez y sueltan los 250 gramos justos.
    baldosa(g); cinta(g, 5, 84, 114, 30, t, 24); viaja(g, 5, 84, 114, 30, t, 20, (x, y, k) => bolsaDe(g, x, y, 15.5, 22, k), 24); pico(g, 73, 76, 30, 14); const cx = 73, cy = 50, R = 37;
    circulo(g, cx + 4, cy + 6, R, S); circulo(g, cx, cy, R, '#39464b'); circulo(g, cx, cy, R - 2, '#aab8bc'); const suelta = Math.floor(t * 4) % 10;
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, ab = i === suelta || i === (suelta + 4) % 10 || i === (suelta + 7) % 10; en(g, () => { g.translate(cx, cy); g.rotate(a); P(g, '#46545a', [14, -4], [34, -10], [34, 10], [14, 4]); P(g, ab ? '#ffd98a' : '#eef3f3', [15, -3], [32.5, -8.3], [32.5, 8.3], [15, 3]); recorte(g, 21, -5.5, 10, 11, 2, () => { caja(g, 21, -5.5, 10, 11, 0, '#3a1e0e'); if (!ab) monton(g, 21, -5.5, 10, 11, 2.5, TOSTADO); }); for (let k = 0; k < 2; k++) grano(g, 13 + uno(t * 1.2 + k / 2 + i * 0.13) * 9, k * 2 - 1, 2.2, i + k, TOSTADO[k]); }); circulo(g, cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3), 1.5, ab ? '#ff8a3a' : '#7be36a'); }
    circulo(g, cx, cy, 14, '#39464b'); circulo(g, cx, cy, 12.5, '#dfe7e8'); redondo(g, cx, cy, 11, 2.7, TOSTADO, t * 0.9); aro(g, cx, cy, 13, '#ffffff', 1.2, 3.2, 4.9);
    tolva(g, 7, 6, 46, 34, 7, TOSTADO, t, undefined, 2.7); L(g, '#39464b', 10, [50, 32], [62, 42]); L(g, '#dfe7e8', 6.5, [50, 32], [62, 42]); for (let i = 0; i < 3; i++) { const u = uno(t * 1.2 + i / 3); grano(g, 50 + u * 14, 32 + u * 11, 2.4, u * 6, TOSTADO[i]); } pantalla(g, 6, 56, 28, 21, t);
  },
];

// ───────── Tanque de fermentar y lavadora ─────────
const CREMA = ['#f3e2b4', '#e8cf95', '#faf0d0', '#d8b56e'], ROJ = '#7d1613', ROJ1 = '#d23a31', ROJ2 = '#ff9a8a';
/** Baba fermentando: grano, espuma y burbujas que revientan. */
const baba = (g, x, y, w, h, r, t) => recorte(g, x, y, w, h, r, () => {
  caja(g, x, y, w, h, 0, '#d9b974'); const n = Math.round(w * h / 34); for (let k = 0; k < n; k++) { const px = x + al(k) * w + Math.sin(t * 0.8 + k) * 1.2, py = y + al(k + 300) * h + Math.cos(t * 0.7 + k * 1.7) * 1.2; grano(g, px, py, 3.7, al(k + 9) * 3.1, CREMA[k % 4], 'rgba(130,90,30,.4)'); }
  for (let k = 0; k < w * h / 210; k++) { const u = uno(t * 0.35 + al(k + 500)), px = x + 5 + al(k + 600) * (w - 10), py = y + 5 + al(k + 700) * (h - 10), q = 1 + u * 3.6; g.fillStyle = `rgba(255,253,244,${0.35 * (1 - u)})`; g.beginPath(); g.arc(px, py, q, 0, TAU); g.fill(); g.strokeStyle = `rgba(255,255,255,${0.95 * (1 - u * u)})`; g.lineWidth = 1.1; g.stroke(); }
  g.strokeStyle = 'rgba(70,45,10,.3)'; g.lineWidth = 5; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke();
});
const fondoSeco = (g, x, y, w, h, r, color = '#b7c5c9') => recorte(g, x, y, w, h, r, () => { caja(g, x, y, w, h, 0, color); caja(g, x, y, w, 7, 0, 'rgba(20,30,34,.28)'); caja(g, x, y, 5, h, 0, 'rgba(20,30,34,.16)'); g.fillStyle = 'rgba(20,30,34,.35)'; g.beginPath(); g.arc(x + w / 2, y + h / 2, 5, 0, TAU); g.fill(); });
/** Tina de acero de borde redondo, con sus remaches. */
const tina = (g, x, y, w, h, r, t, vacio) => { caja(g, x + 4, y + 5, w, h, r, S); caja(g, x, y, w, h, r, '#46545a'); caja(g, x + 1.8, y + 1.8, w - 3.6, h - 3.6, r - 1.8, '#c5d1d4'); g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.beginPath(); g.roundRect(x + 3.6, y + 3.6, w - 7.2, h - 7.2, r - 3.6); g.stroke(); caja(g, x + 6, y + 6, w - 12, h - 12, r - 6, '#5d6c71'); (vacio ? fondoSeco : baba)(g, x + 7.5, y + 7.5, w - 15, h - 15, r - 7.5, vacio ? undefined : t); };
const llave = (g, x, y, r, t = 0) => { circulo(g, x + 1.5, y + 2, r, S); circulo(g, x, y, r, ROJ); aro(g, x, y, r - 1.6, ROJ1, 2.2); for (let i = 0; i < 3; i++) { const a = t + i * TAU / 3; L(g, ROJ1, 1.8, [x, y], [x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)]); } circulo(g, x, y, 1.8, '#f2b632'); };
const tanque = [
  (g, t, vacio) => { // Una tina de baldosa, con su pala de madera.
    caja(g, 9, 13, 113, 110, 12, S); caja(g, 5, 5, 112, 113, 12, '#8d9899'); caja(g, 5, 5, 112, 108, 12, '#1d5c92'); caja(g, 7, 7, 108, 104, 10, '#f1f5f4');
    recorte(g, 7, 7, 108, 104, 10, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = 7 + i * 12.1, y = 7 + j * 11.7, borde = !i || !j || i === 8 || j === 8; caja(g, x + 0.7, y + 0.7, 10.7, 10.3, 1.5, borde ? ((i + j) % 2 ? '#2f7cc4' : '#5aa2de') : al(i * 9 + j) > 0.5 ? '#e4ecec' : '#f7fafa'); if (borde) caja(g, x + 2, y + 2, 7, 1.5, 0.7, 'rgba(255,255,255,.4)'); } });
    caja(g, 21, 20, 80, 78, 12, '#5f7f8a'); (vacio ? fondoSeco : baba)(g, 23, 22, 76, 74, 10, vacio ? '#dfe8e8' : t);
    if (vacio) for (let i = 1; i < 6; i++) { L(g, 'rgba(90,120,128,.3)', 1, [23 + i * 12.7, 28], [23 + i * 12.7, 95]); L(g, 'rgba(90,120,128,.3)', 1, [27, 22 + i * 12.3], [98, 22 + i * 12.3]); }
    const a = vacio ? 0 : Math.sin(t * 1.1); en(g, () => { g.translate(104, 104); g.rotate(-2.3 + a * 0.13); L(g, 'rgba(50,30,5,.3)', 6, [2, 6], [56, 6]); caja(g, 0, -3, 58, 6, 3, '#5a3516'); caja(g, 1.3, -1.7, 55, 2.8, 1.4, '#c98d50'); caja(g, 52, -9, 20, 18, 4, '#5a3516'); caja(g, 53.5, -7.5, 17, 15, 3, '#d9a262'); caja(g, 55, -6, 13, 2, 1, '#f2c790'); });
  },
  (g, t, vacio) => { // Dos tinas de acero en marco verde, con llaves y tubo de salida.
    cemento(g); for (const y of [12, 88]) { caja(g, 10, y + 4, 106, 7, 2, S); caja(g, 8, y, 106, 7, 2, VE); caja(g, 9.5, y + 1.3, 103, 2.4, 1.2, VE2); caja(g, 9.5, y + 3.6, 103, 2, 1, VE1); }
    tina(g, 10, 8, 50, 88, 23, t, vacio); tina(g, 63, 8, 50, 88, 23, t + 3, vacio); for (const x of [35, 88]) { L(g, '#46545a', 9, [x, 95], [x, 106]); L(g, '#e2eaeb', 5, [x, 95], [x, 106]); }
    caja(g, 12, 106, 104, 11, 5, S); caja(g, 8, 102, 106, 11, 5, '#46545a'); caja(g, 9.8, 103.8, 102, 7.4, 3.5, '#cfdadc'); caja(g, 12, 104.5, 96, 2, 1, '#ffffff'); if (!vacio) for (let i = 0; i < 6; i++) caja(g, 13 + uno(t * 0.25 + i / 6) * 92, 107.5, 5, 2, 1, '#e0c078'); llave(g, 35, 101, 7); llave(g, 88, 101, 7);
  },
  (g, t, vacio) => { // Cono de acero con agitador: marco rojo, acople amarillo y motor azul.
    baldosa(g); for (const [x, y] of [[8, 8], [101, 8], [8, 87]]) { caja(g, x + 3, y + 4, 13, 13, 3, S); caja(g, x, y, 13, 13, 3, ROJ); caja(g, x + 1.6, y + 1.6, 9.8, 9.8, 2, ROJ1); caja(g, x + 3, y + 2.8, 7, 1.6, 0.8, ROJ2); circulo(g, x + 6.5, y + 7.5, 2, '#dfe7e8'); }
    L(g, ROJ, 6, [14, 14], [108, 14]); L(g, ROJ1, 3, [14, 14], [108, 14]); L(g, ROJ, 6, [14, 14], [14, 94]); L(g, ROJ1, 3, [14, 14], [14, 94]);
    circulo(g, 65, 62, 47, S); circulo(g, 61, 56, 47, '#46545a'); circulo(g, 61, 56, 45, '#c5d1d4'); brilloAro(g, 61, 56, 43, '#ffffff', 2.4); aro(g, 61, 56, 43, '#93a2a6', 1.8, 0.3, 1.8); circulo(g, 61, 56, 39.5, '#5d6c71');
    if (vacio) { for (let i = 0; i < 6; i++) circulo(g, 61, 56, 38 - i * 5.5, ['#d3dee0', '#c3cfd2', '#b3c0c4', '#a3b1b5', '#8f9ea3', '#5d6c71'][i]); } else en(g, () => { g.beginPath(); g.arc(61, 56, 38, 0, TAU); g.clip(); baba(g, 23, 18, 76, 76, 38, t); const z = g.createRadialGradient(61, 56, 6, 61, 56, 38); z.addColorStop(0, 'rgba(110,70,15,.4)'); z.addColorStop(1, 'rgba(110,70,15,0)'); g.fillStyle = z; g.fillRect(23, 18, 76, 76); });
    en(g, () => { g.translate(61, 56); g.rotate(vacio ? 0.4 : t * 0.9); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); caja(g, 2, 0, 33, 6, 2, 'rgba(50,30,5,.35)'); caja(g, 0, -3, 34, 6, 2.5, '#39464b'); caja(g, 3, -1.6, 29, 2, 1, '#eef3f3'); caja(g, 28, -8, 6.5, 16, 2, '#39464b'); caja(g, 29.5, -6.5, 3.2, 13, 1.5, '#dfe7e8'); } });
    circulo(g, 61, 56, 10, '#8a6206'); circulo(g, 61, 56, 8.3, '#f5c81e'); brilloAro(g, 61, 56, 6.8, '#fff0a0', 1.4); circulo(g, 61, 56, 3, '#39464b');
    L(g, S, 9, [89, 88], [101, 100]); L(g, '#46545a', 9, [87, 84], [100, 97]); L(g, '#e2eaeb', 5, [87, 84], [100, 97]); motor(g, 84, 90, 32, 24, '#2f7cc4', '#a5d0f4', t); llave(g, 40, 107, 8); L(g, '#46545a', 7, [49, 107], [82, 107]); L(g, '#e2eaeb', 3.6, [49, 107], [82, 107]); pantalla(g, 8, 97, 24, 18, t);
  },
];
/** Recorrido del agua por el canal en zigzag, de 0 a 1. */
const RECORRIDO = [[18, 27], [100, 27], [100, 62], [22, 62], [22, 97], [97, 97]];
const LARGOS = RECORRIDO.slice(1).map(([x, y], i) => Math.hypot(x - RECORRIDO[i][0], y - RECORRIDO[i][1])), LARGO = LARGOS.reduce((a, b) => a + b);
const porCanal = (u) => { let d = u * LARGO; for (let i = 0; i < LARGOS.length; i++) { if (d <= LARGOS[i] || i === LARGOS.length - 1) { const f = d / LARGOS[i], [a, b] = RECORRIDO[i], [c, e] = RECORRIDO[i + 1]; return [a + (c - a) * f, b + (e - b) * f, Math.atan2(e - b, c - a)]; } d -= LARGOS[i]; } };
const AGUA = '#4fa9d6', AGUA1 = '#7cc8ea', AGUA2 = '#e6f8ff';
const canalZigzag = (g, t, borde, ancho = 25) => {
  const via = (c, w, dx = 0, dy = 0) => L(g, c, w, ...RECORRIDO.map(([x, y]) => [x + dx, y + dy])); via(borde, ancho + 5); via('#2c6f94', ancho); via(AGUA, ancho - 2.5, 0.8, 1.2); via(AGUA1, ancho - 11, 0.5, 1);
  for (let k = 0; k < 16; k++) { const u = uno(al(k + 5) + t * 0.11), [x, y, a] = porCanal(u), q = (al(k + 70) - 0.5) * (ancho - 9); en(g, () => { g.translate(x, y); g.rotate(a); g.strokeStyle = `rgba(235,250,255,${0.9 * Math.sin(u * Math.PI)})`; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, q); g.quadraticCurveTo(0, q + 2.5 * Math.sin(t * 3 + k), 7, q); g.stroke(); }); }
  for (let k = 0; k < 74; k++) { const u = uno(al(k) + t * 0.075), [x, y, a] = porCanal(u), q = (al(k + 200) - 0.5) * (ancho - 9); grano(g, x - Math.sin(a) * q, y + Math.cos(a) * q + Math.sin(t * 2.5 + k) * 0.7, 3.5, al(k + 9) * 3 + u * 5, u > 0.55 ? ['#fff8e2', '#f6e8bd'][k % 2] : CREMA[k % 4], 'rgba(120,90,40,.45)'); }
};
const grifo = (g, x, y, t) => { L(g, '#39464b', 9, [x - 12, y], [x, y]); L(g, '#c4ced0', 5, [x - 12, y], [x, y]); for (let i = 0; i < 4; i++) { const u = uno(t * 1.6 + i / 4); circulo(g, x + 4 + u * 9, y + (al(i) - 0.5) * 7, 2.6 * (1 - u * 0.5), `rgba(240,251,255,${1 - u})`); } };
const lavadora = [
  (g, t) => { // Canal de cemento y pala de madera.
    cemento(g); canalZigzag(g, t, '#8a8577'); grifo(g, 16, 27, t); const m = Math.sin(t * 1.3);
    en(g, () => { g.translate(68 + m * 13, 60 + m * 3); g.rotate(-0.62 + m * 0.08); L(g, 'rgba(15,45,65,.35)', 6, [-38, 6], [26, 6]); caja(g, -42, -3, 66, 6, 3, '#5a3516'); caja(g, -40.7, -1.7, 63, 2.6, 1.3, '#cf9455'); caja(g, 20, -14, 10, 28, 3, '#5a3516'); caja(g, 21.5, -12.5, 7, 25, 2, '#d9a262'); caja(g, 22.7, -11, 1.8, 21, 0.9, '#f5cd98'); });
  },
  (g, t) => { // Canal de acero en marco verde, con rastrillo.
    cemento(g); bloque(g, 7, 9, 108, 104, 6, '#46545a', '#ccd7da', '#ffffff', 4); for (const x of [7, 108]) { caja(g, x, 9, 8, 104, 2, VE); caja(g, x + 1.5, 10.5, 5, 101, 1.5, VE1); caja(g, x + 2, 12, 1.6, 96, 0.8, VE2); }
    canalZigzag(g, t, '#5d6c71'); for (const [x, y] of [[49, 44.5], [73, 79.5]]) { caja(g, x - 36, y - 2, 72, 4, 1.5, '#46545a'); caja(g, x - 35, y - 1.2, 70, 1.3, 0.6, '#ffffff'); } grifo(g, 16, 27, t); const m = Math.sin(t * 1.5);
    en(g, () => { g.translate(66 + m * 15, 62); g.rotate(-0.55 + m * 0.06); L(g, 'rgba(15,45,65,.35)', 6, [-40, 6], [24, 6]); caja(g, -46, -3, 68, 6, 3, AZ); caja(g, -44.7, -1.7, 65, 2.6, 1.3, '#5f9fe0'); caja(g, -47, -4, 17, 8, 4, '#14181b'); caja(g, 19, -16, 6, 32, 2, '#39464b'); caja(g, 20.3, -14.7, 2.6, 29, 1.3, '#eef3f3'); for (let i = 0; i < 6; i++) { caja(g, 24, -15 + i * 5.5, 9, 3, 1.5, '#39464b'); caja(g, 24, -14.3 + i * 5.5, 7.8, 1.4, 0.7, '#eef3f3'); } });
  },
  (g, t) => { // Canal redondo de acero: los rastrillos dan la vuelta con su motor.
    baldosa(g); const cx = 61, cy = 59; circulo(g, cx + 4, cy + 6, 53, S); circulo(g, cx, cy, 53, '#46545a'); circulo(g, cx, cy, 51, '#cfdadc'); brilloAro(g, cx, cy, 49, '#ffffff', 2.4); circulo(g, cx, cy, 46, '#2c6f94'); circulo(g, cx + 0.5, cy + 1, 44, AGUA); aro(g, cx, cy, 32, AGUA1, 14);
    for (let k = 0; k < 14; k++) { const a = al(k) * TAU + t * 0.7, r = 20 + al(k + 30) * 22; aro(g, cx, cy, r, 'rgba(235,250,255,.8)', 1.5, a, a + 0.25 + al(k + 60) * 0.25); }
    for (let k = 0; k < 78; k++) { const r = 20 + Math.sqrt(al(k + 200)) * 21, a = al(k) * TAU + t * (0.55 + al(k + 90) * 0.08); grano(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.5, al(k + 9) * 3 + t * 0.7, k % 3 ? CREMA[k % 4] : '#fff8e2', 'rgba(120,90,40,.45)'); }
    en(g, () => { g.translate(cx, cy); g.rotate(t * 0.9); for (let i = 0; i < 2; i++) { g.rotate(Math.PI); caja(g, 4, 3, 40, 7, 3, 'rgba(15,45,65,.35)'); caja(g, 0, -3.5, 44, 7, 3, ROJ); caja(g, 2, -2, 40.5, 3.4, 1.7, ROJ1); caja(g, 4, -1.7, 35, 1.2, 0.6, ROJ2); for (let j = 0; j < 5; j++) { caja(g, 18 + j * 5.2, 3, 3.4, 9, 1.5, '#39464b'); caja(g, 18.9 + j * 5.2, 3, 1.5, 8, 0.7, '#eef3f3'); } } });
    circulo(g, cx, cy, 15, '#46545a'); circulo(g, cx, cy, 13, '#dfe7e8'); circulo(g, cx, cy, 10, AZ); circulo(g, cx, cy, 8.3, '#2f7cc4'); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 0.9; L(g, AZ, 1.4, [cx + Math.cos(a) * 3.5, cy + Math.sin(a) * 3.5], [cx + Math.cos(a) * 7.5, cy + Math.sin(a) * 7.5]); } circulo(g, cx, cy, 2.5, '#f2b632');
    grifo(g, 15, 22, t); L(g, '#46545a', 11, [100, 97], [117, 107]); L(g, '#e2eaeb', 7.5, [100, 97], [117, 107]); L(g, AGUA1, 4, [100, 97], [117, 107]); llave(g, 15, 107, 7.5); pantalla(g, 90, 7, 27, 18, t);
  },
];

/** Un segundo cualquiera en que todas se ven bien quietas. */
const QUIETA = 1.7;
/** `vuelta`: cada cuántos segundos vuelve a empezar cada nivel. Son los que mejor empalman; los busca `herramientas/vueltas.mjs`. */
const hacer = (niveles, vuelta, lado = 2, estados = ['lleno']) => ({ lado, estados, vuelta, dibuja: (g, nivel, estado) => niveles[nivel](g, typeof estado === 'number' ? estado : QUIETA, estado === 'vacio'), vivo: (g, nivel, t) => niveles[nivel](g, t, false) });

// ───────── Canecas azules del biorreactor (niveles 1 y 2) ─────────
const brilloAro = (g, x, y, r, c, w) => { aro(g, x, y, r, c, w, 3.25, 4.6); aro(g, x, y, r, c, w, 4.85, 5.05); };
/** Caneca azul de plástico: orejas, labio grueso y, adentro, la cereza. */
const canecaAzul = (g, x, y, R, giro, t, llena = true) => {
  circulo(g, x + 5, y + 6, R + 1, S);
  for (const s of [0, Math.PI]) en(g, () => { g.translate(x, y); g.rotate(giro + s); caja(g, R - 5, -8, 10, 16, 4, '#0c2f5c'); caja(g, R - 4, -6.5, 7.5, 13, 3, '#1d66b0'); caja(g, R - 0.5, -4, 2.6, 8, 1.3, '#0c2f5c'); });
  circulo(g, x, y, R, '#0c2f5c'); circulo(g, x, y, R - 1.8, '#1d66b0'); circulo(g, x, y, R - 4.2, '#2f86d8'); brilloAro(g, x, y, R - 3.6, '#9fd0f8', 1.9); circulo(g, x, y, R - 6.4, '#0c2f5c'); circulo(g, x, y, R - 7.6, '#17508d');
  if (!llena) return; const q = R - 9.4; circulo(g, x, y, q, '#4a100d');
  en(g, () => { g.beginPath(); g.arc(x, y, q, 0, TAU); g.clip(); cerezas(g, x, y, q, 3.3, t * 0.7); for (let i = 0; i < 5; i++) { const u = uno(t * 0.5 + al(i + 3)), a = al(i + 20) * TAU, d = al(i + 40) * q * 0.8; g.strokeStyle = `rgba(255,240,220,${0.9 * (1 - u)})`; g.lineWidth = 1; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.8 + u * 2.6, 0, TAU); g.stroke(); } });
  aro(g, x, y, q - 1, 'rgba(20,6,10,.45)', 2.6, 2.9, 5.5);
};
/** Válvula de aire transparente, acostada sobre la tapa: deja salir el gas y no deja entrar aire. */
const valvulaAire = (g, x, y, giro, t, k = 1) => en(g, () => {
  g.translate(x, y); g.rotate(giro); g.scale(k, k); caja(g, -3, 1.5, 25, 9, 4, 'rgba(0,0,0,.35)'); circulo(g, 0, 0, 5, '#0d0f11'); circulo(g, 0, 0, 3.6, '#c4302a');
  caja(g, 1, -2.2, 6, 4.4, 1.5, '#8fb9c6'); caja(g, 5.5, -5, 15, 10, 4.5, '#5f8d9c'); caja(g, 6.7, -3.8, 12.6, 7.6, 3.6, '#d8f1f6'); caja(g, 8, -0.4, 10, 3.6, 1.8, '#7fc4dc'); for (let i = 0; i < 4; i++) { const u = uno(t * 0.8 + i / 4); circulo(g, 8.5 + u * 9, 1.6 - u * 3.6, 0.8 + u * 0.7, `rgba(255,255,255,${1 - u * 0.5})`); } caja(g, 8, -2.9, 8, 1.2, 0.6, '#ffffff'); caja(g, 20, -2.6, 4, 5.2, 1.6, '#e9eef0');
});
/** Tapa negra con su aro de acero y el seguro. */
const tapa = (g, x, y, R, giro, t, k = 1) => {
  circulo(g, x + 3, y + 4, R, S); circulo(g, x, y, R, '#3f4d52'); circulo(g, x, y, R - 1.4, '#c9d5d8'); brilloAro(g, x, y, R - 2.2, '#ffffff', 1.3); circulo(g, x, y, R - 3.6, '#0b0d0f'); circulo(g, x, y, R - 4.8, '#2b3338'); aro(g, x, y, R - 9, '#3f4a50', 2.2); aro(g, x, y, R - 9.6, '#1a2024', 1); brilloAro(g, x, y, R - 6.4, '#77858c', 1.5);
  en(g, () => { g.translate(x, y); g.rotate(giro + 2.2); caja(g, R - 4, -5, 6, 10, 2, '#3f4d52'); caja(g, R - 2.8, -3.6, 3.6, 7.2, 1.3, '#e8eef0'); }); valvulaAire(g, x - Math.cos(giro) * 7 * k, y - Math.sin(giro) * 7 * k, giro, t, k);
};
const canecas = [
  (g, t) => { // Una sola, a medio tapar: se ve la cereza y la tapa con su válvula.
    madera(g); canecaAzul(g, 53, 67, 43, 2.5, t);
    en(g, () => { const m = Math.sin(t * 2) * 0.5; tapa(g, 88, 37 + m, 28, 0.75, t, 1.05); });
  },
  (g, t) => { // Tres: dos cerradas fermentando y una abierta. Las mangueras botan el gas en un frasco con agua.
    cemento(g); caja(g, 9, 9, 104, 104, 3, 'rgba(0,0,0,.08)');
    for (let i = 0; i < 6; i++) { caja(g, 10, 11 + i * 17, 103, 11, 2, '#6e4a26'); caja(g, 11, 12 + i * 17, 101, 8.6, 1.5, i % 2 ? '#b98a52' : '#c79a61'); }
    const q = Math.sin(t * 3) * 0.35; canecaAzul(g, 36, 36, 27, 2.4, t, false); canecaAzul(g, 88, 36, 27, 0.8, t, false); tapa(g, 36, 36 + q, 20.5, 0.5, t, 0.8); tapa(g, 88, 36 - q, 20.5, 2.6, t + 0.6, 0.8);
    canecaAzul(g, 46, 86, 31, 0.2, t);
    for (const [a, b] of [['rgba(20,24,18,.3)', 1.8], ['#8fb9c6', 0], ['#e4f6fa', 0]]) { g.strokeStyle = a; g.lineWidth = a === '#e4f6fa' ? 1.4 : 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(52 + b, 45 + b); g.bezierCurveTo(66 + b, 54 + b, 86 + b, 66 + b, 95 + b, 88 + b); g.moveTo(74 + b, 45 + b); g.bezierCurveTo(80 + b, 62 + b, 99 + b, 66 + b, 98 + b, 88 + b); g.stroke(); }
    circulo(g, 100, 95, 14, S); circulo(g, 97, 91, 14, '#4f7c8a'); circulo(g, 97, 91, 12.4, '#e2f5f9'); circulo(g, 97, 91, 10, '#5fb4d2'); circulo(g, 97, 91, 8.6, '#86cfe6'); for (let i = 0; i < 9; i++) { const u = uno(t * 0.9 + al(i + 2)), a = al(i + 60) * TAU, d = al(i + 80) * 6.5; circulo(g, 97 + Math.cos(a) * d, 91 + Math.sin(a) * d, 0.6 + u * 1.9, `rgba(255,255,255,${0.95 * (1 - u)})`); } brilloAro(g, 97, 91, 11.4, '#ffffff', 1.5);
  },
];

const despulpadoraHoney = hacer(honey, [4.3, 4.3, 4.3]);
export const NUEVAS = {
  despulpadora: hacer(clasica, [2.9, 2.9, 4.2]), despulpadoraHoney, tanque: hacer(tanque, [3.1, 2.65, 4.65], 2, ['lleno', 'vacio']), lavadora: hacer(lavadora, [4.8, 4.2, 3.5]), trilladora: hacer(trilladora, [2.4, 2.85, 2.85]),
  zaranda: hacer(zaranda, [2.5, 2.9, 4.4]), secadora: hacer(secadora, [4.45, 3.9, 4.2], 3), tostador: hacer(tostador, [2.85, 2.5, 4.2]), biorreactor: hacer([...canecas, tanques], [3.15, 4.2, 4.5]),
  ensacadora: hacer(ensacadora, [4.8, 2.5, 4.75]), empacadora: hacer(empacadora, [3.75, 3.8, 3.4]), dosificadora: hacer(dosificadora, [3.85, 3.65, 4.15]),
};
export { despulpadoraHoney };
