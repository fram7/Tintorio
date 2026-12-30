/** Todo lo que suena lo hace el juego en el momento: no hay grabaciones que bajar ni permisos de nadie. */
export type Sonido = 'boton' | 'poner' | 'quitar' | 'girar' | 'venta' | 'mejora' | 'logro' | 'no' | 'guau' | 'miau';
const LLAVE = 'pachorio-sonido';
/** Cada cuánto puede repetirse, en segundos: al trazar veinte bandas no suenan veinte golpes. */
const CADA: Partial<Record<Sonido, number>> = { poner: 0.07, quitar: 0.07, girar: 0.08, venta: 4, boton: 0.05, no: 0.4, guau: 0.3, miau: 0.5 };

let volumen = { efectos: 0.6, musica: 0.3 };
try { const v = JSON.parse(localStorage.getItem(LLAVE) ?? 'null') as Partial<typeof volumen> | null; for (const k of ['efectos', 'musica'] as const) if (typeof v?.[k] === 'number') volumen[k] = Math.max(0, Math.min(1, v[k])); } catch { /* Se queda con lo de siempre. */ }

let ctx: AudioContext | null = null, efectos!: GainNode, musica!: GainNode, siguiente = 0, compas = 0;
const ultimo = new Map<Sonido, number>(), cuerdas = new Map<number, AudioBuffer>();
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
};
export function sonar(que: Sonido) {
  if (!ctx || ctx.state !== 'running' || !volumen.efectos) return;
  const t = ctx.currentTime;
  if (t - (ultimo.get(que) ?? -9) < (CADA[que] ?? 0)) return;
  ultimo.set(que, t); HACE[que]();
}

// La música: un pasillo tranquilo en guitarra, compuesto aquí. La cuerda se hace pulsándola y dejándola apagar (Karplus-Strong).
function cuerda(nota: number): AudioBuffer {
  let b = cuerdas.get(nota);
  if (b) return b;
  const c = ctx!, r = c.sampleRate, hz = 440 * 2 ** ((nota - 69) / 12), n = Math.round(r / hz), largo = Math.floor(r * 2.2), d = new Float32Array(largo), anillo = new Float32Array(n);
  let antes = 0;
  for (let i = 0; i < n; i++) { antes = antes * 0.55 + (Math.random() * 2 - 1) * 0.45; anillo[i] = antes; }
  for (let i = 0; i < largo; i++) { const k = i % n, v = anillo[k]!; d[i] = v * Math.min(1, (largo - i) / (r * 0.2)); anillo[k] = (v + anillo[(k + 1) % n]!) * 0.4975; }
  b = c.createBuffer(1, largo, r); b.copyToChannel(d, 0); cuerdas.set(nota, b);
  return b;
}
function pulsar(nota: number, t: number, fuerza: number) {
  const s = ctx!.createBufferSource(), g = ctx!.createGain();
  s.buffer = cuerda(nota); g.gain.value = fuerza; s.connect(g).connect(musica); s.start(t);
}
/** Bajo y acorde de cada compás: la parte triste y la que abre. */
const RONDA = [[45, 57, 60, 64], [45, 57, 60, 64], [50, 57, 62, 65], [50, 57, 62, 65], [40, 56, 59, 64], [40, 56, 62, 64], [45, 57, 60, 64], [45, 57, 60, 64],
  [48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 57, 60, 65], [50, 57, 62, 65], [40, 56, 59, 64], [45, 57, 60, 64], [45, 57, 60, 64]] as const;
const CANTO = [[76, 0, 1, 72], [0, 74, 72, 71], [77, 0, 1, 74], [0, 76, 74, 72], [71, 0, 1, 74], [0, 72, 71, 68], [69, 0, 1, 1], [1, 1, 1, 1],
  [79, 0, 76, 0], [74, 0, 71, 0], [72, 0, 76, 0], [77, 0, 72, 0], [74, 0, 77, 74], [71, 0, 68, 0], [69, 0, 1, 1], [1, 1, 1, 1]] as const;
const PULSO = 0.56;
function tocar() {
  if (!ctx || ctx.state !== 'running' || !volumen.musica) { siguiente = 0; return; }
  if (siguiente < ctx.currentTime) siguiente = ctx.currentTime + 0.1;
  while (siguiente < ctx.currentTime + 0.8) {
    const i = compas % RONDA.length, vez = Math.floor(compas / RONDA.length), [bajo, a, b, c] = RONDA[i]!, t = siguiente;
    pulsar(bajo, t, 0.6);
    for (const [k, n] of [a, b, c].entries()) { pulsar(n, t + PULSO * 1.02 + k * 0.012, 0.2); pulsar(n, t + PULSO * 2 + k * 0.012, 0.17); }
    // Una vuelta canta y la otra solo acompaña, para que no canse.
    if (vez % 3 !== 2) CANTO[i]!.forEach((n, k) => { if (n > 1) pulsar(n - (vez % 3 === 1 ? 12 : 0), t + k * PULSO * 0.75, 0.36); });
    siguiente += PULSO * 3; compas++;
  }
}
