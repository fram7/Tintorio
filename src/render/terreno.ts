import { CanvasSource, Container, Graphics, Sprite, Texture } from 'pixi.js';
import { Suelo, azar, ruido, type Mapa, type Region } from '../sim/mapa';
import { CASILLA } from './atlas';

const BLOQUE = 32;
/** Menos detalle en celulares, para no llenar la memoria gráfica. */
const PX = matchMedia('(pointer: coarse)').matches ? 28 : 40;

type RGB = [number, number, number];
/** Cada región tiene su luz: verdes cálidos abajo y más fríos arriba. */
const VALLE: RGB[] = [[139, 168, 84], [124, 160, 80], [108, 150, 78], [94, 140, 78], [82, 130, 80], [74, 120, 84], [70, 112, 90]];
interface Paleta { niveles: RGB[]; talud: [oscuro: string, claro: string, lado: string, sombra: string]; agua: [orilla: RGB, hondo: RGB]; playa: RGB; camino: RGB }
const TIERRA: Paleta['talud'] = ['#7a5a38', '#94714a', '#7f603d', '#65492e'];
const PALETAS: Record<Region, Paleta> = {
  valle: { niveles: VALLE, talud: TIERRA, agua: [[118, 138, 112], [70, 112, 118]], playa: [196, 178, 128], camino: [188, 152, 104] },
  // Plan soleado y río Cauca café de sedimento.
  vallecito: { niveles: [[158, 174, 84], [138, 162, 76], [118, 150, 74], [100, 140, 74], [90, 130, 76], [80, 122, 80], [74, 114, 84]], talud: TIERRA, agua: [[168, 140, 92], [134, 104, 64]], playa: [206, 184, 126], camino: [198, 166, 116] },
  // Suelo volcánico rojizo; en lo alto, páramo y ceniza.
  cauca: { niveles: [[78, 116, 66], [92, 132, 66], [112, 156, 78], [128, 164, 84], [126, 142, 92], [134, 130, 106], [122, 116, 112]], talud: ['#7e3a22', '#a9552f', '#8a4227', '#642c1a'], agua: [[96, 140, 128], [44, 92, 100]], playa: [150, 136, 118], camino: [176, 106, 72] },
  // Bosque de niebla, peñas grises y el Magdalena verde de montaña.
  huila: { niveles: [[128, 152, 88], [106, 148, 82], [82, 134, 78], [66, 120, 76], [56, 108, 76], [50, 98, 78], [56, 94, 84]], talud: ['#5a5148', '#7c7264', '#665c50', '#453d36'], agua: [[112, 158, 128], [44, 112, 104]], playa: [178, 172, 150], camino: [174, 144, 106] },
  // Arena y mar Caribe abajo, selva húmeda, páramo dorado y nieve en lo más alto.
  sierra: { niveles: [[162, 172, 100], [96, 150, 78], [66, 132, 76], [52, 116, 78], [70, 118, 88], [158, 152, 104], [232, 238, 240]], talud: ['#5b5a55', '#8b8981', '#6f6d67', '#43423e'], agua: [[92, 190, 190], [18, 112, 152]], playa: [232, 214, 164], camino: [196, 164, 118] },
};

const tono = (hex: string): RGB => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)) as RGB;
function colorSuelo(m: Mapa, x: number, y: number): RGB {
  const s = m.semilla, p = PALETAS[m.region];
  const i = m.indice(Math.min(m.ancho - 1, Math.floor(x)), Math.min(m.alto - 1, Math.floor(y)));
  const orilla = m.orilla(x, y);
  if (m.suelo[i] === Suelo.Camino && orilla < 0.55) return [138, 96, 58]; // Puente.
  if (orilla < 0) {
    // La quebrada baja clara de la montaña; el río Cauca viene cargado de tierra.
    const clara = m.forma ? m.forma.clara(x, y) : m.region === 'vallecito' ? Math.max(0, Math.min(1, (x - 11) / 7)) * +(y > 40) : 0, mezcla = (a: RGB, b: RGB): RGB => [0, 1, 2].map((k) => a[k]! + (b[k]! - a[k]!) * clara) as RGB;
    const a0 = mezcla(p.agua[0], [138, 176, 150]), a1 = mezcla(p.agua[1], [74, 138, 136]), f = Math.min(1, -orilla / 2.4), n = ruido(x * 0.5, y * 0.2, s + 9) * 10;
    return [a0[0] + (a1[0] - a0[0]) * f + n, a0[1] + (a1[1] - a0[1]) * f + n, a0[2] + (a1[2] - a0[2]) * f + n];
  }
  const v = (ruido(x * 0.35, y * 0.35, s + 7) - 0.5) * 22 + (ruido(x * 1.7, y * 1.7, s + 8) - 0.5) * 12;
  if (m.suelo[i] === Suelo.Barranco) { const o = tono(p.talud[3]), c = tono(p.talud[1]), f = ruido(x * 0.9, y * 0.9, s + 13) * 0.7; return [o[0] + (c[0] - o[0]) * f + v, o[1] + (c[1] - o[1]) * f + v, o[2] + (c[2] - o[2]) * f + v]; }
  if (m.region === 'sierra' && y < m.playa && orilla < 7 + v * 0.1) return [p.playa[0] + v, p.playa[1] + v, p.playa[2] + v]; // Playa ancha.
  if (orilla < 0.55) return [p.playa[0] + v, p.playa[1] + v, p.playa[2] + v];
  const c = p.niveles[m.altura[i]!]!;
  const camino = m.camino(x, y) + (ruido(x * 2, y * 2, s + 10) - 0.5) * 0.6;
  if (camino < 1.05) return [p.camino[0] + v, p.camino[1] + v, p.camino[2] + v];
  const zona = m.zona[i]!, a = zona > 100 ? m.adornos[zona - 101]!.tipo : null;
  if ((zona && zona < 101) || a === 'huerta') return [118 + v, 78 + v, 48 + v];
  // El patio de la casa principal viene con su dibujo; los demás tienen las esquinas gastadas.
  if (a) { const q = m.adornos[zona - 101]!, borde = Math.min(x - q.x, q.x + q.w - x), alto = Math.min(y - q.y, q.y + q.h - y), n = 0.35 + ruido(x * 1.6, y * 1.6, s + 21) * 0.5; if (q === m.adornos.find((z) => z.tipo === 'casa') || Math.hypot(Math.max(0, 1.1 - borde), Math.max(0, 1.1 - alto)) > 1.5 - n) return [c[0] + v, c[1] + v, c[2] + v * 0.7]; }
  if (a === 'casa' || a === 'gallinero' || a === 'almacigo' || a === 'trapiche' || a === 'capilla' || a === 'pozo' || a === 'hacienda' || a === 'quinta' || a === 'pueblito') return [176 + v, 142 + v, 98 + v];
  if (m.suelo[i] === Suelo.Cana) return [150 + v, 158 + v, 72 + v];
  return [c[0] + v, c[1] + v, c[2] + v * 0.7];
}

function pintarBase(m: Mapa, x0: number, y0: number): HTMLCanvasElement {
  const k = 8, n = BLOQUE * k;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d')!;
  const img = g.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const [r, v, a] = colorSuelo(m, x0 + (i + 0.5) / k, y0 + (j + 0.5) / k);
    const p = (j * n + i) * 4;
    img.data[p] = r; img.data[p + 1] = v; img.data[p + 2] = a; img.data[p + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** Tierra arada, con cerca de alambre alrededor del campo. */
function surcos(g: CanvasRenderingContext2D, m: Mapa, x: number, y: number) {
  const mia = m.zona[m.indice(x, y)], otra = (i: number, j: number) => m.zona[m.indice(i, j)] !== mia;
  for (const k of [0, 0.5]) {
    g.fillStyle = 'rgba(52,30,16,.42)'; g.fillRect(x, y + k + 0.02, 1, 0.16);
    g.fillStyle = 'rgba(196,146,96,.38)'; g.fillRect(x, y + k + 0.24, 1, 0.09);
  }
  for (let n = 0; n < 4; n++) { g.fillStyle = n % 2 ? 'rgba(40,22,12,.4)' : 'rgba(214,170,120,.4)'; g.beginPath(); g.arc(x + azar(x * 7 + n, y, 51), y + azar(x * 7 + n, y, 52), 0.035, 0, 7); g.fill(); }
  const lados = [[otra(x, y - 1), 0, 0, 1, 0], [otra(x, y + 1), 0, 1, 1, 1], [otra(x - 1, y), 0, 0, 0, 1], [otra(x + 1, y), 1, 0, 1, 1]] as const;
  for (const [borde, x1, y1, x2, y2] of lados) if (borde) {
    g.strokeStyle = 'rgba(40,28,18,.55)'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(x + x1, y + y1); g.lineTo(x + x2, y + y2); g.stroke();
    g.fillStyle = '#4c3420'; g.beginPath(); g.arc(x + x1, y + y1, 0.085, 0, 7); g.fill();
    g.fillStyle = '#b98d5a'; g.beginPath(); g.arc(x + x1, y + y1 - 0.02, 0.055, 0, 7); g.fill();
  }
}

/** Peña partida: grietas, piedras sueltas y el borde que cae. */
function pena(g: CanvasRenderingContext2D, m: Mapa, x: number, y: number) {
  const [oscuro, claro, , sombra] = PALETAS[m.region].talud, es = (i: number, j: number) => m.dentro(i, j) && (m.suelo[m.indice(i, j)] === Suelo.Barranco || m.suelo[m.indice(i, j)] === Suelo.Agua);
  for (let n = 0; n < 3; n++) {
    const px = x + azar(x * 7 + n, y, 61), py = y + 0.15 + azar(x * 7 + n, y, 62) * 0.7, a = 0.13 + azar(x * 7 + n, y, 63) * 0.17;
    g.fillStyle = sombra; g.beginPath(); g.moveTo(px - a, py + a * 0.9); g.lineTo(px - a * 0.5, py - a * 0.6); g.lineTo(px + a * 0.7, py - a * 0.5); g.lineTo(px + a * 1.1, py + a); g.fill();
    g.fillStyle = claro; g.beginPath(); g.moveTo(px - a * 0.8, py + a * 0.5); g.lineTo(px - a * 0.4, py - a * 0.6); g.lineTo(px + a * 0.6, py - a * 0.5); g.lineTo(px + a * 0.3, py + a * 0.3); g.fill();
  }
  g.strokeStyle = oscuro; g.lineWidth = 0.07; g.beginPath(); g.moveTo(x + azar(x, y, 64), y); g.lineTo(x + azar(x, y, 65), y + 0.5); g.lineTo(x + azar(x, y + 1, 64), y + 1); g.stroke();
  // Labio claro arriba y sombra honda del lado que mira al sol.
  if (!es(x, y - 1)) { g.fillStyle = 'rgba(16,14,10,.55)'; g.fillRect(x, y, 1, 0.3); g.fillStyle = claro; g.fillRect(x, y - 0.03, 1, 0.09); }
  if (!es(x - 1, y)) { g.fillStyle = 'rgba(16,14,10,.42)'; g.fillRect(x, y, 0.22, 1); g.fillStyle = claro; g.fillRect(x - 0.03, y, 0.08, 1); }
  if (!es(x + 1, y)) { g.fillStyle = claro; g.fillRect(x + 0.93, y, 0.09, 1); }
  if (!es(x, y + 1)) { g.fillStyle = claro; g.fillRect(x, y + 0.92, 1, 0.1); }
}

function pintarBloque(m: Mapa, x0: number, y0: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = BLOQUE * PX;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = true;
  g.drawImage(pintarBase(m, x0, y0), 0, 0, c.width, c.height);
  g.scale(PX, PX);
  g.translate(-x0, -y0);
  g.lineCap = 'round';
  const nivel = (x: number, y: number) => m.dentro(x, y) ? m.altura[m.indice(x, y)]! : -1;

  for (let y = y0; y < y0 + BLOQUE; y++) for (let x = x0; x < x0 + BLOQUE; x++) {
    const i = m.indice(x, y), suelo = m.suelo[i];
    if (suelo === Suelo.Agua) continue;
    if (suelo === Suelo.Camino && m.orilla(x + 0.5, y + 0.5) < 0.55) {
      // Tablones del puente, atravesados al paso.
      const eo = m.camino(x + 1.5, y + 0.5) < 0.9 || m.camino(x - 0.5, y + 0.5) < 0.9;
      for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#a9763f' : '#94652f'; if (eo) g.fillRect(x + k * 0.25, y, 0.21, 1); else g.fillRect(x, y + k * 0.25, 1, 0.21); }
      continue;
    }
    if (suelo === Suelo.Barranco) { pena(g, m, x, y); continue; }
    const zona = m.zona[i]!;
    if (zona && zona < 101) { surcos(g, m, x, y); continue; }
    if (zona && m.adornos[zona - 101] !== m.adornos.find((z) => z.tipo === 'casa') && !['corral', 'platanera', 'colmenas', 'saman', 'estatuas', 'terrazas', 'tatacoa', 'lavapatas', 'pueblito', 'hipogeo'].includes(m.adornos[zona - 101]!.tipo)) continue;
    if (suelo === Suelo.Cana) {
      for (let n = 0; n < 9; n++) {
        const px = x + 0.17 + (n % 3) * 0.33 + (azar(x * 9 + n, y, 41) - 0.5) * 0.12, py = y + 0.38 + Math.floor(n / 3) * 0.33;
        const dx = (azar(x * 9 + n, y, 42) - 0.5) * 0.3;
        g.strokeStyle = 'rgba(74,88,28,.55)'; g.lineWidth = 0.09;
        g.beginPath(); g.moveTo(px + 0.05, py + 0.04); g.lineTo(px + dx, py - 0.28); g.stroke();
        g.strokeStyle = n % 2 ? '#b9c763' : '#9db350'; g.lineWidth = 0.06;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + dx, py - 0.34); g.stroke();
      }
    } else if (suelo === Suelo.Pasto && m.orilla(x + 0.5, y + 0.5) > 0.8) {
      for (let n = 0; n < 3; n++) {
        if (azar(x * 5 + n, y, 43) > 0.45) continue;
        const px = x + azar(x * 5 + n, y, 44), py = y + azar(x * 5 + n, y, 45);
        g.strokeStyle = n ? 'rgba(48,82,36,.4)' : 'rgba(214,226,140,.45)'; g.lineWidth = 0.045;
        g.beginPath(); g.moveTo(px - 0.07, py - 0.1); g.lineTo(px, py); g.lineTo(px + 0.08, py - 0.12); g.stroke();
      }
      if (azar(x, y, 46) < 0.035) {
        const px = x + 0.3 + azar(x, y, 47) * 0.4, py = y + 0.3 + azar(x, y, 48) * 0.4;
        g.fillStyle = ['#f3e27a', '#f4f1e4', '#d98bb0'][Math.floor(azar(x, y, 49) * 3)]!;
        for (let n = 0; n < 4; n++) { g.beginPath(); g.arc(px + Math.cos(n * 1.6) * 0.07, py + Math.sin(n * 1.6) * 0.07, 0.05, 0, 7); g.fill(); }
      }
    }
  }

  const [oscuro, claro, lado, sombra] = PALETAS[m.region].talud;
  // Taludes de las terrazas.
  for (let y = y0; y < y0 + BLOQUE; y++) for (let x = x0; x < x0 + BLOQUE; x++) {
    const h = nivel(x, y);
    if (m.suelo[m.indice(x, y)] === Suelo.Agua || m.suelo[m.indice(x, y)] === Suelo.Barranco) continue; // El agua baja sin escalones.
    if (nivel(x, y - 1) > h) {
      g.fillStyle = oscuro; g.fillRect(x, y, 1, 0.3);
      g.fillStyle = claro; g.fillRect(x, y, 1, 0.1);
      g.fillStyle = 'rgba(30,40,20,.28)'; g.fillRect(x, y + 0.3, 1, 0.16);
    }
    if (nivel(x + 1, y) > h) {
      g.fillStyle = 'rgba(35,48,24,.2)'; g.fillRect(x + 0.6, y, 0.4, 1);
      g.fillStyle = lado; g.fillRect(x + 0.82, y, 0.18, 1);
    }
    if (nivel(x - 1, y) > h) {
      g.fillStyle = 'rgba(35,48,24,.3)'; g.fillRect(x, y, 0.42, 1);
      g.fillStyle = sombra; g.fillRect(x, y, 0.14, 1);
    }
    g.fillStyle = 'rgba(226,240,160,.5)';
    if (nivel(x - 1, y) < h && x > 0) g.fillRect(x, y, 0.07, 1);
    if (nivel(x, y - 1) < h && y > 0) g.fillRect(x, y, 1, 0.07);
    if (nivel(x, y + 1) < h && y < m.alto - 1) g.fillRect(x, y + 0.93, 1, 0.07);
  }
  return c;
}

/** Lindero de la finca por los cuatro lados: cada región cerca con lo que tiene a la mano. */
function cerca(m: Mapa): Graphics {
  const g = new Graphics(), C = CASILLA;
  const abierto = (x: number, y: number) => { const s = m.suelo[m.indice(x, y)]; return s === Suelo.Camino ? 1 : s === Suelo.Agua ? 2 : 0; };
  // Cada lado se arma por tramos de una casilla: la quebrada pasa libre y el camino lleva su portón.
  const tramo = (i: number, acostado: boolean, fin: boolean) => {
    const largo = acostado ? m.ancho : m.alto, x = acostado ? i : fin ? m.ancho - 1 : 0, y = acostado ? (fin ? m.alto - 1 : 0) : i;
    const px = acostado ? i * C : fin ? m.ancho * C : 0, py = acostado ? (fin ? m.alto * C : 0) : i * C, paso = abierto(x, y);
    // Rectángulo a lo largo del lindero: `a` va por él y `b` lo cruza.
    const r = (a: number, b: number, w: number, h: number, color: number, alpha = 1) => { if (acostado) g.rect(px + a, py + b, w, h); else g.rect(px + b, py + a, h, w); g.fill({ color, alpha }); };
    const poste = (a: number, oscuro: number, claro: number, ancho = 6) => { const X = acostado ? px + a : px, Y = acostado ? py : py + a; g.roundRect(X - ancho / 2, Y - 10, ancho, 19, 2).fill(oscuro).roundRect(X - ancho / 2 + 1, Y - 10, ancho - 2, 16, 1.5).fill(claro); };
    if (paso === 2) { if (m.region === 'sierra' && acostado && i % 3 === 1) g.circle(px, py + 2, 6).fill({ color: 0x0c3a52, alpha: 0.35 }).circle(px, py, 5).fill(i % 2 ? 0xe2433a : 0xf2b632).circle(px - 1.4, py - 1.6, 1.8).fill(0xfff4d6); return; } // En el mar, boyas.
    if (paso === 1) {
      const antes = i > 0 && abierto(acostado ? i - 1 : x, acostado ? y : i - 1) === 1, sigue = i < largo - 1 && abierto(acostado ? i + 1 : x, acostado ? y : i + 1) === 1;
      for (const b of [-5, 2]) r(0, b, C, 3, 0xfff4d6);
      r(0, -1.5, C, 2.5, 0xc8352b);
      if (!antes) poste(0, 0x5a1712, 0xc8352b, 10);
      if (!sigue) poste(C, 0x5a1712, 0xc8352b, 10);
      return;
    }
    r(0, 1, C, 8, 0x1e2a14, 0.3);
    if (m.region === 'sierra') { // Muro de piedra, como las terrazas.
      r(0, -6, C, 13, 0x4a4c46);
      for (let k = 0; k < 3; k++) for (const f of [0, 1]) { const w = C / 3, j = azar(i * 3 + k, f, fin ? 81 : 82), corre = f ? w / 2 : 0; r(k * w + corre + 0.6, -5.4 + f * 6, w - 1.2 - (f && k === 2 ? w / 2 : 0), 5.2, [0x8f9187, 0xa5a698, 0x7c8078, 0xb4b3a2][Math.floor(j * 4)]!); }
      if (azar(i, 5, 83) > 0.7) r(azar(i, 6, 83) * 20, -6, 8, 2.6, 0x6f8f4a);
    } else if (m.region === 'huila') { // Cerca viva: estacones que retoñan y alambre de púas.
      for (const b of [-5, 0, 4]) { r(0, b, C, 1.1, 0x54575a); for (const a of [8, 24]) r(a, b - 1.2, 1.4, 3.4, 0x33373a); }
      if (i % 2 === 0) { poste(0, 0x4d3a22, 0x8d6f45); const X = acostado ? px : px, Y = acostado ? py - 11 : py - 11; for (const [u, v, t] of [[-4, 0, 5], [4, -1, 5], [0, -4, 5.6]] as const) g.circle(X + u, Y + v, t).fill(0x2f6b35); g.circle(X - 1, Y - 4, 3.4).fill(0x62a34d); }
    } else if (m.region === 'cauca') { // Tablas encaladas.
      for (const b of [-5, 1.5]) { r(0, b, C, 4.4, 0x77705f); r(0, b, C, 3, 0xf2ead4); }
      if (i % 2 === 0) poste(0, 0x77705f, 0xfffaf0, 7);
    } else { // Guadua del Valle.
      for (const b of [-5, 1]) { r(0, b, C, 3.2, 0x6e5a24); r(0, b, C, 1.8, 0xc9ad5a); }
      if (i % 2 === 0) poste(0, 0x5c4a1c, 0xdcc27a);
    }
  };
  for (let i = 0; i < m.ancho; i++) { tramo(i, true, false); tramo(i, true, true); }
  for (let i = 0; i < m.alto; i++) { tramo(i, false, false); tramo(i, false, true); }
  return g;
}

export function crearTerreno(m: Mapa): Container {
  const capa = new Container();
  for (let y = 0; y < m.alto; y += BLOQUE) for (let x = 0; x < m.ancho; x += BLOQUE) {
    const fuente = new CanvasSource({ resource: pintarBloque(m, x, y), autoGenerateMipmaps: true });
    const s = new Sprite(new Texture({ source: fuente }));
    s.position.set(x * CASILLA, y * CASILLA);
    s.setSize(BLOQUE * CASILLA);
    s.cullable = true;
    capa.addChild(s);
    // Más allá del lindero sigue la tierra del vecino: el mismo terreno en espejo y apagado, para que los menús no tapen la finca.
    for (const j of [-1, 0, 1]) for (const i of [-1, 0, 1]) if (i || j) {
      const vecino = new Sprite(s.texture);
      vecino.scale.set(i ? -s.scale.x : s.scale.x, j ? -s.scale.y : s.scale.y);
      vecino.position.set((i < 0 ? -x : i ? 2 * m.ancho - x : x) * CASILLA, (j < 0 ? -y : j ? 2 * m.alto - y : y) * CASILLA);
      vecino.tint = 0x86917c; vecino.cullable = true;
      capa.addChild(vecino);
    }
  }
  capa.addChild(cerca(m));
  return capa;
}

/** Color de una casilla para el minimapa. */
export function colorMinimapa(m: Mapa, x: number, y: number): RGB {
  return m.arbol[m.indice(x, y)] ? [62, 104, 58] : colorSuelo(m, x + 0.5, y + 0.5);
}
