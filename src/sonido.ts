/** Los efectos (`src/sonidos/`) y la música (`src/canciones/`), con su volumen. Mientras cargan, el juego sigue callado. */
import { abrirSonido, CANCIONES, Tocadiscos } from './musica';

export type Sonido = 'boton' | 'poner' | 'quitar' | 'girar' | 'venta' | 'mejora' | 'logro' | 'no' | 'guau' | 'miau' | 'muu' | 'coco' | 'glu' | 'pito' | 'quiebra' | 'caen' | 'moneda' | 'clic' | 'quiqui' | 'rebuzno' | 'olla' | 'nequi' | 'fuego' | 'tapa' | 'puerta' | 'postigo' | 'madera' | 'tela' | 'metal' | 'hojas' | 'motor' | 'brillo' | 'mecha' | 'gota' | 'lluvia' | 'latido' | 'canal' | 'muerde' | 'brindis';
const LLAVE = 'pachorio-sonido';
/** Cada cuánto puede repetirse, en segundos: al trazar veinte bandas no suenan veinte golpes. */
const CADA: Partial<Record<Sonido, number>> = { poner: 0.07, quitar: 0.07, girar: 0.08, venta: 4, boton: 0.05, no: 0.4, guau: 0.3, miau: 0.5, muu: 1.3, coco: 0.5, glu: 0.4, pito: 1.2, quiebra: 0.3, caen: 0.5, moneda: 0.4, clic: 0.1, quiqui: 2.1, rebuzno: 1.8, motor: 1, lluvia: 1, puerta: 0.6 };

let volumen = { efectos: 0.6, musica: 0.3 };
try { const v = JSON.parse(localStorage.getItem(LLAVE) ?? 'null') as Partial<typeof volumen> | null; for (const k of ['efectos', 'musica'] as const) if (typeof v?.[k] === 'number') volumen[k] = Math.max(0, Math.min(1, v[k])); } catch { /* Se queda con lo de siempre. */ }

/** Los que suenan a cada rato van pasito. */
const FUERZA: Partial<Record<Sonido, number>> = { boton: 0.35, girar: 0.32, quitar: 0.45, poner: 0.55, clic: 0.5, no: 0.6, muerde: 0.6, canal: 0.6, tela: 0.6 };
/** Lo que esperan para caer justo con el dibujo, en segundos. */
const ESPERA: Partial<Record<Sonido, number>> = { caen: 0.3 };
/** Los que se repiten seguido cambian un poquito de altura, para que no cansen. */
const VARIA: readonly Sonido[] = ['boton', 'girar', 'quitar', 'poner', 'guau', 'miau', 'coco', 'glu', 'muu'];
const grabados = new Map<string, AudioBuffer>();
async function traer(c: AudioContext) {
  try {
    const { GRABADOS } = await import('./grabados');
    await Promise.all(Object.entries(GRABADOS).map(async ([que, datos]) => { try { grabados.set(que, await abrirSonido(c, datos)); } catch { /* Ese no suena; los demás sí. */ } }));
  } catch { /* Sin efectos igual se juega. */ }
}
function reproducir(que: Sonido, b: AudioBuffer) {
  const c = ctx!, o = c.createBufferSource(), g = c.createGain();
  o.buffer = b; g.gain.value = FUERZA[que] ?? 1;
  if (VARIA.includes(que)) o.playbackRate.value = 0.96 + Math.random() * 0.08;
  o.connect(g).connect(efectos); o.start(c.currentTime + (ESPERA[que] ?? 0));
}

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
    setInterval(tocar, 250); void traer(ctx);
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

export function sonar(que: Sonido) {
  if (!ctx || ctx.state !== 'running' || !volumen.efectos) return;
  const t = ctx.currentTime;
  if (t - (ultimo.get(que) ?? -9) < (CADA[que] ?? 0)) return;
  const b = grabados.get(que); if (!b) return;
  ultimo.set(que, t); reproducir(que, b);
}

let tocadiscos: Tocadiscos | null = null;
function tocar() {
  if (!ctx || ctx.state !== 'running') return;
  if (!volumen.musica) { tocadiscos?.callar(); return; }
  void (tocadiscos ??= new Tocadiscos(ctx, musica)).seguir();
}
/** Lo que está sonando. */
export const suena = () => CANCIONES[tocadiscos?.cual ?? 0]!;
/** Si la música está puesta y se puede oír. */
export const hayMusica = () => volumen.musica > 0;
export function otraCancion() { despertar(); if (!ctx) return; (tocadiscos ??= new Tocadiscos(ctx, musica)).pasar(); }
