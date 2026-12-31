/** Todo lo que suena lo hace el juego en el momento: no hay grabaciones que bajar ni permisos de nadie. */
import { Banda, CANCIONES } from './musica';

export type Sonido = 'boton' | 'poner' | 'quitar' | 'girar' | 'venta' | 'mejora' | 'logro' | 'no' | 'guau' | 'miau' | 'muu' | 'coco' | 'glu' | 'pito' | 'quiebra' | 'caen' | 'moneda' | 'clic' | 'quiqui' | 'rebuzno' | 'olla' | 'nequi' | 'fuego' | 'tapa' | 'puerta' | 'postigo' | 'madera' | 'tela' | 'metal' | 'hojas' | 'motor' | 'brillo' | 'mecha' | 'gota' | 'lluvia' | 'latido' | 'canal' | 'muerde' | 'brindis';
const LLAVE = 'pachorio-sonido';
/** Cada cuánto puede repetirse, en segundos: al trazar veinte bandas no suenan veinte golpes. */
const CADA: Partial<Record<Sonido, number>> = { poner: 0.07, quitar: 0.07, girar: 0.08, venta: 4, boton: 0.05, no: 0.4, guau: 0.3, miau: 0.5, muu: 0.9, coco: 0.5, glu: 0.4, pito: 1.2, quiebra: 0.3, caen: 0.5, moneda: 0.4, clic: 0.1, quiqui: 1.6, rebuzno: 1.8, motor: 1, lluvia: 1, puerta: 0.6 };

let volumen = { efectos: 0.6, musica: 0.3 };
try { const v = JSON.parse(localStorage.getItem(LLAVE) ?? 'null') as Partial<typeof volumen> | null; for (const k of ['efectos', 'musica'] as const) if (typeof v?.[k] === 'number') volumen[k] = Math.max(0, Math.min(1, v[k])); } catch { /* Se queda con lo de siempre. */ }

let ctx: AudioContext | null = null, efectos!: GainNode, musica!: GainNode;
const ultimo = new Map<Sonido, number>();
/** El oído no oye en línea recta: a la mitad de la barra suena a la mitad. */
const curva = (v: number) => v * v;

/** El navegador solo deja sonar después de un toque. */
export function despertar() {
  if (!ctx) {
    if (!volumen.efectos && !volumen.musica) return;
    if (typeof AudioContext === 'undefined') return;
    ctx = new AudioContext();
    const techo = ctx.createDynamicsCompressor(); techo.connect(ctx.destination);
    efectos = ctx.createGain(); musica = ctx.createGain(); efectos.connect(techo); musica.connect(techo);
    efectos.gain.value = curva(volumen.efectos); musica.gain.value = curva(volumen.musica);
    setInterval(tocar, 250);
  }
  if (ctx.state === 'suspended' && !document.hidden) void ctx.resume();
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx?.suspend(); else if (ctx) void ctx.resume(); });

export const volumenDe = (que: keyof typeof volumen) => volumen[que];
export function ponerVolumen(que: keyof typeof volumen, v: number) {
  volumen = { ...volumen, [que]: v };
  try { localStorage.setItem(LLAVE, JSON.stringify(volumen)); } catch { /* Sin guardado igual suena. */ }
  despertar();
  if (ctx) (que === 'efectos' ? efectos : musica).gain.setTargetAtTime(curva(v), ctx.currentTime, 0.05);
}

/** Un tono que cambia de altura y se apaga. */
function tono(de: number, a: number, dura: number, fuerza: number, onda: OscillatorType = 'sine', cuando = 0) {
  const c = ctx!, t = c.currentTime + cuando, o = c.createOscillator(), g = c.createGain();
  o.type = onda; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(a, t + dura);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(efectos); o.start(t); o.stop(t + dura + 0.02);
}
/** Voz de animal: una sierra que pasa por una boca que se abre y se cierra. */
function voz(alturas: readonly number[], boca: readonly number[], dura: number, fuerza: number, cuando = 0) {
  const c = ctx!, t = c.currentTime + cuando, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2.2;
  o.frequency.setValueCurveAtTime(new Float32Array(alturas), t, dura); f.frequency.setValueCurveAtTime(new Float32Array(boca), t, dura);
  g.gain.setValueCurveAtTime(new Float32Array([0, fuerza, fuerza * 0.9, fuerza * 0.5, 0]), t, dura);
  o.connect(f).connect(g).connect(efectos); o.start(t); o.stop(t + dura + 0.02);
}

/** Un soplo de ruido que pasa por un filtro: fuego, tela, hojas o lluvia. */
let ruido: AudioBuffer | null = null;
function soplo(de: number, a: number, dura: number, fuerza: number, cuando = 0, q = 0.8) {
  const c = ctx!, t = c.currentTime + cuando;
  if (!ruido) { ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const o = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); o.buffer = ruido; o.loop = true; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dura);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + Math.min(0.05, dura * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(f).connect(g).connect(efectos); o.start(t, Math.random() * 0.5); o.stop(t + dura + 0.02);
}
const HACE: Record<Sonido, () => void> = {
  fuego: () => { soplo(300, 900, 0.5, 0.7); [0.08, 0.17, 0.3, 0.38].forEach((t) => soplo(3200, 2400, 0.03, 0.6, t, 2)); },
  tapa: () => { [0, 0.09, 0.17, 0.23, 0.28].forEach((t, k) => { tono(1450 - k * 60, 1300, 0.07, 0.16 - k * 0.02, 'triangle', t); tono(2310, 2200, 0.05, 0.07, 'sine', t); }); soplo(5200, 6500, 0.4, 0.16, 0.05); },
  // La válvula de la olla a presión, y el aviso de que llegó plata.
  olla: () => { soplo(5200, 7000, 0.95, 0.5); for (let k = 0; k < 7; k++) tono(2300 + (k % 2) * 90, 2380, 0.12, 0.07, 'sine', k * 0.13); },
  nequi: () => { tono(880, 880, 0.28, 0.26, 'triangle'); tono(1320, 1320, 0.42, 0.24, 'triangle', 0.12); tono(1760, 1760, 0.5, 0.12, 'sine', 0.24); },
  puerta: () => { [0, 0.14].forEach((t) => { tono(180, 95, 0.08, 0.5, 'triangle', t); soplo(700, 400, 0.04, 0.4, t); }); voz([210, 260, 240, 330, 290], [900, 1300, 1000, 1600, 1100], 0.5, 0.16, 0.42); },
  postigo: () => { voz([300, 360, 330], [1100, 1500, 1200], 0.22, 0.12); tono(150, 80, 0.09, 0.55, 'triangle', 0.27); soplo(900, 500, 0.05, 0.45, 0.27); },
  madera: () => { tono(260, 140, 0.07, 0.42, 'triangle'); soplo(900, 600, 0.04, 0.3); tono(220, 120, 0.07, 0.25, 'triangle', 0.13); },
  tela: () => { soplo(500, 260, 0.22, 0.75); soplo(1400, 700, 0.12, 0.2, 0.04); },
  metal: () => { [1870, 2790, 4120].forEach((n, k) => tono(n, n * 0.995, 0.5 - k * 0.12, 0.13 - k * 0.03, 'sine')); tono(900, 500, 0.03, 0.25, 'triangle'); },
  hojas: () => [0, 0.12, 0.26].forEach((t) => soplo(3600, 2600, 0.16, 0.34, t)),
  motor: () => { for (let k = 0; k < 16; k++) tono(70 + k * 6, 46 + k * 4, 0.07, 0.36, 'sawtooth', k * (0.085 - k * 0.002)); },
  brillo: () => [1320, 1760, 2217, 2637].forEach((n, k) => tono(n, n, 0.35, 0.12, 'sine', k * 0.07)),
  mecha: () => { soplo(900, 180, 0.35, 1.6); tono(160, 45, 0.3, 0.8); },
  gota: () => { tono(420, 1100, 0.07, 0.3); tono(360, 900, 0.06, 0.2, 'sine', 0.16); tono(500, 1300, 0.06, 0.2, 'sine', 0.27); },
  lluvia: () => soplo(5200, 4200, 1.3, 0.3, 0, 0.5),
  latido: () => [0, 0.5].forEach((t) => { tono(78, 50, 0.13, 0.8, 'sine', t); tono(66, 44, 0.15, 0.6, 'sine', t + 0.17); }),
  canal: () => { tono(900, 420, 0.03, 0.3, 'square'); soplo(3000, 4200, 0.22, 0.24, 0.03); },
  muerde: () => [0, 0.16, 0.3].forEach((t) => soplo(1700, 1100, 0.06, 0.55, t, 1.4)),
  brindis: () => { tono(2480, 2470, 0.6, 0.16); tono(3310, 3300, 0.45, 0.1, 'sine', 0.01); tono(1200, 700, 0.03, 0.2, 'triangle'); },
  boton: () => tono(620, 480, 0.05, 0.12, 'triangle'),
  poner: () => { tono(190, 90, 0.11, 0.5); tono(900, 300, 0.03, 0.12, 'triangle'); },
  quitar: () => { tono(240, 420, 0.09, 0.3, 'triangle'); },
  girar: () => { tono(520, 700, 0.05, 0.18, 'triangle'); },
  venta: () => { tono(1320, 1310, 0.18, 0.22); tono(1760, 1750, 0.35, 0.22, 'sine', 0.08); },
  mejora: () => [392, 523, 659].forEach((n, k) => tono(n, n, 0.22, 0.24, 'triangle', k * 0.07)),
  logro: () => [523, 659, 784, 1047].forEach((n, k) => tono(n, n, 0.4, 0.24, 'triangle', k * 0.1)),
  no: () => tono(170, 120, 0.16, 0.3, 'triangle'),
  guau: () => [0, 0.2].forEach((t) => voz([240, 430, 330, 190], [500, 1300, 900, 400], 0.14, 0.9, t)),
  miau: () => voz([520, 760, 800, 700, 480], [900, 2100, 1700, 1100, 600], 0.62, 0.6),
  quiqui: () => { for (const [t, d, n] of [[0, 0.13, 620], [0.17, 0.11, 760], [0.31, 0.15, 700]] as const) voz([n * 0.85, n, n * 0.92], [1300, 2300, 1500], d, 0.6, t); voz([740, 960, 930, 800, 520], [1500, 2700, 2500, 1900, 900], 0.75, 0.65, 0.5); },
  rebuzno: () => { for (const t of [0, 0.62]) { voz([520, 640, 600], [1500, 2300, 1700], 0.24, 0.6, t); voz([230, 205, 170, 140], [800, 1100, 800, 420], 0.36, 1, t + 0.25); } },
  muu: () => voz([125, 150, 155, 140, 105], [260, 420, 760, 620, 300], 1.15, 1),
  coco: () => { for (const t of [0, 0.13, 0.26]) voz([430, 560, 400], [1100, 1900, 1200], 0.075, 0.55, t); voz([470, 720, 690, 480], [1200, 2500, 2100, 1100], 0.27, 0.6, 0.4); },
  // Dos cornetas que no afinan del todo, y el motor que queda prendido.
  pito: () => { for (const [t, d] of [[0, 0.13], [0.2, 0.42]] as const) for (const n of [370, 466]) voz([n, n, n * 0.985], [950, 1250, 900], d, 0.55, t); for (let k = 0; k < 7; k++) tono(82, 48, 0.07, 0.34, 'triangle', 0.72 + k * 0.095); },
  quiebra: () => { tono(210, 70, 0.12, 0.5, 'triangle'); [2900, 2150, 3400, 1750, 2600, 1400].forEach((n, k) => tono(n, n * 0.82, 0.09, 0.2, 'triangle', 0.02 + k * 0.045)); },
  caen: () => { for (let k = 0; k < 9; k++) tono(190 - k * 5, 85, 0.09, 0.36, 'sine', 0.36 + k * 0.05); },
  moneda: () => { tono(1980, 1970, 0.3, 0.22); tono(2640, 2630, 0.35, 0.14, 'sine', 0.06); tono(320, 900, 0.1, 0.34, 'sine', 0.78); tono(480, 1150, 0.08, 0.2, 'sine', 0.88); },
  clic: () => { tono(1300, 600, 0.03, 0.3, 'triangle'); tono(700, 420, 0.04, 0.2, 'triangle', 0.05); },
  glu: () => [0, 0.13, 0.24].forEach((t, k) => tono(240 + k * 60, 620 + k * 90, 0.09, 0.3, 'sine', t)),
};
export function sonar(que: Sonido) {
  if (!ctx || ctx.state !== 'running' || !volumen.efectos) return;
  const t = ctx.currentTime;
  if (t - (ultimo.get(que) ?? -9) < (CADA[que] ?? 0)) return;
  ultimo.set(que, t); HACE[que]();
}

// La música la toca la banda, canción tras canción.
let banda: Banda | null = null;
function tocar() {
  if (!ctx || ctx.state !== 'running') return;
  if (!volumen.musica) { banda?.callar(); return; }
  (banda ??= new Banda(ctx, musica)).seguir();
}
/** Lo que está sonando. */
export const suena = () => CANCIONES[banda?.cual ?? 0]!;
/** Si la música está puesta y se puede oír. */
export const hayMusica = () => volumen.musica > 0;
export function otraCancion() { despertar(); if (!ctx) return; (banda ??= new Banda(ctx, musica)).pasar(); }
