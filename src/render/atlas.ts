import { bolsaCafe } from './maquinas/bolsas';
import { BASES, FINAS, VARIEDADES, deVariedad, type TipoEdificio, type Variedad } from '../data/catalogo';
import { CanvasSource, Rectangle, Texture } from 'pixi.js';
import type { Dir } from '../sim/direcciones';
import { azar } from '../sim/mapa';
import { camino } from './camino';
import { DISENOS, caraDe } from './maquinas';
import { ALTO, barra, pie } from './maquinas/brazos';
import type { Diseno } from './maquinas/trazos';

/** Píxeles de textura por casilla. */
export const RES = 64;
/** Píxeles de mundo por casilla. */
export const CASILLA = 32;
export const CUADROS_BANDA = 16;
export type FormaBanda = 'recta' | 'derecha' | 'izquierda';

type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function circulo(g: C, x: number, y: number, r: number, color: string) {
  g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
function caja(g: C, x: number, y: number, w: number, h: number, r: number, color: string) {
  g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}

/** Todos los gráficos se dibujan por código en dos hojas grandes, para agrupar el dibujo sin pasar de 4096 px. */
export class Atlas {
  private lienzo!: HTMLCanvasElement;
  private g!: C;
  private fuente!: CanvasSource;
  private readonly texturas = new Map<string, Texture>();
  private x = 0;
  private y = 0;
  private fila = 0;

  constructor() {
    this.hoja(4096);
    this.bandas('banda', '#4a3423', '#8f6f4a', '#7d7268'); this.bandas('banda-1', '#1d3f39', '#3d8574', '#a89a88'); this.bandas('banda-2', '#7a4e08', '#f2b632', '#ffe9a8'); this.bandas('rapida', '#7c1f18', '#d5422f', '#e0b45c');
    this.tapas(); this.pasos(); this.lote('lote', ['#6d1414', '#d9352b', '#ff9d86'], ['#1c4a26', '#2c6a34', '#38803d', '#4b9848']); this.lote('loteCaturra', ['#8a5208', '#ffb52e', '#fff0b0'], ['#1c4a26', '#2c6a34', '#38803d', '#4b9848']); this.lote('loteSl28', ['#3a0d3f', '#8a35a0', '#dfa8ec'], ['#1c4a26', '#2c6a34', '#38803d', '#4b9848']); this.lote('loteGeisha', ['#7a1450', '#ec5aa8', '#ffd0ea'], ['#274a3a', '#5a7a3a', '#7d9a48', '#a0b45c']); this.roya(); this.bodega(); this.objetos(); this.selectos(); this.variedades(); this.matas(); this.gente(); this.finca(); this.maquinas(); this.arboles(); this.extras();
    this.fuente.update();
    this.hoja(2048); this.evoluciones(); this.brazo(); this.fuente.update();
    this.hoja(1024); this.moviles(); this.fuente.update();
  }

  /** Empieza una hoja nueva: lo que sigue se dibuja ahí. */
  private hoja(alto: number) {
    this.lienzo = document.createElement('canvas'); this.lienzo.width = 2048; this.lienzo.height = alto;
    this.g = this.lienzo.getContext('2d')!; this.x = this.y = this.fila = 0;
    this.fuente = new CanvasSource({ resource: this.lienzo, autoGenerateMipmaps: true, scaleMode: 'linear' });
  }

  obtener(nombre: string): Texture {
    const t = this.texturas.get(nombre);
    if (!t) throw new Error(`Falta la textura ${nombre}`);
    return t;
  }

  /** Copia un gráfico a un lienzo propio, para usarlo en la interfaz. */
  icono(nombre: string, lado = 96): HTMLCanvasElement {
    const { frame: f, source } = this.obtener(nombre);
    const c = document.createElement('canvas');
    c.width = c.height = lado;
    const k = lado / Math.max(f.width, f.height);
    c.getContext('2d')!.drawImage(source.resource as HTMLCanvasElement, f.x, f.y, f.width, f.height, (lado - f.width * k) / 2, (lado - f.height * k) / 2, f.width * k, f.height * k);
    return c;
  }

  private agregar(nombre: string, w: number, h: number, dibujar: (g: C) => void) {
    const margen = 8;
    if (this.x + w + margen > 2048) { this.x = 0; this.y += this.fila + margen; this.fila = 0; }
    if (this.y + h > this.lienzo.height) throw new Error('El atlas está lleno');
    const { g } = this;
    g.save();
    g.translate(this.x, this.y);
    g.beginPath(); g.rect(0, 0, w, h); g.clip();
    dibujar(g);
    g.restore();
    this.texturas.set(nombre, new Texture({ source: this.fuente, frame: new Rectangle(this.x, this.y, w, h) }));
    this.x += w + margen;
    this.fila = Math.max(this.fila, h);
  }

  private bandas(tipo: string, borde: string, cara: string, flecha: string) {
    const formas: [FormaBanda, Dir][] = [['recta', 0], ['derecha', 3], ['izquierda', 1]];
    const p = { x: 0, y: 0 };
    for (const [forma, desde] of formas) for (let k = 0; k < CUADROS_BANDA; k++) {
      this.agregar(`${tipo}-${forma}-${k}`, RES, RES, (g) => {
        g.translate(RES / 2, RES / 2);
        const trazo = (ancho: number, color: string) => {
          g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = 'butt'; g.beginPath();
          for (let i = 0; i <= 16; i++) { camino(0, desde, i / 16, p); g.lineTo(p.x * RES, p.y * RES); }
          g.stroke();
        };
        trazo(58, borde); trazo(54, cara); trazo(44, '#25211f'); trazo(41, '#494340');
        // Flechas que avanzan media casilla por ciclo.
        g.lineWidth = 5; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = flecha;
        for (let n = -1; n < 3; n++) {
          const t = n * 0.5 + (k / CUADROS_BANDA) * 0.5;
          if (t < 0.05 || t > 0.97) continue;
          camino(0, desde, t, p); const x = p.x, y = p.y;
          camino(0, desde, Math.min(1, t + 0.02), p); const x2 = p.x, y2 = p.y;
          camino(0, desde, t - 0.02, p);
          g.save(); g.translate(x * RES, y * RES); g.rotate(Math.atan2(y2 - p.y, x2 - p.x));
          g.beginPath(); g.moveTo(-5, -11); g.lineTo(4, 0); g.lineTo(-5, 11); g.stroke(); g.restore();
        }
      });
    }
  }

  /** Lo que cubre a una banda: bocas subterráneas, divisor y filtro. Miran a la derecha. */
  private tapas() {
    const boca = (nombre: string, x0: number, sentido: number, color: string) => this.agregar(nombre, RES, RES, (g) => {
      // Sombra de la boca y techo de piedra con borde de color.
      const xs = sentido > 0 ? x0 - 12 : x0 + 32;
      g.fillStyle = 'rgba(15,10,8,.62)'; g.fillRect(xs, 6, 12, 52);
      caja(g, x0, 1, 32, 62, 7, '#4a4038'); caja(g, x0 + 1, 2, 30, 57, 6, '#8d8071');
      for (let n = 0; n < 9; n++) caja(g, x0 + 4 + (n % 3) * 8 + (Math.floor(n / 3) % 2) * 2, 7 + Math.floor(n / 3) * 17, 7, 13, 2, n % 2 ? '#a3968a' : '#7c7064');
      caja(g, sentido > 0 ? x0 : x0 + 26, 2, 6, 60, 3, color);
    });
    // El borde lleva el color de la banda de su nivel: café, verde y amarillo.
    for (const [n, color] of [['', '#8f6f4a'], ['-1', '#3d8574'], ['-2', '#f2b632']] as const) { boca(`tapa-entra${n}`, 32, 1, color); boca(`tapa-sale${n}`, 0, -1, color); }
    // Un cruce de bandas entre cuatro bloques atornillados: entra por la izquierda y sale por donde hay flecha.
    const cruce = (g: C, oscuro: string, cara: string, brillo: string, flechas: readonly (readonly [number, string])[]) => {
      caja(g, 2, 3, 61, 61, 6, 'rgba(20,20,15,.4)'); caja(g, 1, 1, 62, 62, 6, oscuro);
      caja(g, 0, 13, 64, 38, 0, '#25211f'); caja(g, 13, 0, 38, 64, 0, '#25211f'); caja(g, 0, 15, 64, 34, 0, '#494340'); caja(g, 15, 0, 34, 64, 0, '#494340');
      for (const [x, y] of [[1, 1], [49, 1], [1, 49], [49, 49]] as const) { caja(g, x, y, 14, 14, 4, oscuro); caja(g, x + 1, y + 1, 12, 11, 3, cara); caja(g, x + 2.5, y + 2, 9, 2, 1, brillo); circulo(g, x + 7, y + 7.5, 2.2, oscuro); }
      for (const [giro, color] of flechas) { g.save(); g.translate(32, 32); g.rotate(giro * Math.PI / 2); g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[8, '#25211f'], [4.6, color]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(22, -7); g.lineTo(28, 0); g.lineTo(22, 7); g.stroke(); } g.restore(); }
    };
    this.agregar('tapa-divisor', RES, RES, (g) => {
      cruce(g, '#174564', '#3d8fc4', '#a9dcf2', [[0, '#ffd23c'], [1, '#ffd23c'], [-1, '#ffd23c']]);
      // Plato que reparte: tres paletas, una por salida.
      circulo(g, 32, 32, 16, '#174564'); circulo(g, 32, 31, 14, '#3d8fc4');
      g.lineCap = 'round'; for (const a of [0, 1, -1]) for (const [w, c] of [[7, '#174564'], [3.6, '#eef4f5']] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(32, 31); g.lineTo(32 + Math.cos(a * Math.PI / 2) * 9, 31 + Math.sin(a * Math.PI / 2) * 9); g.stroke(); }
      circulo(g, 32, 31, 4, '#eef4f5');
    });
    this.agregar('aro-gancho', RES, RES, (g) => { circulo(g, 32, 32.5, 17, '#4a2a5e'); circulo(g, 32, 32, 14, '#fbf1d9'); });
    // La flecha amarilla dice por dónde sale lo escogido.
    for (const [n, sale] of [['', 0], ['-1', 1], ['-3', -1]] as const) this.agregar(`tapa-filtro${n}`, RES, RES, (g) => {
      cruce(g, '#4a2a5e', '#9a62bb', '#e0c2ee', [0, 1, -1].map((a) => [a, a === sale ? '#ffd23c' : '#8d8175'] as const));
      circulo(g, 32, 32, 19, '#4a2a5e'); circulo(g, 32, 31, 17.5, '#9a62bb'); circulo(g, 32, 31, 14, '#fbf1d9');
    });
  }

  /** El puente tiene barandas de guadua; la garrucha, una torre con su rueda. */
  private pasos() {
    this.agregar('tapa-puente', RES, RES, (g) => {
      for (const y of [0, 57]) { caja(g, 0, y, 64, 7, 0, '#5c4a1c'); caja(g, 0, y + 1, 64, 4, 0, '#dcc27a'); for (const x of [4, 36]) { caja(g, x, y - 1, 7, 9, 2, '#5c4a1c'); caja(g, x + 1, y, 5, 6, 2, '#b99a4e'); } }
    });
    // La torre cambia de cara con cada mejora: palo, pintada y dorada, como la banda.
    for (const [sufijo, borde, fondo, clara, oscura, cruz] of [['', '#54371f', '#a9733f', '#b98550', '#9a6637', '#4a2f1a'], ['-1', '#1d3f39', '#3d8574', '#4a9786', '#347565', '#1d3f39'], ['-2', '#7a4e08', '#e0a526', '#f2b632', '#d99a1c', '#7a4e08']] as const) {
      for (const [boca, x0] of [['entra', 32], ['sale', 0]] as const) this.agregar(`tapa-garrucha-${boca}${sufijo}`, RES, RES, (g) => {
        caja(g, x0 ? 14 : 2, 5, 50, 58, 5, 'rgba(15,20,12,.4)');
        caja(g, x0 ? 12 : 0, 2, 52, 58, 5, borde); caja(g, x0 ? 14 : 2, 3, 48, 54, 4, fondo);
        for (let y = 6; y < 54; y += 9) caja(g, x0 ? 15 : 3, y, 46, 7, 1, y % 2 ? clara : oscura);
        g.strokeStyle = cruz; g.lineWidth = 5; g.beginPath(); g.moveTo(x0 ? 17 : 5, 6); g.lineTo(x0 ? 59 : 47, 54); g.moveTo(x0 ? 59 : 47, 6); g.lineTo(x0 ? 17 : 5, 54); g.stroke();
        const c = x0 ? 38 : 26; circulo(g, c, 30, 17, '#25211f'); circulo(g, c, 29, 14.5, '#c8352b'); circulo(g, c, 29, 10, '#7c1f18');
        g.strokeStyle = '#f2b632'; g.lineWidth = 2.6; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(c - Math.cos(a) * 13, 29 - Math.sin(a) * 13); g.lineTo(c + Math.cos(a) * 13, 29 + Math.sin(a) * 13); g.stroke(); }
        circulo(g, c, 29, 4, '#ffe9a8');
      });
      // La torre de paso va centrada, con dos ruedas: por una llega el cable y por la otra sigue.
      this.agregar(`tapa-garrucha-paso${sufijo}`, RES, RES, (g) => {
        caja(g, 5, 6, 58, 57, 6, 'rgba(15,20,12,.4)'); caja(g, 2, 2, 60, 58, 6, borde); caja(g, 4, 3, 56, 54, 5, fondo);
        for (let y = 6; y < 54; y += 9) caja(g, 5, y, 54, 7, 1, y % 2 ? clara : oscura);
        g.strokeStyle = cruz; g.lineWidth = 5; g.beginPath(); g.moveTo(7, 6); g.lineTo(57, 54); g.moveTo(57, 6); g.lineTo(7, 54); g.stroke();
        circulo(g, 32, 31, 22, '#25211f'); circulo(g, 32, 30, 19.5, '#1d5f8a'); circulo(g, 32, 30, 14.5, '#25211f'); circulo(g, 32, 30, 12.5, '#c8352b'); circulo(g, 32, 30, 8, '#7c1f18'); circulo(g, 32, 30, 4, '#ffe9a8');
      });
    }
    this.agregar('canasta', 52, 52, (g) => {
      caja(g, 6, 10, 40, 34, 8, '#3a2412'); caja(g, 8, 11, 36, 29, 7, '#b98548'); caja(g, 11, 14, 30, 23, 6, '#6d4826');
      g.strokeStyle = '#e8dcc0'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(9, 12); g.lineTo(26, 2); g.lineTo(43, 12); g.stroke(); circulo(g, 26, 4, 4, '#25211f');
    });
  }

  /** Tres materiales por brazo: palo amarrado, hierro pintado y robot. */
  private brazo() {
    for (const t of ['brazo', 'largo', 'gancho', 'ganchoLargo'] as const) for (const n of [0, 1, 2]) {
      const ancho = t === 'largo' || t === 'ganchoLargo' ? 152 : 88, s = n ? `-${n}` : '';
      this.agregar(`${t}-base${s}`, RES, RES, (g) => pie(g, t, n)); this.agregar(`${t}-brazo${s}`, ancho, ALTO, (g) => barra(g, t, n, ancho));
    }
  }

  /** Manchas anaranjadas que se ponen encima de un lote enfermo. */
  private roya() {
    this.agregar('roya', RES * 3, RES * 3, (g) => {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) for (let n = 0; n < 15; n++) {
        const a = azar(n, i + j * 3, 7) * TAU, r = 3 + azar(n, i + j * 3, 8) * 20, x = 36 + i * 60 + Math.cos(a) * r, y = 34 + j * 60 + Math.sin(a) * r, t = 3 + azar(n, i + j * 3, 9) * 3;
        circulo(g, x, y, t + 1, '#6b3410'); circulo(g, x, y, t, '#e07a1f'); circulo(g, x - 1, y - 1, t * 0.45, '#ffc46b');
      }
    });
  }

  /** El mismo producto con la insignia de su variedad: color y letra. */
  /** Los selectos son el mismo café con su estrella de escogido. */
  private selectos() {
    for (const t of ['Honey', 'Natural', 'Bio'] as const) for (const [nuevo, de] of [[`sel${t}`, `verde${t}`], [`costalSel${t}`, `costal${t}`]] as const) {
      const f = this.obtener(de).frame;
      this.agregar(nuevo, 40, 40, (g) => {
        g.drawImage(this.lienzo, f.x, f.y, 40, 40, 0, 0, 40, 40);
        for (const [r, c] of [[10, '#33241a'], [7.4, '#ffd75e']] as const) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.5 : r; g.lineTo(10.5 + Math.cos(a) * q, 11 + Math.sin(a) * q); } g.fill(); }
      });
    }
  }

  private variedades() {
    const insignia = (g: C, v: Variedad, x: number, y: number, r: number) => {
      circulo(g, x, y, r + 1.8, '#33241a'); circulo(g, x, y, r, { castillo: '#d9352b', caturra: '#ffb52e', sl28: '#8a35a0', geisha: '#ec5aa8' }[v]);
      g.fillStyle = v === 'caturra' ? '#33241a' : '#fff'; g.font = `800 ${r * 1.6}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(VARIEDADES[v].nombre[0]!, x, y + 0.6);
    };
    for (const v of FINAS) for (const t of BASES) {
      const nombre = deVariedad(t, v);
      if (nombre === t) continue;
      const f = this.obtener(t).frame;
      this.agregar(nombre, 40, 40, (g) => { g.drawImage(this.lienzo, f.x, f.y, 40, 40, 0, 0, 40, 40); insignia(g, v, 30, 30, 7.4); });
    }
    for (const v of ['castillo', ...FINAS] as const) this.agregar(`todo_${v}`, 40, 40, (g) => insignia(g, v, 20, 20, 15));
  }

  private lote(nombre: string, [borde, grano, brillo]: [string, string, string], [fondo, ...hojas]: [string, string, string, string]) {
    for (let nivel = 0; nivel < 4; nivel++) this.agregar(`${nombre}-${nivel}`, RES * 3, RES * 3, (g) => {
      const L = RES * 3;
      caja(g, 3, 3, L - 6, L - 6, 14, '#5b3a22'); caja(g, 6, 6, L - 12, L - 12, 12, '#7d5230');
      for (let i = 0; i < 6; i++) caja(g, 12, 14 + i * 30, L - 24, 12, 6, i % 2 ? '#8b5e38' : '#6f4728');
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const cx = 36 + i * 60 + (azar(i, j, 1) - 0.5) * 6, cy = 34 + j * 60 + (azar(i, j, 2) - 0.5) * 6;
        circulo(g, cx + 4, cy + 7, 26, 'rgba(35,20,10,.42)');
        circulo(g, cx, cy, 25, fondo);
        for (let n = 0; n < 11; n++) {
          const a = n * 2.4, r = 4 + n * 1.65;
          g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r - 1); g.rotate(a);
          g.fillStyle = hojas[n % 3]!;
          g.beginPath(); g.ellipse(0, 0, 10, 5.5, 0, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(190,230,150,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.stroke();
          g.restore();
        }
        for (let n = 0; n < nivel * 4; n++) {
          const a = azar(n, i + j * 3, 3) * TAU, r = 5 + azar(n, i + j * 3, 4) * 17;
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          circulo(g, x, y + 1, 4.2, borde); circulo(g, x, y, 3.8, grano); circulo(g, x - 1.2, y - 1.3, 1.2, brillo);
        }
      }
    });
  }

  private bodega() {
    // Casa de trabajadores: corredor, chambrana azul y ropa al sol.
    for (const n of [0, 1, 2]) this.agregar(n ? `casa-${n}` : 'casa', RES * 2, RES * 2, (g) => {
      caja(g, 8, 14, 116, 112, 6, 'rgba(20,30,20,.35)');
      caja(g, 8, 72, 112, 50, 3, '#fffaf0'); caja(g, 8, 99, 112, 23, 2, '#c8352b'); caja(g, 8, 97, 112, 4, 0, '#f2b632');
      caja(g, 50, 77, 28, 45, 2, '#174e73'); caja(g, 53, 80, 10.5, 40, 1, '#2f8a57'); caja(g, 64.5, 80, 10.5, 40, 1, '#2f8a57'); for (const x of [55, 66.5]) { caja(g, x, 83, 6.5, 14, 1, '#f2b632'); caja(g, x, 101, 6.5, 15, 1, '#f2b632'); }
      for (const x of [14, 86]) { caja(g, x, 79, 28, 18, 2, '#174e73'); caja(g, x + 2, 81, 11, 14, 1, '#2f8a57'); caja(g, x + 15, 81, 11, 14, 1, '#2f8a57'); caja(g, x + 4, 83, 7, 10, 1, '#ffe08a'); caja(g, x + 17, 83, 7, 10, 1, '#ffe08a'); caja(g, x - 1, 97, 30, 6, 2, '#6f4a28'); for (let k = 0; k < 4; k++) { circulo(g, x + 3 + k * 7.4, 96, 4, '#38803d'); circulo(g, x + 3 + k * 7.4, 94.5, 2.4, ['#ec5aa8', '#ffd75e', '#e2433a', '#fffdf4'][k]!); } }
      caja(g, 2, 6, 124, 70, 5, '#5f6b70');
      // Techo de zinc, distinto a la teja de la casa grande; al agrandarla se pone de teja.
      if (!n) for (let i = 0; i < 15; i++) { caja(g, 4 + i * 8, 8, 7, 31, 2, i % 2 ? '#aeb9bb' : '#9ba8ab'); caja(g, 4 + i * 8, 41, 7, 33, 2, i % 2 ? '#c6d0d1' : '#b4c0c2'); }
      if (!n) caja(g, 2, 37, 124, 6, 3, '#e3eaea'); else {
        caja(g, 2, 6, 124, 70, 5, '#7c2f1c');
        for (let f = 0; f < 6; f++) for (let k = 0; k < 12; k++) { const t = f < 3 ? ['#b9522f', '#c45f38', '#ad4929'] : ['#d3703f', '#de7f4b', '#c96437']; caja(g, 4 + k * 10, 8 + f * 11, 9.4, 11, 4, t[Math.floor(azar(k, f, 96) * 3)]!); }
        caja(g, 2, 38, 124, 6, 3, '#f0a06b');
        for (let k = 0; k < 6; k++) { const x = 13 + k * 20; if (x > 48 && x < 78) continue; circulo(g, x, 121, 6, '#38803d'); circulo(g, x - 2, 119, 3, ['#ec5aa8', '#f2b632', '#e2433a'][k % 3]!); }
      }
      if (n === 2) { // Segundo piso, con su balcón.
        caja(g, 62, 14, 56, 54, 4, 'rgba(20,20,15,.35)'); caja(g, 60, 44, 54, 23, 2, '#fbf1d9'); for (const x of [65, 90]) { caja(g, x, 47, 19, 12, 2, '#1f5a3a'); caja(g, x + 3, 49, 13, 9, 1, '#ffe08a'); }
        caja(g, 58, 60, 58, 8, 1, '#2f8a57'); for (let x = 61; x < 114; x += 7) caja(g, x, 61, 3, 6, 0, '#fbf1d9');
        caja(g, 56, 9, 62, 36, 4, '#7c2f1c'); for (let f = 0; f < 3; f++) for (let k = 0; k < 6; k++) caja(g, 58 + k * 9.8, 11 + f * 11, 9, 11, 4, ['#d3703f', '#de7f4b', '#c96437'][(k + f) % 3]!);
      }
      caja(g, 24, 20, 12, 14, 2, '#a5764f');
    });
    const teja = (g: C, x: number, y: number, columnas: number, filas: number) => {
      const w = columnas * 10 + 4, h = filas * 10 + 6, lomo = Math.floor(filas * 0.45);
      caja(g, x, y, w, h, 5, '#7c2f1c');
      for (let f = 0; f < filas; f++) for (let i = 0; i < columnas; i++) caja(g, x + 2 + i * 10, y + 2 + f * 10, 9, 10, 4, (f < lomo ? ['#b9522f', '#c45f38', '#ad4929'] : ['#d3703f', '#de7f4b', '#c96437'])[Math.floor(azar(i, f, 5) * 3)]!);
      caja(g, x, y + lomo * 10, w, 6, 3, '#f0a06b');
    };
    const costales = (g: C, sitios: readonly (readonly [number, number])[]) => { for (const [x, y] of sitios) { caja(g, x, y, 18, 13, 5, '#8a6a3b'); caja(g, x + 1, y + 1, 16, 10, 4, '#dcbf85'); g.fillStyle = '#c8352b'; g.fillRect(x + 1, y + 5, 16, 2); } };
    // Tres tamaños sobre el mismo terreno: rancho de tabla, bodega de teja y bodegón de dos naves.
    this.agregar('bodega', RES * 2, RES * 2, (g) => {
      caja(g, 6, 8, 116, 114, 14, '#a88456'); caja(g, 10, 12, 108, 106, 12, '#bb9765');
      caja(g, 26, 32, 84, 82, 5, 'rgba(20,30,20,.35)'); caja(g, 23, 74, 82, 36, 2, '#5b3a22'); for (let k = 0; k < 8; k++) caja(g, 24.5 + k * 10, 75, 9, 33, 1, ['#a9733f', '#b98148', '#9c6836'][k % 3]!);
      caja(g, 52, 82, 24, 28, 1, '#33241a'); caja(g, 54, 84, 20, 26, 1, '#6f4a28');
      caja(g, 18, 22, 92, 60, 4, '#5f6b70'); for (let k = 0; k < 11; k++) { caja(g, 20 + k * 8.1, 24, 7, 25, 2, k % 4 === 2 ? '#b98a62' : '#9ba8ab'); caja(g, 20 + k * 8.1, 51, 7, 29, 2, k % 5 === 3 ? '#c08a5c' : '#c0cbcd'); } caja(g, 18, 47, 92, 5, 2, '#e3eaea');
      costales(g, [[84, 100]]);
    });
    this.agregar('bodega-1', RES * 2, RES * 2, (g) => {
      caja(g, 8, 14, 116, 112, 6, 'rgba(20,30,20,.35)');
      caja(g, 8, 74, 112, 46, 3, '#fffaf0'); caja(g, 8, 107, 112, 13, 3, '#c8352b');
      caja(g, 50, 82, 28, 38, 2, '#174e73'); caja(g, 53, 85, 10, 32, 1, '#2f7fae'); caja(g, 65, 85, 10, 32, 1, '#2f7fae');
      for (const x of [18, 90]) { caja(g, x, 84, 20, 17, 2, '#174e73'); caja(g, x + 3, 87, 6, 11, 1, '#f2b632'); caja(g, x + 11, 87, 6, 11, 1, '#f2b632'); }
      teja(g, 2, 4, 12, 7); g.fillStyle = 'rgba(60,20,10,.3)'; g.fillRect(8, 80, 112, 4);
      // Costales sobre estibas: el café no toca el piso ni la pared.
      caja(g, 82, 114, 40, 5, 1, '#5b3a22'); costales(g, [[83, 101], [102, 101], [92, 89]]);
    });
    this.agregar('bodega-2', RES * 2, RES * 2, (g) => {
      caja(g, 4, 8, 124, 120, 4, 'rgba(20,30,20,.4)');
      caja(g, 1, 84, 126, 42, 2, '#fffaf0'); caja(g, 1, 112, 126, 14, 2, '#1d5f8a'); caja(g, 1, 110, 126, 3, 0, '#f2b632');
      for (const x of [10, 74]) { caja(g, x, 90, 44, 36, 2, '#3a2412'); for (let k = 0; k < 6; k++) caja(g, x + 2, 92 + k * 5.6, 40, 4.4, 1, k % 2 ? '#c98f4d' : '#b67d3f'); }
      teja(g, 0, 0, 12, 4); teja(g, 0, 43, 12, 4); caja(g, 0, 43, 128, 4, 1, '#4b2a1c');
      for (const x of [16, 98]) { caja(g, x, 8, 15, 15, 3, '#4b4540'); circulo(g, x + 7.5, 15.5, 5.6, '#ffd75e'); circulo(g, x + 7.5, 15.5, 2, '#4b4540'); }
      costales(g, [[2, 113], [54, 113], [55, 101], [108, 113], [109, 101]]);
    });
    // Letrero que dice qué se guarda.
    // Un canasto rebosado: el brazo que solo lleva lo que sobra.
    this.agregar('marca-sobra', 34, 34, (g) => {
      circulo(g, 17, 17, 16, '#33241a'); circulo(g, 17, 17, 13.5, '#f2b632');
      g.fillStyle = '#33241a'; g.beginPath(); g.moveTo(8, 17); g.lineTo(26, 17); g.lineTo(23, 26); g.lineTo(11, 26); g.fill();
      for (const [x, y] of [[12, 14], [17, 13], [22, 14], [17, 8]] as const) circulo(g, x, y, 2.8, '#33241a');
    });
    for (const vacio of [false, true]) this.agregar(vacio ? 'letrero-vacio' : 'letrero', 60, 60, (g) => {
      caja(g, 4, 7, 54, 51, 9, 'rgba(20,20,15,.45)'); caja(g, 2, 3, 56, 53, 9, '#33241a'); caja(g, 5, 6, 50, 47, 7, vacio ? '#d9cba8' : '#fff7de');
      if (!vacio) return;
      g.strokeStyle = '#8a7658'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.arc(30, 29, 14, 0, TAU); g.stroke(); g.setLineDash([]);
    });
  }

  private objetos() {
    this.agregar('cereza', 40, 40, (g) => {
      circulo(g, 21, 24, 14, 'rgba(0,0,0,.32)');
      for (const [x, y, c] of [[13, 23, '#b82a22'], [27, 23, '#cf3127'], [20, 13, '#e2433a']] as const) {
        circulo(g, x, y, 9.5, '#5c1010'); circulo(g, x, y, 8, c); circulo(g, x - 2.6, y - 3, 2.4, '#ffb3a0');
      }
      g.fillStyle = '#4b9848'; g.beginPath(); g.ellipse(27, 7, 7, 3.4, -0.5, 0, TAU); g.fill();
    });
    const granos = (nombre: string, borde: string, cara: string, raya: string, extra?: (g: C) => void) => this.agregar(nombre, 40, 40, (g) => {
      circulo(g, 21, 24, 14, 'rgba(0,0,0,.32)');
      for (const [x, y, a] of [[13, 24, -0.5], [28, 24, 0.6], [20, 13, 0.1]] as const) {
        g.save(); g.translate(x, y); g.rotate(a);
        g.fillStyle = borde; g.beginPath(); g.ellipse(0, 0, 11, 8, 0, 0, TAU); g.fill();
        g.fillStyle = cara; g.beginPath(); g.ellipse(0, -0.6, 9.4, 6.4, 0, 0, TAU); g.fill();
        g.strokeStyle = raya; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, 2.5, 8, -0.5); g.stroke();
        g.restore();
      }
      extra?.(g);
    });
    granos('baba', '#a88a5a', '#f1dfae', '#b79a63', (g) => { for (const [x, y] of [[9, 19], [24, 19], [17, 8]] as const) circulo(g, x, y, 2.4, '#fffdf0'); });
    granos('fermentada', '#7a4d1c', '#dfa043', '#8d5a20', (g) => { for (const [x, y, r] of [[8, 13, 3], [31, 12, 3.4], [21, 31, 2.6]] as const) { circulo(g, x, y, r, '#fff0c4'); circulo(g, x + 0.5, y + 0.5, r - 1.3, '#dfa043'); } });
    granos('humedo', '#7b8f8c', '#dfe6d2', '#93a493', (g) => { for (const [x, y] of [[8, 18], [30, 15], [21, 29]] as const) circulo(g, x, y, 3, '#58b4dd'); });
    granos('seco', '#9a6f1d', '#f7d774', '#b0842c');
    granos('verde', '#4d6a4a', '#a9c08d', '#5f7d57');
    granos('secoHoney', '#7a3d12', '#e58a35', '#8f4a18'); granos('secoNatural', '#33100f', '#7d2a2a', '#c0675a');
    granos('verdeHoney', '#7a5a1c', '#d3bd5c', '#8d7228'); granos('verdeNatural', '#5a2630', '#c08a78', '#73404a');
    this.agregar('cisco', 40, 40, (g) => {
      circulo(g, 21, 24, 14, 'rgba(0,0,0,.32)');
      for (let n = 0; n < 15; n++) {
        const a = n * 2.4, r = Math.sqrt(n) * 3.8;
        g.save(); g.translate(20 + Math.cos(a) * r, 20 + Math.sin(a) * r); g.rotate(a * 2.1);
        g.fillStyle = ['#d9c08a', '#f3e4b8', '#c0a264'][n % 3]!; g.beginPath(); g.ellipse(0, 0, 6, 2.8, 0, 0, TAU); g.fill();
        g.strokeStyle = '#8f7440'; g.lineWidth = 0.9; g.stroke(); g.restore();
      }
    });
    const costal = (nombre: string, franjas: [string, string, string]) => this.agregar(nombre, 40, 40, (g) => {
      caja(g, 6, 9, 31, 29, 9, 'rgba(0,0,0,.32)'); caja(g, 4, 5, 32, 31, 9, '#8a6a3b'); caja(g, 6, 6, 28, 28, 8, '#dcbf85');
      g.fillStyle = franjas[0]; g.fillRect(6, 14, 28, 6); g.fillStyle = franjas[1]; g.fillRect(6, 20, 28, 4); g.fillStyle = franjas[2]; g.fillRect(6, 24, 28, 4);
      caja(g, 13, 2, 14, 6, 3, '#8a6a3b');
    });
    costal('costalCereza', ['#d9352b', '#d9352b', '#7c1919']); costal('costalHumedo', ['#69c0e4', '#69c0e4', '#174e73']);
    costal('costalSeco', ['#f7d774', '#f7d774', '#b0842c']); costal('costalVerde', ['#f2b632', '#1d5f8a', '#c8352b']);
    granos('secoBio', '#2a1238', '#6d3a8c', '#c79ae0'); granos('verdeBio', '#4a3a66', '#a99ac4', '#64538a');
    this.agregar('cerezaBio', 40, 40, (g) => {
      circulo(g, 21, 24, 14, 'rgba(0,0,0,.32)');
      for (const [x, y, c] of [[13, 23, '#7a2a5c'], [27, 23, '#8f3370'], [20, 13, '#a3408a']] as const) { circulo(g, x, y, 9.5, '#33102a'); circulo(g, x, y, 8, c); circulo(g, x - 2.6, y - 3, 2.4, '#f3b8e2'); }
      for (const [x, y] of [[33, 9], [7, 11], [20, 32]] as const) { circulo(g, x, y, 3, '#d8f0f5'); circulo(g, x, y, 1.6, '#8f3370'); }
    });
    // Cofermentado: naranja encendido, para que no se confunda con el morado del anaeróbico.
    granos('secoCofer', '#5a2408', '#d8581f', '#ffb27a'); granos('verdeCofer', '#6a4a1c', '#e0a860', '#9a6426');
    const cerezas = (nombre: string, a: string, b: string, borde: string, extra: (g: C) => void) => this.agregar(nombre, 40, 40, (g) => {
      circulo(g, 21, 24, 14, 'rgba(0,0,0,.32)');
      for (const [x, y, c] of [[13, 23, a], [27, 23, b], [20, 13, a]] as const) { circulo(g, x, y, 9.5, borde); circulo(g, x, y, 8, c); circulo(g, x - 2.6, y - 3, 2.4, '#ffd9c4'); }
      extra(g);
    });
    cerezas('cerezaCofer', '#e06a1c', '#c94f16', '#5a2408', (g) => { for (const [x, y] of [[33, 9], [7, 11], [20, 32]] as const) { circulo(g, x, y, 3.2, '#fff0c4'); circulo(g, x, y, 1.8, '#f2a02c'); } });
    const fruta = (nombre: string, borde: string, piel: string, brillo: string, dentro: (g: C) => void) => this.agregar(nombre, 40, 40, (g) => {
      circulo(g, 21, 24, 14, 'rgba(0,0,0,.32)'); circulo(g, 15, 16, 11.5, borde); circulo(g, 15, 16, 10, piel); circulo(g, 11.5, 12, 3, brillo);
      g.fillStyle = '#4f9a3c'; g.beginPath(); g.ellipse(20, 6, 5.5, 2.6, -0.5, 0, TAU); g.fill();
      circulo(g, 26, 26, 11, borde); dentro(g);
    });
    fruta('naranja', '#a8540c', '#f58a1c', '#ffd08a', (g) => { circulo(g, 26, 26, 9.6, '#fff0c4'); circulo(g, 26, 26, 8.2, '#ff9d2e'); g.strokeStyle = '#fff0c4'; g.lineWidth = 1.4; for (let n = 0; n < 4; n++) { const a = n * TAU / 8; g.beginPath(); g.moveTo(26 - Math.cos(a) * 8, 26 - Math.sin(a) * 8); g.lineTo(26 + Math.cos(a) * 8, 26 + Math.sin(a) * 8); g.stroke(); } });
    fruta('maracuya', '#8a6a08', '#f4d02c', '#fff6b8', (g) => { circulo(g, 26, 26, 9.6, '#fff7de'); circulo(g, 26, 26, 7.6, '#e8a818'); for (let n = 0; n < 9; n++) circulo(g, 26 + Math.cos(n * 2.4) * Math.sqrt(n) * 2.1, 26 + Math.sin(n * 2.4) * Math.sqrt(n) * 2.1, 1.5, '#2b1d14'); });
    fruta('lulo', '#8f3f08', '#ec6f1e', '#ffc08a', (g) => { circulo(g, 26, 26, 9.6, '#f6e6b0'); for (let n = 0; n < 4; n++) circulo(g, 26 + Math.cos(n * TAU / 4 + 0.8) * 4.2, 26 + Math.sin(n * TAU / 4 + 0.8) * 4.2, 3.7, '#7fb43c'); });
    granos('excelso', '#3f5f4e', '#93b8a0', '#4f7a63'); granos('supremo', '#1f5a4a', '#7fd0a8', '#2f8a6a', (g) => { for (const [x, y] of [[9, 9], [31, 28]] as const) circulo(g, x, y, 2.6, '#fffbe0'); });
    granos('pasilla', '#4b4436', '#a59a78', '#5d543f', (g) => { for (const [x, y] of [[12, 14], [26, 22], [18, 30]] as const) circulo(g, x, y, 2.4, '#2b2118'); });
    granos('tostado', '#1d0f08', '#6b3a1c', '#b87542');
    // Tostados de proceso: el mismo grano oscuro con un sello del color de su café.
    for (const [n, c] of [['Honey', '#f0a03c'], ['Natural', '#c23a3a'], ['Bio', '#9a56c4'], ['Cofer', '#ff8a1e']] as const) granos(`tost${n}`, '#1d0f08', '#6b3a1c', c, (g) => { circulo(g, 31, 10, 7.4, '#fff7de'); circulo(g, 31, 10, 5.6, c); }); granos('corriente', '#2a2019', '#54453a', '#83705f');
    costal('costalExcelso', ['#93b8a0', '#fff7de', '#3f5f4e']); costal('costalSupremo', ['#1f8a5f', '#ffe08a', '#1f8a5f']); costal('costalPasilla', ['#8d8167', '#6d634c', '#8d8167']);
    // En kilo va una bolsa grande; de 250 g, tres pequeñas. La etiqueta lleva el color del proceso.
    for (const [n, c] of [['Tostado', '#ffd95a'], ['Honey', '#f0a03c'], ['Natural', '#e2564e'], ['Bio', '#b57ada'], ['Cofer', '#ff8a1e'], ['Corriente', '#d9cbb0']] as const) {
      const papel = n === 'Corriente' ? { cuerpo: '#8c7a66', pliegue: '#4c4136' } : { cuerpo: '#cf9a5c', pliegue: '#7d5228' }, negra = { cuerpo: '#38312d', pliegue: '#120f0d' };
      this.agregar(`caja${n}`, 40, 40, (g) => bolsaCafe(g, 7, 2, 24, 35, { ...papel, etiqueta: c, tinta: '#3a1d0e' }));
      if (n !== 'Corriente') this.agregar(`bolsa${n}`, 40, 40, (g) => { for (const [x, y] of [[3, 4], [20, 4], [11.5, 13]] as const) bolsaCafe(g, x, y, 16, 24, { ...negra, etiqueta: c, tinta: '#3a1d0e' }); });
    }
    costal('bultoAbono', ['#4a2f1c', '#7fc35a', '#4a2f1c']); costal('bultoPremium', ['#4a2f1c', '#ffd95a', '#7fc35a']);
    costal('costalCofer', ['#f58a1c', '#ffe08a', '#d8361f']);
    costal('costalBio', ['#6d3a8c', '#e4cdf2', '#6d3a8c']);
    costal('costalHoney', ['#e58a35', '#ffe08a', '#e58a35']); costal('costalNatural', ['#5a1a24', '#ff9d86', '#5a1a24']);
    this.agregar('moneda', 40, 40, (g) => {
      circulo(g, 20, 21, 18, '#8f5b12'); circulo(g, 20, 19, 17, '#f2b632'); circulo(g, 20, 19, 12.5, '#ffe08a');
      g.fillStyle = '#a86f14'; g.save(); g.translate(20, 19); g.rotate(-0.6); g.beginPath(); g.ellipse(0, 0, 9, 6, 0, 0, TAU); g.fill();
      g.strokeStyle = '#ffe08a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, 3, 8, -0.5); g.stroke(); g.restore();
    });
    this.agregar('pulpa', 40, 40, (g) => {
      circulo(g, 21, 24, 14, 'rgba(0,0,0,.32)');
      for (let n = 0; n < 9; n++) {
        const a = n * 2.4, r = 2.6 + n * 1.1;
        g.save(); g.translate(20 + Math.cos(a) * r, 20 + Math.sin(a) * r); g.rotate(a * 1.7);
        g.fillStyle = n % 2 ? '#7c1f2b' : '#a5333a'; g.beginPath(); g.ellipse(0, 0, 8, 4.6, 0, 0, TAU); g.fill();
        g.strokeStyle = '#e08a80'; g.lineWidth = 1.3; g.beginPath(); g.arc(0, 2, 6, 3.6, 5.6); g.stroke(); g.restore();
      }
    });
    this.agregar('abono', 40, 40, (g) => {
      circulo(g, 21, 24, 15, 'rgba(0,0,0,.32)');
      for (let n = 0; n < 16; n++) { const a = n * 2.4, r = Math.sqrt(n) * 3.3; circulo(g, 20 + Math.cos(a) * r, 21 + Math.sin(a) * r, 5, ['#2f1d12', '#4a2f1c', '#5f3f26'][n % 3]!); }
      g.strokeStyle = '#7fc35a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 20); g.lineTo(20, 9); g.stroke();
      g.fillStyle = '#7fc35a'; g.beginPath(); g.ellipse(25, 9, 5.5, 3, -0.4, 0, TAU); g.ellipse(15, 11, 5, 2.8, 0.5, 0, TAU); g.fill();
    });
    // Fertilizante: un bulto blanco y azul con sus pepitas, para que no se confunda con el abono de la finca.
    this.agregar('fertilizante', 40, 40, (g) => {
      caja(g, 8, 7, 27, 32, 5, 'rgba(0,0,0,.32)'); caja(g, 6, 3, 28, 34, 5, '#1f4a7a'); caja(g, 8, 5, 24, 30, 4, '#f4f1e6'); caja(g, 8, 13, 24, 12, 0, '#3f8fd0');
      g.strokeStyle = '#1f4a7a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, 9); g.lineTo(31, 9); g.stroke();
      g.fillStyle = '#e9ffd8'; g.beginPath(); g.ellipse(23.5, 17.5, 4.6, 2.6, -0.5, 0, TAU); g.ellipse(16.5, 19, 4.6, 2.6, 0.5, 0, TAU); g.fill();
      for (const [x, y] of [[13, 30], [18, 31.5], [23, 29.8], [28, 31.5]] as const) circulo(g, x, y, 1.7, '#3f8fd0');
    });
    this.agregar('abonoPremium', 40, 40, (g) => {
      circulo(g, 21, 24, 15, 'rgba(0,0,0,.32)');
      for (let n = 0; n < 16; n++) { const a = n * 2.4, r = Math.sqrt(n) * 3.3; circulo(g, 20 + Math.cos(a) * r, 21 + Math.sin(a) * r, 5, ['#4a2f1c', '#d9b65a', '#6b4526'][n % 3]!); }
      g.strokeStyle = '#7fc35a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(20, 20); g.lineTo(20, 9); g.stroke();
      g.fillStyle = '#7fc35a'; g.beginPath(); g.ellipse(25, 9, 5.5, 3, -0.4, 0, TAU); g.ellipse(15, 11, 5, 2.8, 0.5, 0, TAU); g.fill();
      for (const [x, y] of [[8, 9], [33, 27]] as const) { g.fillStyle = '#fff0a0'; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 2, y - 2); g.lineTo(x + 6, y); g.lineTo(x + 2, y + 2); g.lineTo(x, y + 6); g.lineTo(x - 2, y + 2); g.lineTo(x - 6, y); g.lineTo(x - 2, y - 2); g.fill(); }
    });
  }

  /** Las máquinas que cambian enteras con cada nivel, con lo que les gira, les brilla o llevan adentro. */
  private evoluciones() {
    for (const [tipo, d] of Object.entries(DISENOS) as [TipoEdificio, Diseno][]) for (const n of [0, 1, 2]) {
      const L = RES * d.lado, s = n ? `-${n}` : '';
      for (const estado of d.estados) this.agregar(caraDe(tipo, n, estado), L, L, (g) => d.dibuja(g, n, estado));
      const gira = d.gira?.(n);
      if (gira) this.agregar(`gira-${tipo}${s}`, gira.lado, gira.lado, gira.dibuja);
      if (d.brilla) this.agregar(`brilla-${tipo}${s}`, L, L, (g) => d.brilla!(g, n));
      if (d.lleno) this.agregar(`dentro-${tipo}${s}`, L, L, (g) => d.lleno!(g, n));
    }
  }

  /** Las piezas que van y vienen, cada una recortada en su cuadro. */
  private moviles() {
    for (const [tipo, d] of Object.entries(DISENOS) as [TipoEdificio, Diseno][]) for (const n of [0, 1, 2]) d.mueve?.(n).forEach((m, k) => {
      if (!m.muestra) this.agregar(`mueve-${tipo}-${n}-${k}`, m.ancho, m.alto, (g) => { g.translate(-m.x, -m.y); m.dibuja(g); });
    });
  }

  private maquinas() {

    this.agregar('muelle', RES * 3, RES * 3, (g) => {
      const W = RES * 3;
      caja(g, 8, 12, W - 10, W - 14, 10, 'rgba(20,30,20,.3)'); caja(g, 4, 4, W - 10, W - 12, 9, '#6b655c'); caja(g, 7, 6, W - 16, W - 20, 8, '#aaa294');
      caja(g, 12, 12, 62, W - 34, 5, '#6f4a28'); for (let y = 15; y < W - 30; y += 14) caja(g, 14, y, 58, 11, 2, '#a9733f');
      // Franjas del puesto de cargue.
      for (let n = 0; n < 11; n++) caja(g, 80, 14 + n * 14.4, 6, 8, 1, '#f2b632');
      caja(g, 92, 16, 82, W - 44, 6, '#8d867a');
    });
    this.agregar('burro', 128, 76, (g) => {
      g.fillStyle = 'rgba(20,20,20,.32)'; g.beginPath(); g.ellipse(58, 42, 50, 25, 0, 0, TAU); g.fill();
      for (const [x, y] of [[28, 20], [28, 56], [76, 20], [76, 56]] as const) { caja(g, x - 5, y - 6, 14, 12, 5, '#3d342e'); }
      g.strokeStyle = '#5f544b'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(16, 38); g.quadraticCurveTo(6, 36, 5, 46); g.stroke(); circulo(g, 5, 48, 4, '#2d2622');
      g.fillStyle = '#5f544b'; g.beginPath(); g.ellipse(52, 38, 39, 20, 0, 0, TAU); g.fill(); g.fillStyle = '#94877a'; g.beginPath(); g.ellipse(52, 36.5, 37, 18, 0, 0, TAU); g.fill();
      // Cuello, crin, orejas largas y hocico claro.
      caja(g, 80, 28, 22, 20, 8, '#5f544b'); caja(g, 80, 28, 22, 17, 8, '#94877a'); g.fillStyle = '#3d342e'; g.fillRect(74, 35.5, 26, 4.5);
      for (const s of [-1, 1]) { g.save(); g.translate(98, 38 + s * 10); g.rotate(s * 0.75 + Math.PI); g.fillStyle = '#5f544b'; g.beginPath(); g.ellipse(9, 0, 12, 5.4, 0, 0, TAU); g.fill(); g.fillStyle = '#e0b6a2'; g.beginPath(); g.ellipse(9, 0, 8, 2.8, 0, 0, TAU); g.fill(); g.restore(); }
      g.fillStyle = '#5f544b'; g.beginPath(); g.ellipse(107, 38, 15, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#a89a8c'; g.beginPath(); g.ellipse(106, 37, 13.5, 9.5, 0, 0, TAU); g.fill();
      g.fillStyle = '#efe4d2'; g.beginPath(); g.ellipse(117, 37.5, 6.5, 7.4, 0, 0, TAU); g.fill(); for (const y of [34, 41]) circulo(g, 119, y, 1.4, '#33241a'); for (const y of [30, 45]) circulo(g, 106, y, 2.2, '#1d1a18');
      // Enjalma y un costal a cada lado.
      caja(g, 34, 14, 38, 48, 5, '#7c1f18'); caja(g, 36, 15, 34, 45, 4, '#c8352b'); g.fillStyle = '#f2b632'; g.fillRect(41, 15, 4, 45); g.fillRect(61, 15, 4, 45); g.fillStyle = '#1d5f8a'; g.fillRect(51, 15, 4, 45);
      for (const y of [5, 47]) { caja(g, 30, y, 46, 24, 10, '#7d5e30'); caja(g, 32, y + 1, 42, 20, 9, '#dcbf85'); g.fillStyle = '#c8352b'; g.fillRect(51, y + 1, 4, 20); g.strokeStyle = '#8a6a3b'; g.lineWidth = 1.6; for (const x of [40, 66]) { g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + 20); g.stroke(); } }
    });
    this.agregar('willys', 128, 76, (g) => {
      caja(g, 6, 12, 116, 60, 12, 'rgba(20,20,20,.32)');
      for (const x of [16, 88]) for (const y of [2, 60]) caja(g, x, y, 24, 13, 5, '#25211f');
      caja(g, 4, 8, 72, 58, 6, '#7c1f18'); caja(g, 8, 11, 64, 52, 4, '#5b3a22');
      for (const [x, y] of [[11, 14], [41, 14], [11, 39], [41, 39], [26, 26]] as const) { caja(g, x, y, 28, 22, 7, '#8a6a3b'); caja(g, x + 2, y + 1, 24, 19, 6, '#dcbf85'); g.fillStyle = '#c8352b'; g.fillRect(x + 2, y + 9, 24, 3); }
      caja(g, 72, 6, 50, 62, 10, '#7c1f18'); caja(g, 74, 8, 46, 57, 9, '#d5422f');
      caja(g, 74, 12, 14, 49, 3, '#fbf1d9'); caja(g, 89, 14, 7, 45, 2, '#8fd0ea'); caja(g, 100, 33, 20, 7, 2, '#f2b632');
      for (const y of [16, 55]) circulo(g, 118, y, 4.5, '#ffe08a');
    });
    // Camión de estacas, pintado como chiva.
    this.agregar('camion', 156, 88, (g) => {
      caja(g, 7, 14, 146, 70, 9, 'rgba(20,20,20,.35)');
      for (const x of [12, 38, 116]) for (const y of [1, 72]) caja(g, x, y, 24, 14, 5, '#25211f');
      caja(g, 3, 7, 104, 74, 4, '#12402f'); caja(g, 7, 11, 96, 66, 2, '#5b3a22');
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = 9 + i * 23.4, y = 12 + j * 21.6; caja(g, x, y, 22, 20, 6, '#8a6a3b'); caja(g, x + 1.5, y + 1, 19, 17, 5, (i + j) % 3 ? '#dcbf85' : '#efd6a0'); g.fillStyle = (i + j) % 2 ? '#c8352b' : '#1d5f8a'; g.fillRect(x + 1.5, y + 8, 19, 3); }
      for (const y of [6, 76]) for (let k = 0; k < 13; k++) caja(g, 4 + k * 8, y, 7.4, 6, 1, ['#f2b632', '#1d5f8a', '#c8352b'][k % 3]!);
      for (const x of [3, 53, 101]) caja(g, x, 5, 5, 78, 1, '#2f7d5b');
      caja(g, 108, 8, 44, 72, 10, '#12402f'); caja(g, 110, 10, 40, 67, 9, '#2f8a57'); caja(g, 111, 14, 17, 59, 4, '#fbf1d9'); for (const [k, c] of ['#f2b632', '#1d5f8a', '#c8352b'].entries()) caja(g, 113 + k * 4.6, 14, 4, 59, 0, c);
      caja(g, 130, 16, 8, 55, 2, '#8fd0ea'); caja(g, 146, 22, 6, 44, 2, '#d8dee0'); for (const y of [17, 70]) circulo(g, 148, y, 5, '#ffe08a');
    });
    // Lo que se le nota a cada pieza cuando se mejora. Va encima de su dibujo.
    for (const n of [1, 2]) {
      this.agregar(`mejora-alcance-${n}`, RES * 2, RES * 2, (g) => { // Banderín en la esquina: lo ven desde más lejos.
        caja(g, 8, 82, 5, 38, 2, '#33241a'); caja(g, 9, 83, 3, 36, 1, '#fff7de');
        if (n < 2) { caja(g, 12, 83, 20, 15, 2, '#33241a'); caja(g, 13, 84.5, 17.5, 12, 1, '#f2b632'); } else { caja(g, 12, 81, 25, 20, 2, '#33241a'); caja(g, 13, 82.5, 22.5, 8.5, 1, '#f2b632'); caja(g, 13, 91, 22.5, 4.2, 0, '#1d5f8a'); caja(g, 13, 95.2, 22.5, 4.2, 1, '#c8352b'); }
      });
      this.agregar(`mejora-carga-${n}`, RES * 3, RES * 3, (g) => { // Plataforma con techo y costales listos.
        for (let k = 0; k < n * 3; k++) { const x = 18 + (k % 2) * 25, y = 128 - Math.floor(k / 2) * 21; caja(g, x, y, 24, 19, 6, '#8a6a3b'); caja(g, x + 2, y + 1, 20, 15, 5, '#dcbf85'); g.fillStyle = '#1d5f8a'; g.fillRect(x + 2, y + 7, 20, 3); }
        caja(g, 8, 12, 72, n > 1 ? 44 : 26, 4, 'rgba(20,20,15,.4)'); for (let k = 0; k < 7; k++) caja(g, 8 + k * 10, 7, 9.4, n > 1 ? 44 : 26, 3, n > 1 ? ['#d3703f', '#c96437'][k % 2]! : ['#c6d0d1', '#9ba8ab'][k % 2]!);
      });
    }
    const aviso = (nombre: string, color: string, dibujo: (g: C) => void) => this.agregar(nombre, 48, 48, (g) => { circulo(g, 24, 26, 21, 'rgba(0,0,0,.3)'); circulo(g, 24, 24, 21, '#fff7de'); circulo(g, 24, 24, 18, color); dibujo(g); });
    this.agregar('luz', 20, 20, (g) => { circulo(g, 10, 10, 9.5, '#14140f'); circulo(g, 10, 10, 6.8, '#fff'); });
    aviso('aviso-salida-llena', '#c77a12', (g) => { caja(g, 14, 15, 20, 18, 3, '#fff7de'); caja(g, 14, 20, 20, 3, 0, '#c77a12'); });
    aviso('aviso-roya', '#e07a1f', (g) => { g.fillStyle = '#eaf5c8'; g.beginPath(); g.moveTo(12, 34); g.bezierCurveTo(10, 14, 24, 10, 37, 11); g.bezierCurveTo(38, 27, 30, 38, 12, 34); g.fill(); for (const [x, y, r] of [[20, 27, 3.4], [28, 19, 3.8], [28, 29, 2.6]] as const) circulo(g, x, y, r, '#a34a0c'); });
    aviso('aviso-sin-fruta', '#c8352b', (g) => { circulo(g, 24, 26, 10.5, '#fff7de'); circulo(g, 24, 26, 8, '#ff9d2e'); g.strokeStyle = '#fff0c4'; g.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const a = k * TAU / 6 + 0.3; g.beginPath(); g.moveTo(24 - Math.cos(a) * 8, 26 - Math.sin(a) * 8); g.lineTo(24 + Math.cos(a) * 8, 26 + Math.sin(a) * 8); g.stroke(); } g.strokeStyle = '#fff7de'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, 38); g.lineTo(36, 13); g.stroke(); });
    aviso('aviso-sin-gente', '#c77a12', (g) => { circulo(g, 24, 18, 6, '#fff7de'); g.fillStyle = '#fff7de'; g.beginPath(); g.ellipse(24, 35, 10, 8.5, 0, Math.PI, TAU); g.fill(); });
    aviso('aviso-sin-lotes', '#c77a12', (g) => { g.strokeStyle = '#fff7de'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(24, 13); g.lineTo(24, 26); g.stroke(); circulo(g, 24, 34, 3, '#fff7de'); });
  }

  /** Una mata por casilla: brote, joven y, ya adulta, flor, verde, pintona y madura. */
  private matas() {
    const mata = (nombre: string, radio: number, hojas: readonly string[], extra: (g: C, puntos: [number, number][]) => void = () => {}) => this.agregar(nombre, RES, RES, (g) => {
      circulo(g, 35, 38, radio, 'rgba(35,20,10,.42)'); circulo(g, 32, 32, radio * 0.96, hojas[0]!);
      const n = radio > 15 ? 12 : 6;
      for (let k = 0; k < n; k++) {
        const a = k * 2.4, d = radio * (0.16 + k / n * 0.72);
        g.save(); g.translate(32 + Math.cos(a) * d, 31 + Math.sin(a) * d); g.rotate(a);
        g.fillStyle = hojas[1 + k % 3]!; g.beginPath(); g.ellipse(0, 0, radio * 0.42, radio * 0.22, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(205,235,160,.38)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-radio * 0.32, 0); g.lineTo(radio * 0.32, 0); g.stroke();
        g.restore();
      }
      extra(g, Array.from({ length: 13 }, (_, k) => { const a = k * 2.4 + 0.6, d = Math.sqrt((k + 0.6) / 13) * (radio - 5); return [32 + Math.cos(a) * d, 31 + Math.sin(a) * d]; }));
    });
    const verdes = ['#1c4a26', '#2c6a34', '#38803d', '#4b9848'], bronce = ['#274a3a', '#5a7a3a', '#7d9a48', '#a0b45c'];
    this.agregar('mata-brote', RES, RES, (g) => {
      circulo(g, 33, 36, 9, 'rgba(35,20,10,.4)');
      for (const [x, y, a] of [[24, 30, 0.5], [40, 30, -0.5], [32, 22, 1.57]] as const) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#6fbf52'; g.beginPath(); g.ellipse(0, 0, 9, 4.6, 0, 0, TAU); g.fill(); g.restore(); }
    });
    mata('mata-joven', 19, verdes);
    for (const [v, hojas, maduro] of [['castillo', verdes, ['#6d1414', '#d9352b', '#ff9d86']], ['caturra', verdes, ['#8a5208', '#ffb52e', '#fff0b0']], ['sl28', bronce, ['#3a0d3f', '#8a35a0', '#dfa8ec']], ['geisha', bronce, ['#7a1450', '#ec5aa8', '#ffd0ea']]] as const) {
      const frutos = (colores: readonly (readonly string[])[]) => (g: C, p: [number, number][]) => p.forEach(([x, y], k) => { const [b, c, l] = colores[k % colores.length]!; circulo(g, x, y + 1, 4.4, b!); circulo(g, x, y, 3.9, c!); circulo(g, x - 1.2, y - 1.3, 1.2, l!); });
      const verde = ['#2c5a1c', '#9ccc4e', '#e2f5a8'], pinton = ['#7a4a10', '#dba03a', '#ffe6a0'];
      mata(`mata-${v}-flor`, 26, hojas, (g, p) => { for (const [x, y] of p) { for (let k = 0; k < 5; k++) circulo(g, x + Math.cos(k * TAU / 5) * 2.8, y + Math.sin(k * TAU / 5) * 2.8, 2, '#fffdf4'); circulo(g, x, y, 1.4, '#f2d25a'); } });
      mata(`mata-${v}-verde`, 26, hojas, frutos([verde]));
      mata(`mata-${v}-pinton`, 26, hojas, frutos([verde, pinton, maduro]));
      mata(`mata-${v}-maduro`, 27, hojas, frutos([maduro]));
    }
  }

  /** Recolectores vistos desde arriba, mirando a la derecha: sombrero suaza y canasto al frente. */
  private gente() {
    ['#2f7fae', '#c8352b', '#f2b632', '#5f8a3a'].forEach((camisa, c) => { for (const paso of [0, 1]) for (const lleno of [0, 1]) this.agregar(`recolector-${c}-${paso}-${lleno}`, 56, 56, (g) => {
      circulo(g, 28, 33, 15, 'rgba(20,20,20,.32)');
      for (const s of [-1, 1]) { g.fillStyle = '#33241a'; g.beginPath(); g.ellipse(28 + (paso ? s : -s) * 6, 28 + s * 6, 6, 3.6, 0, 0, TAU); g.fill(); }
      g.fillStyle = camisa; g.beginPath(); g.ellipse(27, 28, 9, 14, 0, 0, TAU); g.fill();
      g.strokeStyle = '#a8683c'; g.lineWidth = 4.4; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(30, 28 + s * 11); g.lineTo(39, 28 + s * 7); g.stroke(); }
      circulo(g, 42, 28, 9, '#5b3a22'); circulo(g, 42, 28, 7.2, '#b98548'); circulo(g, 42, 28, 5.6, '#54371f');
      if (lleno) for (const [x, y] of [[40, 26], [44, 27], [41, 30], [45, 30]] as const) circulo(g, x, y, 2.5, '#d9352b');
      circulo(g, 25, 28, 11.5, '#a88a5a'); circulo(g, 25, 27.5, 10.8, '#f6e9c4'); circulo(g, 25, 27, 6.2, '#33241a'); circulo(g, 25, 26.8, 5, '#fffaea');
    }); });
  }

  /** Lo que rodea los campos en una finca cafetera. */
  private finca() {
    const R = RES;
    this.agregar('adorno-casa', R * 4, R * 3, (g) => {
      caja(g, 16, 22, 232, 164, 8, 'rgba(20,20,15,.34)');
      // Corredor con chambrana y materas alrededor de la casa.
      caja(g, 8, 10, 232, 168, 5, '#d9c39a'); caja(g, 8, 150, 232, 28, 3, '#b98d5a');
      for (let x = 12; x < 236; x += 9) caja(g, x, 156, 4, 18, 1, x % 2 ? '#c8352b' : '#174e73'); caja(g, 8, 152, 232, 5, 2, '#c8352b');
      caja(g, 8, 120, 232, 34, 2, '#f8efd9'); caja(g, 8, 144, 232, 10, 2, '#174e73');
      for (const x of [34, 176]) { caja(g, x, 126, 32, 24, 2, '#174e73'); caja(g, x + 4, 129, 11, 17, 1, '#f2b632'); caja(g, x + 17, 129, 11, 17, 1, '#f2b632'); }
      caja(g, 108, 124, 32, 30, 2, '#7c1f18'); caja(g, 112, 127, 24, 27, 1, '#d5422f');
      caja(g, 0, 2, 250, 126, 6, '#7c2f1c');
      for (let f = 0; f < 11; f++) for (let k = 0; k < 24; k++) { const t = f < 5 ? ['#b9522f', '#c45f38', '#ad4929'] : ['#d3703f', '#de7f4b', '#c96437']; caja(g, 3 + k * 10.2, 5 + f * 11, 9.4, 11, 4, t[Math.floor(azar(k, f, 95) * 3)]!); }
      caja(g, 0, 58, 250, 7, 3, '#f0a06b'); caja(g, 196, 18, 24, 24, 3, '#6b655c'); caja(g, 201, 23, 14, 14, 2, '#33241a');
      for (let k = 0; k < 9; k++) { const x = 20 + k * 26; circulo(g, x, 182, 7, '#38803d'); circulo(g, x - 3, 180, 3, ['#ec5aa8', '#f2b632', '#e2433a'][k % 3]!); circulo(g, x + 3, 183, 2.6, '#fffdf4'); }
    });
    this.agregar('adorno-pozo', R * 2, R * 2, (g) => {
      circulo(g, 70, 74, 48, 'rgba(18,28,20,.32)'); circulo(g, 64, 66, 47, '#5d564e');
      for (let n = 0; n < 14; n++) { const a = n * TAU / 14; g.save(); g.translate(64 + Math.cos(a) * 39, 66 + Math.sin(a) * 39); g.rotate(a); caja(g, -7, -8, 14, 16, 4, n % 2 ? '#a69c8e' : '#8d8375'); g.restore(); }
      circulo(g, 64, 66, 30, '#173a4a'); circulo(g, 64, 68, 27, '#2f86a8'); g.strokeStyle = 'rgba(220,245,250,.6)'; g.lineWidth = 2.6; for (const r of [10, 18]) { g.beginPath(); g.arc(62, 68, r, 0.4, 2.6); g.stroke(); }
      caja(g, 8, 60, 112, 9, 3, '#4a2f1a'); caja(g, 8, 60, 112, 6, 3, '#a9733f'); caja(g, 4, 52, 12, 26, 3, '#6f4a28'); caja(g, 112, 52, 12, 26, 3, '#6f4a28');
      caja(g, 46, 57, 34, 14, 5, '#e8dcc0'); for (let x = 49; x < 80; x += 5) caja(g, x, 57, 2, 14, 0, '#b09a70'); circulo(g, 86, 86, 10, '#54371f'); circulo(g, 86, 85, 7.5, '#69c0e4');
    });
    this.agregar('adorno-terrazas', R * 6, R * 6, (g) => { // Anillos de piedra con prado, como los de Ciudad Perdida.
      const anillo = (x: number, y: number, r: number, k: number) => {
        circulo(g, x + 5, y + 8, r, 'rgba(18,28,18,.34)'); circulo(g, x, y, r, '#5d5a50');
        const n = Math.round(r * 0.42); for (let i = 0; i < n; i++) { const a = i * TAU / n; g.save(); g.translate(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); g.rotate(a); caja(g, -6, -6.5, 12, 13, 3, ['#a39d8c', '#8a8576', '#b8b2a0'][Math.floor(azar(i, k, 121) * 3)]!); g.restore(); }
        circulo(g, x, y, r - 14, '#7fae5a'); circulo(g, x - 3, y - 4, r - 21, '#93c069');
      };
      for (let i = 0; i < 12; i++) caja(g, 176 + (i % 2) * 2, 200 + i * 15, 38, 12, 3, i % 2 ? '#a39d8c' : '#8a8576');
      anillo(192, 122, 112, 1); anillo(192, 112, 70, 2); anillo(82, 270, 72, 3); anillo(304, 282, 66, 4);
      circulo(g, 192, 110, 24, '#54371f'); for (let n = 0; n < 26; n++) { const a = n * TAU / 26; g.strokeStyle = n % 2 ? '#c9ad5a' : '#a88a3e'; g.lineWidth = 5; g.beginPath(); g.moveTo(192, 108); g.lineTo(192 + Math.cos(a) * 25, 108 + Math.sin(a) * 25); g.stroke(); } circulo(g, 192, 108, 5, '#5c4a1c');
    });
    this.agregar('adorno-platanera', R * 4, R * 4, (g) => {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const cx = 46 + i * 82 + (azar(i, j, 96) - 0.5) * 18, cy = 46 + j * 82 + (azar(i, j, 97) - 0.5) * 18;
        circulo(g, cx + 8, cy + 11, 34, 'rgba(18,34,20,.3)');
        for (let n = 0; n < 8; n++) {
          g.save(); g.translate(cx, cy); g.rotate(n * TAU / 8 + azar(i, j, 98) * 2);
          g.fillStyle = n % 2 ? '#7fbf4a' : '#5da33e'; g.beginPath(); g.moveTo(3, 0); g.quadraticCurveTo(22, -15, 43, 0); g.quadraticCurveTo(22, 15, 3, 0); g.fill();
          g.strokeStyle = '#d3eda0'; g.lineWidth = 2; g.beginPath(); g.moveTo(3, 0); g.lineTo(39, 0); g.stroke(); g.restore();
        }
        circulo(g, cx, cy, 5, '#8b6a3c'); for (let n = 0; n < 5; n++) { g.save(); g.translate(cx + 9, cy + 9); g.rotate(n * 0.35 - 0.5); g.fillStyle = '#f2d25a'; g.beginPath(); g.ellipse(7, 0, 7, 2.4, 0, 0, TAU); g.fill(); g.restore(); }
      }
    });
    this.agregar('adorno-estanque', R * 4, R * 3, (g) => {
      const o = (a: number, b: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(128, 96, a, b, 0, 0, TAU); g.fill(); };
      o(124, 92, '#8a6a42'); o(116, 84, '#c4a870'); o(108, 77, '#2f6f7c'); o(100, 70, '#4a94a0');
      g.strokeStyle = 'rgba(220,245,250,.5)'; g.lineWidth = 3; for (const [x, y, a] of [[80, 70, 18], [160, 110, 24], [120, 130, 15]] as const) { g.beginPath(); g.ellipse(x, y, a, a * 0.5, 0, 0, TAU); g.stroke(); }
      caja(g, 206, 82, 48, 22, 3, '#7d5230'); for (let x = 208; x < 252; x += 9) caja(g, x, 82, 7, 22, 1, '#b07b45');
    });
    this.agregar('pez', 28, 16, (g) => { g.fillStyle = '#f0a58a'; g.beginPath(); g.ellipse(16, 8, 9, 4.6, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(9, 8); g.lineTo(1, 2); g.lineTo(1, 14); g.fill(); circulo(g, 21, 6.5, 1.2, '#33241a'); });
    this.agregar('adorno-huerta', R * 4, R * 4, (g) => {
      for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
        const x = 24 + i * 41, y = 26 + j * 41; circulo(g, x + 3, y + 5, 14, 'rgba(35,20,10,.35)');
        for (let n = 0; n < 6; n++) { g.save(); g.translate(x, y); g.rotate(n * TAU / 6 + i); g.fillStyle = n % 2 ? '#8cc152' : '#5f9c3c'; g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(13, -7, 21, 1); g.quadraticCurveTo(11, 4, 0, 2); g.fill(); g.restore(); }
        circulo(g, x, y, 4, '#f2d25a');
      }
    });
    const cerca = (g: C, w: number, h: number) => {
      for (const y of [8, h - 12]) { caja(g, 4, y, w - 8, 4, 2, '#96683a'); caja(g, 4, y + 7, w - 8, 3, 1, '#6f4a28'); }
      for (const x of [4, w - 9]) caja(g, x, 8, 5, h - 14, 2, '#96683a');
      for (let x = 4; x < w; x += 39) for (const y of [4, h - 16]) caja(g, x, y, 7, 14, 2, '#54371f');
    };
    this.agregar('adorno-corral', R * 5, R * 4, (g) => {
      cerca(g, R * 5, R * 4);
      caja(g, 226, 26, 72, 26, 4, '#54371f'); caja(g, 230, 29, 64, 18, 3, '#69c0e4'); // Bebedero.
      for (let n = 0; n < 26; n++) { g.strokeStyle = '#d9c06a'; g.lineWidth = 2; const x = 34 + azar(n, 1, 99) * 44, y = 196 + azar(n, 2, 99) * 24; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y - 5); g.stroke(); }
    });
    this.agregar('adorno-gallinero', R * 3, R * 3, (g) => {
      cerca(g, R * 3, R * 3); caja(g, 24, 26, 86, 66, 4, 'rgba(20,20,15,.32)'); caja(g, 18, 18, 86, 66, 3, '#a9733f');
      for (let x = 20; x < 102; x += 8) caja(g, x, 18, 6, 56, 1, x % 16 ? '#8d9aa0' : '#aebac2'); caja(g, 50, 72, 20, 14, 2, '#33241a');
      for (let n = 0; n < 24; n++) circulo(g, 60 + azar(n, 1, 100) * 105, 110 + azar(n, 2, 100) * 54, 1.8, '#f2d25a');
    });
    this.agregar('adorno-colmenas', R * 3, R * 2, (g) => {
      for (let i = 0; i < 4; i++) { const x = 14 + i * 44, y = 36 + (i % 2) * 24; caja(g, x + 4, y + 6, 34, 40, 3, 'rgba(20,20,15,.34)'); caja(g, x, y, 34, 38, 3, ['#69c0e4', '#f2b632', '#fbf1d9', '#d5422f'][i]!); caja(g, x - 2, y - 3, 38, 14, 3, '#aebac2'); caja(g, x + 10, y + 30, 14, 4, 1, '#33241a'); }
      for (let n = 0; n < 14; n++) circulo(g, 10 + azar(n, 1, 101) * 170, 8 + azar(n, 2, 101) * 26, 4, ['#ec5aa8', '#fffdf4', '#f2d25a'][n % 3]!);
    });
    this.agregar('adorno-trapiche', R * 5, R * 4, (g) => {
      caja(g, 14, 20, 296, 228, 6, 'rgba(20,20,15,.34)'); caja(g, 8, 10, 292, 150, 5, '#7c2f1c');
      for (let f = 0; f < 8; f++) for (let k = 0; k < 24; k++) { const t = f < 4 ? ['#a94a2a', '#b85535', '#9e4425'] : ['#c96a3f', '#d8784a', '#bd6036']; caja(g, 10 + k * 12, 12 + f * 18, 11.4, 18, 5, t[Math.floor(azar(k, f, 97) * 3)]!); }
      caja(g, 8, 80, 292, 7, 3, '#f0a06b');
      caja(g, 246, 16, 40, 40, 4, '#5b2a1c'); caja(g, 250, 18, 32, 32, 3, '#b8583a'); circulo(g, 266, 34, 10, '#25211f');
      // Molino y arrume de caña.
      circulo(g, 70, 206, 32, '#33241a'); circulo(g, 70, 206, 27, '#8d857a'); for (let n = 0; n < 8; n++) { g.save(); g.translate(70, 206); g.rotate(n * TAU / 8); caja(g, -3, -25, 6, 18, 1, '#5d564e'); g.restore(); } circulo(g, 70, 206, 7, '#33241a');
      for (let n = 0; n < 40; n++) { g.strokeStyle = ['#b9c763', '#9db350', '#d9cf7a'][n % 3]!; g.lineWidth = 5; const y = 178 + azar(n, 1, 98) * 58, x = 140 + azar(n, 2, 98) * 20; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 100 + azar(n, 3, 98) * 26, y + azar(n, 4, 98) * 8 - 4); g.stroke(); }
    });
    this.agregar('adorno-saman', R * 5, R * 5, (g) => {
      const c = R * 2.5; circulo(g, c + 16, c + 20, 146, 'rgba(18,34,20,.3)');
      for (let n = 0; n < 7; n++) { const a = n * TAU / 7; g.strokeStyle = '#54371f'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * 100, c + Math.sin(a) * 100); g.stroke(); }
      for (let capa = 0; capa < 3; capa++) for (let n = 0; n < 60 - capa * 12; n++) { const a = n * 2.4 + capa, r = Math.sqrt(n / (60 - capa * 12)) * (126 - capa * 20); circulo(g, c + Math.cos(a) * r - capa * 4, c + Math.sin(a) * r - capa * 6, 23 - capa * 6 + azar(n, capa, 102) * 7, ['#2b5e2c', '#478a38', '#74ad4b'][capa]!); }
      for (let n = 0; n < 46; n++) { const a = azar(n, 1, 103) * TAU, r = azar(n, 2, 103) * 118; circulo(g, c + Math.cos(a) * r, c + Math.sin(a) * r, 4, '#ec9ab8'); }
    });
    this.agregar('adorno-capilla', R * 4, R * 4, (g) => {
      caja(g, 62, 22, 144, 226, 5, 'rgba(20,20,15,.34)'); caja(g, 52, 10, 144, 222, 4, '#e6ddc8');
      for (let k = 0; k < 11; k++) for (let i = 0; i < 6; i++) { caja(g, 58 + i * 11, 16 + k * 14, 10.4, 14, 4, ['#b9522f', '#c45f38', '#ad4929'][Math.floor(azar(k, i, 104) * 3)]!); caja(g, 125 + i * 11, 16 + k * 14, 10.4, 14, 4, ['#d3703f', '#de7f4b', '#c96437'][Math.floor(azar(k, i, 105) * 3)]!); }
      caja(g, 121, 14, 6, 156, 2, '#f0a06b');
      // Fachada encalada con espadaña y campanas.
      caja(g, 46, 168, 156, 62, 4, '#fffdf4'); caja(g, 46, 222, 156, 8, 2, '#c9bfa6'); caja(g, 106, 188, 36, 42, 3, '#54371f'); g.fillStyle = '#54371f'; g.beginPath(); g.arc(124, 190, 18, Math.PI, 0); g.fill();
      for (const x of [68, 158]) { caja(g, x, 178, 22, 26, 3, '#33241a'); circulo(g, x + 11, 193, 8, '#f2b632'); }
      caja(g, 121, 142, 6, 30, 1, '#33241a'); caja(g, 113, 150, 22, 6, 1, '#33241a');
    });
    this.agregar('adorno-crater', R * 8, R * 8, (g) => {
      const c = R * 4; const borde = (r: number, color: string, k: number) => { g.fillStyle = color; g.beginPath(); for (let n = 0; n <= 40; n++) { const a = n / 40 * TAU, q = r * (0.9 + azar(n % 40, k, 106) * 0.16); g.lineTo(c + Math.cos(a) * q, c + Math.sin(a) * q); } g.fill(); };
      borde(240, '#7d7672', 1); borde(206, '#968e88', 2);
      // Manchas de nieve, sueltas y desparejas.
      for (let n = 0; n < 34; n++) { const a = azar(n, 4, 106) * TAU, r = 142 + azar(n, 5, 106) * 62; for (let k = 0; k < 4; k++) circulo(g, c + Math.cos(a + k * 0.07) * (r + azar(n, k, 108) * 16), c + Math.sin(a + k * 0.07) * (r + azar(n, k, 109) * 16), 6 + azar(n, k, 110) * 9, n % 4 ? '#eef3f6' : '#d3dee5'); }
      borde(132, '#5b524e', 3); borde(108, '#3d3532', 4); borde(76, '#2b2422', 5);
      for (let n = 0; n < 24; n++) { const a = azar(n, 1, 107) * TAU, r = 30 + azar(n, 2, 107) * 60; circulo(g, c + Math.cos(a) * r, c + Math.sin(a) * r, 5 + azar(n, 3, 107) * 6, n % 2 ? '#d8c24a' : '#a8973c'); } // Azufre.
    });
    this.agregar('adorno-estatuas', R * 5, R * 4, (g) => {
      caja(g, 8, 8, 304, 240, 30, 'rgba(214,206,170,.35)');
      for (const [x, y, h] of [[42, 66, 118], [128, 34, 158], [222, 66, 118]] as const) {
        caja(g, x + 9, y + 12, 62, h, 14, 'rgba(20,20,15,.36)'); caja(g, x, y, 60, h, 14, '#6b665e'); caja(g, x + 4, y + 3, 52, h - 9, 12, '#9c968a');
        // Cara ancha, ojos almendrados y colmillos, como las de San Agustín.
        caja(g, x + 8, y + 14, 44, h * 0.42, 9, '#b4ada0'); for (const k of [-1, 1]) { g.fillStyle = '#4a453e'; g.beginPath(); g.ellipse(x + 30 + k * 11, y + 30, 7.5, 5, k * 0.35, 0, TAU); g.fill(); circulo(g, x + 30 + k * 11, y + 30, 2.2, '#d8d2c4'); }
        g.fillStyle = '#7d776c'; g.beginPath(); g.moveTo(x + 30, y + 32); g.lineTo(x + 40, y + 46); g.lineTo(x + 20, y + 46); g.fill();
        caja(g, x + 15, y + 50, 30, 11, 3, '#4a453e'); for (let k = 0; k < 5; k++) caja(g, x + 17 + k * 5.6, y + 51, 4, 6, 1, '#e8e2d2');
        g.strokeStyle = '#5a554c'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 9, y + h * 0.62); g.lineTo(x + 27, y + h * 0.74); g.moveTo(x + 51, y + h * 0.62); g.lineTo(x + 33, y + h * 0.74); g.stroke(); circulo(g, x + 14, y + h - 18, 5, '#7f9a52'); circulo(g, x + 44, y + h - 12, 6, '#7f9a52');
      }
    });
    const tejas = (g: C, x: number, y: number, w: number, h: number, k: number) => { // Tejado de barro a dos aguas, visto desde arriba.
      caja(g, x - 3, y - 3, w + 6, h + 6, 4, '#7c2f1c');
      for (let f = 0; f * 13 < h - 2; f++) for (let c = 0; c * 11 < w - 2; c++) caja(g, x + c * 11, y + f * 13, Math.min(10.4, w - c * 11), Math.min(13, h - f * 13), 3, (f * 13 < h / 2 ? ['#b9522f', '#c45f38', '#ad4929'] : ['#d3703f', '#de7f4b', '#c96437'])[Math.floor(azar(c, f, k) * 3)]!);
      caja(g, x - 3, y + h / 2 - 3, w + 6, 6, 3, '#f0a06b');
    };
    this.agregar('adorno-hacienda', R * 7, R * 5, (g) => { // El Paraíso: casa blanca y larga, corredor de columnas y rosales.
      caja(g, 30, 34, 400, 190, 6, 'rgba(20,20,15,.34)'); caja(g, 20, 14, 408, 196, 4, '#e6ddc8'); tejas(g, 24, 18, 400, 118, 131);
      caja(g, 20, 138, 408, 74, 3, '#fffdf4'); caja(g, 20, 176, 408, 36, 2, '#c98a55'); for (let x = 24; x < 426; x += 14) caja(g, x, 178, 12, 32, 1, '#b67a48');
      for (let i = 0; i < 9; i++) { caja(g, 27 + i * 48, 140, 10, 72, 2, '#c9bfa6'); caja(g, 28 + i * 48, 140, 7, 70, 2, '#fff'); if (i < 8) caja(g, 46 + i * 48, 146, 22, 28, 2, i % 3 === 1 ? '#54371f' : '#2f6b4a'); }
      caja(g, 196, 210, 56, 26, 2, '#a69c8e'); for (let k = 0; k < 3; k++) caja(g, 196, 212 + k * 8, 56, 2, 0, '#6b655c');
      caja(g, 206, 236, 36, 80, 2, '#d9c39a');
      for (const lado of [0, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = 40 + lado * 222 + i * 27, y = 246 + j * 25; circulo(g, x + 2, y + 3, 11, 'rgba(18,34,20,.3)'); circulo(g, x, y, 11, '#38803d'); circulo(g, x - 3, y - 2, 4, ['#e2433a', '#fffdf4', '#ec5aa8'][(i + j) % 3]!); circulo(g, x + 4, y + 3, 3.2, ['#ec5aa8', '#e2433a', '#fffdf4'][(i + j) % 3]!); }
    });
    this.agregar('adorno-humilladero', R * 7, R * 3, (g) => { // Puente largo de ladrillo, con sus arcos sobre la quebrada.
      g.fillStyle = '#4f9aa6'; g.beginPath(); g.moveTo(176, 0); g.quadraticCurveTo(206, 96, 178, 192); g.lineTo(270, 192); g.quadraticCurveTo(292, 96, 264, 0); g.fill();
      caja(g, 6, 58, 440, 100, 4, 'rgba(20,20,15,.34)'); caja(g, 2, 44, 444, 100, 4, '#7a3520');
      for (let f = 0; f < 3; f++) for (let i = 0; i < 28; i++) caja(g, 4 + i * 15.8 + (f % 2) * 4, 110 + f * 11, 14.6, 10, 1, ['#b5573a', '#c56a48', '#a64c31'][Math.floor(azar(i, f, 132) * 3)]!);
      for (let i = 0; i < 9; i++) { const x = 30 + i * 48.5; g.fillStyle = i > 2 && i < 6 ? '#2f7683' : '#3a2417'; g.beginPath(); g.arc(x, 144, 15, Math.PI, 0); g.fill(); g.strokeStyle = '#e0a07c'; g.lineWidth = 4; g.beginPath(); g.arc(x, 144, 17, Math.PI, 0); g.stroke(); }
      caja(g, 2, 50, 444, 54, 2, '#b9ad98'); for (let i = 0; i < 90; i++) caja(g, 6 + azar(i, 1, 133) * 428, 54 + azar(i, 2, 133) * 42, 9, 6, 2, i % 2 ? '#a69a85' : '#cbbfaa');
      for (const y of [42, 101]) { caja(g, 0, y, 448, 10, 2, '#7a3520'); caja(g, 0, y, 448, 7, 2, '#d3805c'); }
    });
    this.agregar('adorno-hipogeo', R * 4, R * 4, (g) => { // Entrada en caracol y cámara pintada de rojo, negro y blanco.
      circulo(g, 132, 136, 120, 'rgba(18,28,18,.3)'); circulo(g, 126, 126, 118, '#8d7a56'); circulo(g, 126, 126, 104, '#6b5238');
      for (let n = 0; n < 13; n++) { const a = n * 0.42 - 1.5, c = 200 - n * 10; g.fillStyle = `rgb(${c},${Math.round(c * 0.8)},${Math.round(c * 0.58)})`; g.beginPath(); g.moveTo(126, 126); g.arc(126, 126, 98, a, a + 0.4); g.fill(); }
      circulo(g, 126, 126, 56, '#2a1c14'); circulo(g, 126, 126, 51, '#efe4cc');
      for (let n = 0; n < 8; n++) { g.save(); g.translate(126, 126); g.rotate(n * TAU / 8); for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#2a1c14' : '#b3372a'; g.beginPath(); g.moveTo(20 + k * 10, 0); g.lineTo(27 + k * 10, -7 - k * 2); g.lineTo(34 + k * 10, 0); g.lineTo(27 + k * 10, 7 + k * 2); g.fill(); } g.restore(); }
      circulo(g, 126, 126, 16, '#2a1c14'); circulo(g, 126, 126, 11, '#b3372a'); for (let n = 0; n < 18; n++) { const a = n * TAU / 18; circulo(g, 126 + Math.cos(a) * 111, 126 + Math.sin(a) * 111, 9, n % 2 ? '#a39d8c' : '#8a8576'); }
    });
    this.agregar('adorno-tatacoa', R * 7, R * 5, (g) => { // Cárcavas rojas y grises, con cactus.
      const w = R * 7, h = R * 5, mancha = (e: number, color: string, k: number) => { g.fillStyle = color; g.beginPath(); for (let n = 0; n <= 40; n++) { const a = n / 40 * TAU, q = e * (0.86 + azar(n % 40, k, 134) * 0.14); g.lineTo(w / 2 + Math.cos(a) * q * (w / 2 - 6), h / 2 + Math.sin(a) * q * (h / 2 - 6)); } g.fill(); };
      mancha(1, '#c98a58', 1); mancha(0.92, '#c26a3c', 2);
      for (let n = 0; n < 15; n++) { const x = 62 + (n % 5) * 78 + azar(n, 1, 135) * 26, y = 62 + Math.floor(n / 5) * 80 + azar(n, 2, 135) * 30, e = 26 + azar(n, 3, 135) * 14, gris = n % 4 === 1; for (const [d, c] of (gris ? [[1, '#6e6a63'], [0.76, '#948f85'], [0.48, '#b5afa3']] : [[1, '#7e3218'], [0.76, '#a8482a'], [0.48, '#d07a4c']]) as [number, string][]) { g.fillStyle = c; g.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * TAU, q = e * d * (k % 2 ? 0.7 : 1.05); g.lineTo(x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q); } g.fill(); } }
      for (let n = 0; n < 9; n++) { const x = 50 + azar(n, 4, 135) * (w - 100), y = 40 + azar(n, 5, 135) * (h - 80); caja(g, x + 3, y + 4, 9, 30, 4, 'rgba(20,20,15,.34)'); caja(g, x, y, 9, 30, 4, '#3f7d43'); caja(g, x - 9, y + 8, 9, 6, 3, '#3f7d43'); caja(g, x - 9, y - 1, 6, 14, 3, '#4d9450'); caja(g, x + 9, y + 13, 9, 6, 3, '#3f7d43'); caja(g, x + 12, y + 4, 6, 14, 3, '#4d9450'); circulo(g, x + 4.5, y - 1, 3.4, '#ec5aa8'); }
    });
    this.agregar('adorno-lavapatas', R * 5, R * 4, (g) => { // Roca con canales y figuras talladas por donde corre el agua.
      caja(g, 14, 18, 298, 230, 60, 'rgba(18,28,18,.34)'); caja(g, 6, 8, 300, 230, 58, '#6f6455'); caja(g, 14, 14, 284, 214, 52, '#93856f');
      const agua = (p: [number, number][], ancho: number) => { for (const [c, l] of [['#4a4033', ancho + 7], ['#4a9fae', ancho], ['rgba(220,245,250,.55)', 2]] as const) { g.strokeStyle = c; g.lineWidth = l; g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } };
      agua([[20, 60], [90, 70], [112, 112], [180, 118], [204, 78], [296, 88]], 13); agua([[112, 112], [96, 168], [150, 200], [300, 186]], 11); agua([[180, 118], [214, 150], [208, 192]], 9);
      for (const [x, y, w, h] of [[128, 34, 52, 50], [224, 116, 54, 44], [30, 104, 46, 46]] as const) { caja(g, x - 4, y - 4, w + 8, h + 8, 10, '#4a4033'); caja(g, x, y, w, h, 8, '#4a9fae'); caja(g, x + 5, y + 5, w - 18, 4, 2, 'rgba(220,245,250,.6)'); }
      // Lagartos y serpientes en relieve.
      for (const [x, y, a] of [[236, 42, 0.3], [60, 196, -0.5], [150, 160, 0.9]] as const) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#5b503f'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(-8, -9, 4, 0); g.quadraticCurveTo(12, 6, 22, 0); g.stroke(); g.lineWidth = 4; for (const k of [-10, 8]) { g.beginPath(); g.moveTo(k - 5, -11); g.lineTo(k, 0); g.lineTo(k - 5, 11); g.stroke(); } circulo(g, 24, 0, 6.5, '#5b503f'); g.restore(); }
      for (let n = 0; n < 16; n++) circulo(g, 26 + azar(n, 1, 136) * 262, 24 + azar(n, 2, 136) * 200, 3 + azar(n, 3, 136) * 5, '#7f9a52');
    });
    this.agregar('adorno-quinta', R * 6, R * 5, (g) => { // Quinta amarilla, patio de tamarindos y altar blanco.
      caja(g, 26, 30, 344, 168, 5, 'rgba(20,20,15,.34)'); caja(g, 16, 14, 344, 168, 4, '#e0a93a'); tejas(g, 20, 18, 336, 96, 137);
      caja(g, 16, 118, 344, 64, 3, '#f0c04c'); caja(g, 16, 172, 344, 10, 2, '#fffdf4'); caja(g, 16, 118, 344, 6, 1, '#fffdf4');
      for (let i = 0; i < 7; i++) { const x = 32 + i * 47; caja(g, x, 130, 28, 42, 2, '#fffdf4'); caja(g, x + 4, 134, 20, 38, 1, i === 3 ? '#54371f' : '#2f6b4a'); }
      caja(g, 168, 182, 40, 58, 2, '#e2d5b4'); caja(g, 146, 236, 86, 74, 4, '#a69c8e'); caja(g, 150, 238, 78, 66, 4, '#fffdf4'); caja(g, 164, 250, 50, 42, 3, '#dfe4e6'); circulo(g, 189, 271, 13, '#b9c4c9'); circulo(g, 189, 269, 9, '#fffdf4');
      for (const [x, y, e] of [[64, 254, 52], [312, 250, 56]] as const) { circulo(g, x + 6, y + 9, e, 'rgba(18,34,20,.3)'); for (let n = 0; n < 24; n++) { const a = n * 2.4, q = Math.sqrt(n / 24) * e * 0.74; circulo(g, x + Math.cos(a) * q, y + Math.sin(a) * q, e * 0.3, ['#2b5e2c', '#478a38', '#6ca349'][n % 3]!); } }
    });
    this.agregar('adorno-pueblito', R * 5, R * 5, (g) => { // Bohíos redondos de palma sobre anillos de piedra.
      g.strokeStyle = '#a39d8c'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(90, 96); g.lineTo(168, 170); g.lineTo(232, 92); g.moveTo(168, 170); g.lineTo(160, 262); g.stroke(); g.strokeStyle = '#c3bca8'; g.lineWidth = 13; g.setLineDash([15, 6]); g.stroke(); g.setLineDash([]);
      for (const [x, y, e, k] of [[86, 88, 68, 1], [236, 84, 62, 2], [160, 236, 74, 3]] as const) {
        circulo(g, x + 6, y + 9, e, 'rgba(18,28,18,.34)'); circulo(g, x, y, e, '#5d5a50'); const n = Math.round(e * 0.42); for (let i = 0; i < n; i++) { const a = i * TAU / n; g.save(); g.translate(x + Math.cos(a) * (e - 7), y + Math.sin(a) * (e - 7)); g.rotate(a); caja(g, -6, -6.5, 12, 13, 3, ['#a39d8c', '#8a8576', '#b8b2a0'][Math.floor(azar(i, k, 138) * 3)]!); g.restore(); }
        const q = e - 17; circulo(g, x, y, q, '#6e5a24'); for (let i = 0; i < 44; i++) { const a = i * TAU / 44; g.strokeStyle = ['#c9ad5a', '#a88a3e', '#dcc27a'][i % 3]!; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); g.stroke(); }
        g.strokeStyle = 'rgba(84,60,20,.5)'; g.lineWidth = 2.5; for (const f of [0.4, 0.72]) { g.beginPath(); g.arc(x, y, q * f, 0, TAU); g.stroke(); } circulo(g, x, y, 7, '#5c4a1c');
      }
    });
    this.agregar('adorno-almacigo', R * 4, R * 3, (g) => {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) { const x = 24 + i * 21, y = 30 + j * 40 + (i % 2) * 5; circulo(g, x, y, 9.5, '#25211f'); circulo(g, x, y, 7, '#54371f'); for (const a of [0.4, 2.5, 4.5]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#6fbf52'; g.beginPath(); g.ellipse(6, 0, 6, 2.9, 0, 0, TAU); g.fill(); g.restore(); } }
      // Polisombra sobre guaduas.
      g.fillStyle = 'rgba(25,40,30,.26)'; g.fillRect(6, 6, 244, 180); g.strokeStyle = 'rgba(230,240,220,.16)'; g.lineWidth = 1; for (let x = 6; x < 250; x += 6) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 186); g.stroke(); }
      g.strokeStyle = '#a8a24a'; g.lineWidth = 5; for (const x of [6, 90, 170, 250]) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, 188); g.stroke(); } for (const y of [6, 186]) { g.beginPath(); g.moveTo(4, y); g.lineTo(252, y); g.stroke(); }
    });
    for (const [n, piel, mancha] of [[0, '#fbf1d9', '#33241a'], [1, '#a9622f', '#fbf1d9']] as const) this.agregar(`vaca-${n}`, 72, 44, (g) => {
      g.fillStyle = 'rgba(20,20,15,.32)'; g.beginPath(); g.ellipse(33, 26, 27, 14, 0, 0, TAU); g.fill();
      g.fillStyle = piel; g.beginPath(); g.ellipse(30, 21, 25, 13, 0, 0, TAU); g.fill(); g.fillStyle = mancha; g.beginPath(); g.ellipse(22, 16, 9, 6, 0.4, 0, TAU); g.ellipse(38, 26, 8, 5, -0.4, 0, TAU); g.fill();
      g.fillStyle = piel; g.beginPath(); g.ellipse(58, 21, 9, 7, 0, 0, TAU); g.fill(); circulo(g, 65, 21, 4, '#e6a58f'); g.strokeStyle = '#e8dcc0'; g.lineWidth = 2.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(54, 21 + s * 6); g.lineTo(57, 21 + s * 12); g.stroke(); }
      g.strokeStyle = mancha; g.lineWidth = 2; g.beginPath(); g.moveTo(5, 21); g.lineTo(0, 27); g.stroke();
    });
    // Las mascotas vistas desde arriba, mirando a la derecha; dos pasos para que caminen.
    for (const paso of [0, 1]) for (const [tipo, pelo, claro, w, h] of [['perro', '#e0a657', '#a96c2e', 58, 34], ['gato', '#2b2624', '#4a423e', 48, 28]] as const) this.agregar(`${tipo}-${paso}`, w, h, (g) => {
      const c = h / 2, k = h / 34, d = paso ? 3 : -3, perro = tipo === 'perro';
      g.fillStyle = 'rgba(20,20,15,.32)'; g.beginPath(); g.ellipse(27 * k, c + 4 * k, 17 * k, 8 * k, 0, 0, TAU); g.fill();
      g.strokeStyle = pelo; g.lineCap = 'round'; g.lineWidth = (perro ? 4.5 : 4) * k; g.beginPath(); g.moveTo(14 * k, c); g.quadraticCurveTo(6 * k, c + d * k, 3 * k, c - d * 2 * k); g.stroke();
      for (const [x, s] of [[17, -1], [17, 1], [34, -1], [34, 1]] as const) { g.fillStyle = perro ? '#d0924a' : '#fbf1d9'; g.beginPath(); g.ellipse((x + d * s * (x > 20 ? -1 : 1)) * k, c + s * 8 * k, 4 * k, 2.6 * k, 0, 0, TAU); g.fill(); }
      g.fillStyle = pelo; g.beginPath(); g.ellipse(26 * k, c, 15 * k, 8 * k, 0, 0, TAU); g.fill(); g.fillStyle = claro; g.beginPath(); g.ellipse(23 * k, c, 9 * k, 3 * k, 0, 0, TAU); g.fill();
      if (perro) caja(g, 37 * k, c - 6 * k, 3.4 * k, 12 * k, 1.5, '#c8352b');
      circulo(g, 44 * k, c, 7.4 * k, pelo);
      if (perro) { g.fillStyle = pelo; g.beginPath(); g.ellipse(51 * k, c, 5.4 * k, 4 * k, 0, 0, TAU); g.fill(); circulo(g, 55.5 * k, c, 2 * k, '#33241a'); g.fillStyle = claro; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(42 * k, c + s * 7.4 * k, 5 * k, 2.8 * k, s * 0.5, 0, TAU); g.fill(); } for (const s of [-1, 1]) circulo(g, 47.5 * k, c + s * 3 * k, 1.3 * k, '#33241a'); }
      else { for (const s of [-1, 1]) { g.fillStyle = pelo; g.beginPath(); g.moveTo(40 * k, c + s * 3 * k); g.lineTo(39 * k, c + s * 11 * k); g.lineTo(47 * k, c + s * 6 * k); g.fill(); circulo(g, 48 * k, c + s * 3.2 * k, 1.7 * k, '#a8d957'); } circulo(g, 51 * k, c, 1.7 * k, '#fbf1d9'); }
    });
    for (const paso of [0, 1]) {
      const d = paso ? 1 : -1;
      this.agregar(`gallo-${paso}`, 46, 30, (g) => {
        g.fillStyle = 'rgba(20,20,15,.32)'; g.beginPath(); g.ellipse(21, 19, 13, 7, 0, 0, TAU); g.fill(); g.lineCap = 'round'; g.lineWidth = 3.6;
        for (const [s, c] of [[-1, '#1f5c4c'], [1, '#17443c'], [0, '#2b7a5e']] as const) { g.strokeStyle = c; g.beginPath(); g.moveTo(13, 15); g.quadraticCurveTo(6, 15 + s * 4, 2.5, 15 + s * 8 + d * 0.8); g.stroke(); }
        g.fillStyle = '#a8432a'; g.beginPath(); g.ellipse(20, 15, 11.5, 7.6, 0, 0, TAU); g.fill(); g.fillStyle = '#7a2c1c'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(18, 15 + s * 4.6, 8, 2.8, s * -0.12, 0, TAU); g.fill(); }
        g.fillStyle = '#ef9a34'; g.beginPath(); g.ellipse(30 + d, 15, 7, 5.2, 0, 0, TAU); g.fill(); circulo(g, 34.5 + d * 1.6, 15, 4.6, '#ef9a34');
        g.fillStyle = '#f2b632'; g.beginPath(); g.moveTo(38 + d * 1.6, 12.6); g.lineTo(44 + d * 1.6, 15); g.lineTo(38 + d * 1.6, 17.4); g.fill(); for (let i = 0; i < 3; i++) circulo(g, 31.5 + i * 2.8 + d * 1.6, 15, 2, '#d8322a'); for (const s of [-1, 1]) circulo(g, 36.4 + d * 1.6, 15 + s * 3, 0.9, '#33241a');
      });
      this.agregar(`mula-${paso}`, 92, 48, (g) => {
        g.fillStyle = 'rgba(20,20,15,.32)'; g.beginPath(); g.ellipse(38, 29, 29, 13, 0, 0, TAU); g.fill();
        for (const [x, s] of [[19, -1], [19, 1], [52, -1], [52, 1]] as const) { g.fillStyle = '#33241a'; g.beginPath(); g.ellipse(x + d * s * (x > 30 ? -3.4 : 3.4), 24 + s * 9.5, 4.6, 3, 0, 0, TAU); g.fill(); }
        g.strokeStyle = '#6d4a30'; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, 24); g.lineTo(5, 24 + d * 2); g.stroke(); g.strokeStyle = '#33241a'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(5, 24 + d * 2); g.lineTo(3, 24 + d * 3.4); g.stroke();
        g.fillStyle = '#8a6040'; g.beginPath(); g.ellipse(36, 24, 25, 11, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(63, 24, 12, 6, 0, 0, TAU); g.fill(); caja(g, 52, 22.4, 18, 3.2, 1.6, '#33241a');
        caja(g, 24, 11, 22, 26, 3, '#c8352b'); caja(g, 27, 11, 2.4, 26, 0, '#f2b632'); caja(g, 41, 11, 2.4, 26, 0, '#f2b632'); for (const s of [-1, 1]) { caja(g, 25.5, 24 + s * 11 - 5.5, 19, 11, 5, '#d9bd86'); g.fillStyle = '#7a4a26'; g.beginPath(); g.ellipse(35, 24 + s * 11, 3.4, 2.3, 0, 0, TAU); g.fill(); }
        g.fillStyle = '#6d4a30'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(68, 24 + s * 8, 7, 2.7, s * -0.75 + Math.PI, 0, TAU); g.fill(); }
        g.fillStyle = '#8a6040'; g.beginPath(); g.ellipse(76, 24, 10, 5.6, 0, 0, TAU); g.fill(); g.fillStyle = '#e2cfae'; g.beginPath(); g.ellipse(84, 24, 4.6, 4.4, 0, 0, TAU); g.fill(); for (const s of [-1, 1]) { circulo(g, 74, 24 + s * 4, 1.4, '#33241a'); circulo(g, 86, 24 + s * 1.8, 0.8, '#33241a'); }
      });
    }
    for (const [n, pluma] of [[0, '#c8693a'], [1, '#fffaea']] as const) this.agregar(`gallina-${n}`, 28, 22, (g) => {
      g.fillStyle = 'rgba(20,20,15,.32)'; g.beginPath(); g.ellipse(13, 14, 10, 6, 0, 0, TAU); g.fill(); g.fillStyle = pluma; g.beginPath(); g.ellipse(12, 11, 9, 6.4, 0, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(5, 11); g.lineTo(0, 5); g.lineTo(0, 16); g.fill(); circulo(g, 20, 11, 4, pluma); circulo(g, 20, 8.6, 2, '#d5422f'); g.fillStyle = '#f2b632'; g.beginPath(); g.moveTo(23, 9); g.lineTo(28, 11); g.lineTo(23, 13); g.fill();
    });
  }

  private arboles() {
    const copa = (nombre: string, tonos: string[], semilla: number) => this.agregar(nombre, 128, 128, (g) => {
      circulo(g, 72, 78, 40, 'rgba(18,34,20,.32)');
      for (let capa = 0; capa < 3; capa++) for (let n = 0; n < 9; n++) {
        const a = n / 9 * TAU + capa, r = (2 - capa) * 13 + azar(n, capa, semilla) * 7;
        circulo(g, 62 + Math.cos(a) * r - capa * 3, 58 + Math.sin(a) * r - capa * 5, 18 - capa * 3 + azar(n, capa, semilla + 1) * 5, tonos[capa]!);
      }
      for (let n = 0; n < 26; n++) {
        const a = azar(n, 1, semilla) * TAU, r = azar(n, 2, semilla) * 34;
        circulo(g, 58 + Math.cos(a) * r, 52 + Math.sin(a) * r, 2.6, 'rgba(210,235,140,.28)');
      }
    });
    copa('arbol-1a', ['#1d5130', '#2d6d3a', '#47894a'], 11);
    copa('arbol-1b', ['#2a5a2c', '#417b36', '#659a45'], 23);
    this.agregar('arbol-1c', 128, 128, (g) => { // Guayacán florecido.
      circulo(g, 72, 78, 38, 'rgba(18,34,20,.32)');
      for (let n = 0; n < 60; n++) {
        const a = n * 2.4, r = Math.sqrt(n) * 4.6;
        circulo(g, 61 + Math.cos(a) * r, 57 + Math.sin(a) * r, 10, ['#d99a16', '#f0b92b', '#ffd95a'][n % 3]!);
      }
    });
    copa('arbol-5', ['#4c6b5a', '#8fae9c', '#d3e2d6'], 37); // Yarumo blanco.
    this.agregar('arbol-4', 128, 128, (g) => { // Eucalipto: copa angosta y azulada.
      circulo(g, 74, 82, 28, 'rgba(18,34,20,.32)');
      for (let capa = 0; capa < 3; capa++) for (let n = 0; n < 11; n++) { const a = n / 11 * TAU + capa * 0.5, r = 27 - capa * 9; g.save(); g.translate(62 + Math.cos(a) * r, 58 + Math.sin(a) * r); g.rotate(a); g.fillStyle = ['#2c5a55', '#47807a', '#7fb0a2'][capa]!; g.beginPath(); g.ellipse(0, 0, 14, 5, 0, 0, TAU); g.fill(); g.restore(); }
    });
    this.agregar('arbol-6', 128, 128, (g) => { // Frailejón: roseta plateada con flores.
      circulo(g, 68, 72, 26, 'rgba(18,34,20,.3)');
      for (let capa = 0; capa < 2; capa++) for (let n = 0; n < 14; n++) { g.save(); g.translate(62, 62); g.rotate(n / 14 * TAU + capa * 0.2); g.fillStyle = capa ? '#dfe6c4' : '#a3b184'; g.beginPath(); g.ellipse(20 - capa * 7, 0, 17 - capa * 5, 4.6, 0, 0, TAU); g.fill(); g.restore(); }
      for (let n = 0; n < 5; n++) circulo(g, 62 + Math.cos(n * TAU / 5) * 11, 62 + Math.sin(n * TAU / 5) * 11, 4, '#f2c832');
    });
    this.agregar('arbol-2', 128, 128, (g) => { // Palma.
      circulo(g, 76, 82, 28, 'rgba(18,34,20,.28)');
      for (let n = 0; n < 11; n++) {
        const a = n / 11 * TAU + 0.2;
        g.save(); g.translate(62, 58); g.rotate(a);
        g.fillStyle = n % 2 ? '#3f8a47' : '#2f7340';
        g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(28, -15, 50, 3); g.quadraticCurveTo(26, 5, 0, 4); g.fill();
        g.strokeStyle = 'rgba(200,230,150,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26, -7, 47, 2); g.stroke();
        g.restore();
      }
      circulo(g, 62, 58, 7, '#8b6a3c');
    });
    this.agregar('arbol-3', 128, 128, (g) => { // Guadua.
      circulo(g, 70, 78, 34, 'rgba(18,34,20,.3)');
      for (let n = 0; n < 46; n++) {
        const a = azar(n, 1, 31) * TAU, r = azar(n, 2, 31) * 38;
        g.save(); g.translate(62 + Math.cos(a) * r, 60 + Math.sin(a) * r); g.rotate(a + azar(n, 3, 31) - 0.5);
        g.fillStyle = ['#5f9440', '#79ab4b', '#93c05c', '#4d8238'][n % 4]!;
        g.beginPath(); g.ellipse(0, 0, 17, 3.6, 0, 0, TAU); g.fill(); g.restore();
      }
    });
  }

  private extras() {
    this.agregar('flecha', RES, RES, (g) => {
      g.fillStyle = '#fff7de'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(50, 32); g.lineTo(26, 14); g.lineTo(26, 50); g.closePath(); g.stroke(); g.fill();
    });
    this.agregar('blanco', 16, 16, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 16, 16); });
    this.agregar('brillo', 64, 12, (g) => {
      g.strokeStyle = 'rgba(235,250,245,.9)'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(5, 7); g.quadraticCurveTo(20, 2, 32, 6); g.quadraticCurveTo(46, 10, 58, 5); g.stroke();
    });
    this.agregar('nube', 256, 256, (g) => {
      for (const [x, y, r] of [[95, 130, 85], [150, 115, 95], [170, 160, 70], [105, 165, 65]] as const) {
        const d = g.createRadialGradient(x, y, 0, x, y, r);
        d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = d; g.fillRect(0, 0, 256, 256);
      }
    });
  }
}
