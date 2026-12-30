/** Todo lo que suena lo hace el juego en el momento: no hay grabaciones que bajar ni permisos de nadie. */
import { Banda, CANCIONES } from './musica';

export type Sonido = 'boton' | 'poner' | 'quitar' | 'girar' | 'venta' | 'mejora' | 'logro' | 'no' | 'guau' | 'miau' | 'muu' | 'coco' | 'glu';
const LLAVE = 'pachorio-sonido';
/** Cada cuánto puede repetirse, en segundos: al trazar veinte bandas no suenan veinte golpes. */
const CADA: Partial<Record<Sonido, number>> = { poner: 0.07, quitar: 0.07, girar: 0.08, venta: 4, boton: 0.05, no: 0.4, guau: 0.3, miau: 0.5, muu: 0.9, coco: 0.5, glu: 0.4 };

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

const HACE: Record<Sonido, () => void> = {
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
  muu: () => voz([125, 150, 155, 140, 105], [260, 420, 760, 620, 300], 1.15, 1),
  coco: () => { for (const t of [0, 0.13, 0.26]) voz([430, 560, 400], [1100, 1900, 1200], 0.075, 0.55, t); voz([470, 720, 690, 480], [1200, 2500, 2100, 1100], 0.27, 0.6, 0.4); },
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
export function otraCancion() { despertar(); if (!ctx) return; (banda ??= new Banda(ctx, musica)).pasar(); }
