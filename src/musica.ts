/** Cinco canciones propias en ritmos colombianos. Se tocan en el momento, con instrumentos hechos aquí: no hay grabaciones ni melodías de nadie. */
type Voz = 'clarinete' | 'trompeta' | 'gaita' | 'acordeon' | 'marimba' | 'guitarra';
type Golpe = 'bombo' | 'tambor' | 'palma' | 'raspa' | 'maraca' | 'platillo';
interface Parte { acordes: string; canto: readonly string[] }
export interface Cancion {
  nombre: string; ritmo: string;
  /** Para que todas suenen igual de duro. */
  fuerza: number;
  /** Pulsos por minuto y corcheas por compás: 8 en los de a cuatro, 6 en los de a tres. */
  tempo: number; corcheas: 6 | 8;
  /** Las notas de su escala, para la segunda voz. */
  escala: readonly number[];
  voces: readonly [Voz, Voz];
  /** Un golpe por letra; en los de a cuatro van dos letras por corchea. */
  golpes: Partial<Record<Golpe, string>>;
  /** Corchea y grado del acorde: 1 es la raíz; 8, la raíz de arriba. */
  bajo: readonly (readonly [corchea: number, grado: 1 | 3 | 5 | 8, dura: number])[];
  acompana: { voz: Voz; en: readonly number[] };
  a: Parte; b: Parte;
}
const MAYOR = [0, 2, 4, 5, 7, 9, 11], MENOR = [0, 2, 3, 5, 7, 8, 11];
const en = (tono: number, modo: readonly number[]) => modo.map((n) => (n + tono) % 12);

// En el canto cada palabra es una corchea: una nota, `.` si sigue sonando y `-` si calla.
export const CANCIONES: readonly Cancion[] = [
  {
    nombre: 'Porro del Despacho', ritmo: 'Porro', fuerza: 0.8, tempo: 118, corcheas: 8, escala: en(7, MAYOR), voces: ['clarinete', 'trompeta'],
    golpes: { bombo: 'x.......x...x...', platillo: '..x...x...x...x.', palma: '....x.......x.x.', raspa: 'x.xxx.xxx.xxx.xx' },
    bajo: [[0, 1, 3], [4, 5, 2], [6, 3, 2]], acompana: { voz: 'trompeta', en: [3, 7] },
    a: { acordes: 'G G D7 D7 D7 D7 G G', canto: ['- D5 G5 B5 . D6 . B5', 'A5 B5 G5 . D5 . . .', '- D5 F#5 A5 . C6 . A5', 'B5 A5 F#5 . D5 . . .', '- A5 . C6 . A5 F#5 A5', 'C6 . A5 . F#5 . D5 .', '- B5 . D6 . B5 A5 B5', 'G5 . . . - - - -'] },
    b: { acordes: 'C C G G D7 D7 G G', canto: ['E5 . G5 . C6 . . .', '- E6 D6 C6 B5 C6 G5 .', 'D5 . G5 . B5 . . .', '- D6 C6 B5 A5 B5 G5 .', 'F#5 . A5 . C6 . . .', '- C6 B5 A5 G5 A5 F#5 .', 'G5 . B5 . D6 . B5 .', 'G5 . . . G5 . - -'] },
  },
  {
    nombre: 'Cumbia de la cereza', ritmo: 'Cumbia', fuerza: 0.71, tempo: 98, corcheas: 8, escala: en(9, MENOR), voces: ['gaita', 'acordeon'],
    golpes: { bombo: 'x.....x...x.x...', palma: '..x...x...x...x.', tambor: 'x..x..x.x..x..xx', maraca: 'x.xxx.xxx.xxx.xx' },
    bajo: [[0, 1, 4], [4, 5, 2], [6, 8, 2]], acompana: { voz: 'guitarra', en: [1, 3, 5, 7] },
    a: { acordes: 'Am Am E7 E7 E7 E7 Am Am', canto: ['- E5 A5 . A5 . B5 C6', 'B5 . A5 . E5 . . .', '- E5 G#5 . G#5 . A5 B5', 'A5 . G#5 . E5 . . .', '- B5 . D6 . B5 . G#5', 'B5 . G#5 . E5 . F5 .', 'E5 . A5 . C6 . B5 .', 'A5 . . . - - - -'] },
    b: { acordes: 'Dm Dm Am Am E7 E7 Am Am', canto: ['- D5 F5 A5 . D6 . C6', 'A5 . F5 . D5 . . .', '- C5 E5 A5 . C6 . B5', 'A5 . E5 . C5 . . .', '- B4 E5 G#5 . B5 . A5', 'G#5 . E5 . D5 . B4 .', 'C5 . E5 . A5 . G#5 .', 'A5 . . . - - - -'] },
  },
  {
    nombre: 'Paseo de la trocha', ritmo: 'Paseo vallenato', fuerza: 0.85, tempo: 126, corcheas: 8, escala: en(2, MAYOR), voces: ['acordeon', 'acordeon'],
    golpes: { tambor: 'x..xx.x.x..xx.xx', bombo: 'x.......x...x...', raspa: 'x.xxx.xxx.xxx.xx' },
    bajo: [[0, 1, 3], [3, 5, 1], [4, 1, 2], [6, 5, 2]], acompana: { voz: 'guitarra', en: [1, 3, 5, 7] },
    a: { acordes: 'D D A7 A7 A7 A7 D D', canto: ['F#5 F#5 F#5 G5 . F#5 . E5', 'D5 . F#5 . A5 . . .', 'G5 G5 G5 A5 . G5 . F#5', 'E5 . C#5 . E5 . . .', 'E5 E5 G5 B5 . A5 . G5', 'E5 . G5 . E5 . C#5 .', 'D5 . F#5 . A5 . G5 .', 'F#5 . D5 . D5 . - -'] },
    b: { acordes: 'G G D D A7 A7 D D', canto: ['B5 . . A5 B5 . D6 .', 'B5 . G5 . - - - -', 'A5 . . G5 A5 . F#5 .', 'A5 . D5 . - - - -', 'G5 . . F#5 G5 . A5 .', 'E5 . C#5 . E5 . G5 .', 'F#5 . A5 . F#5 . E5 .', 'D5 . . . - - - -'] },
  },
  {
    nombre: 'Currulao del guadual', ritmo: 'Currulao', fuerza: 0.64, tempo: 108, corcheas: 6, escala: en(4, MENOR), voces: ['marimba', 'marimba'],
    golpes: { bombo: 'x..xx.', tambor: 'x.xx.x', maraca: 'xxxxxx' },
    bajo: [[0, 1, 2], [3, 5, 3]], acompana: { voz: 'marimba', en: [1, 2, 4, 5] },
    a: { acordes: 'Em Em B7 B7 B7 B7 Em Em', canto: ['E5 . B4 G4 . B4', 'E5 . G5 F#5 E5 .', 'D#5 . B4 F#4 . B4', 'D#5 . F#5 E5 D#5 .', 'F#5 . D#5 B4 . D#5', 'A5 . F#5 D#5 . B4', 'G5 . E5 B4 . G4', 'E4 . . E5 . .'] },
    b: { acordes: 'Am Am Em Em B7 B7 Em Em', canto: ['A4 C5 E5 A5 . E5', 'C5 . E5 C5 A4 .', 'G4 B4 E5 G5 . E5', 'B4 . E5 B4 G4 .', 'F#4 B4 D#5 F#5 . D#5', 'A4 . D#5 B4 F#4 .', 'G4 . B4 E5 . F#5', 'E5 . . - - -'] },
  },
  {
    nombre: 'Pasillo de la tarde', ritmo: 'Pasillo', fuerza: 1.58, tempo: 108, corcheas: 6, escala: en(9, MENOR), voces: ['guitarra', 'guitarra'],
    golpes: {},
    bajo: [[0, 1, 3]], acompana: { voz: 'guitarra', en: [2, 3, 4] },
    a: { acordes: 'Am Am Dm Dm E7 E7 Am Am', canto: ['E5 . . . C5 .', '- D5 C5 B4 A4 .', 'F5 . . . D5 .', '- E5 D5 C5 A4 .', 'B4 . . . D5 .', '- C5 B4 G#4 E4 .', 'A4 . . . . .', '- - - - - -'] },
    b: { acordes: 'C G Am F Dm E7 Am Am', canto: ['G5 . . . E5 .', 'D5 . . . B4 .', 'C5 . . . E5 .', 'F5 . . . C5 .', 'D5 . F5 . D5 .', 'B4 . . . G#4 .', 'A4 . . . . .', '- - - - - -'] },
  },
];

const LETRA: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** «F#5» en número: el La de afinar es el 69. */
export const altura = (n: string) => 12 * (Number(n.at(-1)) + 1) + LETRA[n[0]!]! + (n[1] === '#' ? 1 : 0);
/** Raíz, tercera, quinta y, si la tiene, séptima. */
export const notasDe = (acorde: string): number[] => {
  const r = LETRA[acorde[0]!]! + (acorde[1] === '#' ? 1 : 0);
  return [0, acorde.includes('m') ? 3 : 4, 7, ...(acorde.endsWith('7') ? [10] : [])].map((n) => (r + n) % 12);
};
/** La segunda voz: dos grados más abajo en la escala. */
const tercera = (nota: number, escala: readonly number[]) => { let n = nota, van = 0; while (van < 2) if (escala.includes(--n % 12)) van++; return n; };
/** Entrada, dos vueltas y el final. */
const FORMA = ['entra', 'a', 'a', 'b', 'b', 'a', 'a', 'b', 'b', 'a'] as const;
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

export class Banda {
  cual = 0;
  private parte = 0; private compas = 0; private cuando = 0;
  private salida: GainNode;
  private readonly ruido: AudioBuffer;
  private readonly cuerdas = new Map<number, AudioBuffer>();
  constructor(private readonly ctx: BaseAudioContext, private readonly fin: AudioNode) {
    this.salida = this.abrir();
    this.ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  private abrir() { const g = this.ctx.createGain(); g.gain.value = CANCIONES[this.cual]!.fuerza; g.connect(this.fin); return g; }
  /** Corta lo que ya estaba programado, sin chasquido. */
  callar() { if (!this.cuando) return; const vieja = this.salida; vieja.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04); setTimeout(() => vieja.disconnect(), 400); this.salida = this.abrir(); this.cuando = 0; }
  pasar() { this.callar(); this.cual = (this.cual + 1) % CANCIONES.length; this.salida = this.abrir(); this.parte = this.compas = 0; this.seguir(); }
  /** Deja listo lo que viene en el próximo segundo. */
  seguir(hasta = 0.9) {
    if (this.cuando < this.ctx.currentTime) this.cuando = this.ctx.currentTime + 0.12;
    while (this.cuando < this.ctx.currentTime + hasta) this.cuando = this.tocarCompas(this.cuando);
  }
  /** Toca un compás y dice cuándo empieza el otro. */
  tocarCompas(t: number): number {
    const c = CANCIONES[this.cual]!, forma = FORMA[this.parte]!, p = forma === 'b' ? c.b : c.a, entrada = forma === 'entra', n = entrada ? 2 : p.canto.length;
    // En el de a cuatro el pulso son dos corcheas; en currulao, tres, y en pasillo, dos.
    const corchea = 60 / c.tempo / (c.ritmo === 'Currulao' ? 3 : 2), i = this.compas, acorde = notasDe(p.acordes.split(' ')[i]!), segunda = this.parte > 4, ultimo = this.parte === FORMA.length - 1 && i === n - 1;
    for (const [golpe, dibujo] of Object.entries(c.golpes) as [Golpe, string][]) {
      const paso = corchea * c.corcheas / dibujo.length;
      if (!ultimo) [...dibujo].forEach((x, k) => { if (x === 'x') this.pegar(golpe, t + k * paso, k * paso % (corchea * (c.corcheas === 8 ? 2 : 3)) < 0.001 ? 1 : 0.62); });
      else this.pegar(golpe, t, 1);
    }
    const raiz = 36 + acorde[0]! + (acorde[0]! < 4 ? 12 : 0);
    for (const [k, grado, dura] of c.bajo) if (!ultimo || !k) this.bajo(raiz + (grado === 1 ? 0 : grado === 8 ? 12 : (acorde[grado === 3 ? 1 : 2]! - acorde[0]! + 12) % 12), t + k * corchea, dura * corchea * (ultimo ? 2 : 1));
    if (!ultimo) for (const [j, k] of c.acompana.en.entries()) {
      const de = c.acompana.voz === 'marimba' ? [acorde[[2, 0, 2, 1][j]!]!] : acorde.slice(0, 3);
      for (const [m, x] of de.entries()) this.nota(c.acompana.voz, 52 + (x - 4 + 12) % 12, t + k * corchea + (c.acompana.voz === 'guitarra' ? m * 0.011 : 0), corchea * 0.7, c.acompana.voz === 'trompeta' ? 0.09 : c.acompana.voz === 'marimba' ? 0.3 : 0.15);
    }
    if (!entrada) {
      const voz = c.voces[forma === 'b' ? 1 : 0], ve = p.canto[i]!.split(' ');
      ve.forEach((x, k) => {
        if (x === '.' || x === '-') return;
        let dura = 1; while (ve[k + dura] === '.') dura++;
        const alto = altura(x), cuando = t + k * corchea, largo = dura * corchea * 0.94;
        this.nota(voz, alto, cuando, largo, 0.5);
        // La segunda vuelta va a dos voces.
        if (segunda || (voz === 'acordeon' && forma === 'b')) this.nota(voz, tercera(alto, c.escala), cuando + 0.006, largo, 0.26);
      });
    }
    this.compas++;
    let sigue = t + corchea * c.corcheas;
    if (this.compas >= n) { this.compas = 0; if (++this.parte >= FORMA.length) { this.parte = 0; this.cual = (this.cual + 1) % CANCIONES.length; this.salida = this.abrir(); sigue += 3; } }
    return sigue;
  }

  private salir(t: number, sube: number, fuerza: number, dura: number, baja: number) {
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fuerza, t + sube); g.gain.setValueAtTime(fuerza, t + Math.max(sube, dura - baja)); g.gain.exponentialRampToValueAtTime(0.0004, t + dura + baja * 0.5); g.gain.linearRampToValueAtTime(0, t + dura + baja * 0.5 + 0.01);
    g.connect(this.salida); return g;
  }
  private oscila(onda: OscillatorType, f: number, t: number, dura: number, a: AudioNode, desvio = 0) { const o = this.ctx.createOscillator(); o.type = onda; o.frequency.setValueAtTime(f, t); o.detune.value = desvio; o.connect(a); o.start(t); o.stop(t + dura); return o; }
  private filtro(tipo: BiquadFilterType, f: number, a: AudioNode, q = 0.7) { const b = this.ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; b.connect(a); return b; }
  /** Las notas largas de viento tiemblan un poco al final. */
  private vibra(os: readonly OscillatorNode[], t: number, dura: number, cuanto: number) {
    if (dura < 0.35) return;
    const l = this.ctx.createOscillator(), g = this.ctx.createGain(); l.frequency.value = 5.4; g.gain.setValueAtTime(0, t + 0.15); g.gain.linearRampToValueAtTime(cuanto, t + dura);
    l.connect(g); for (const o of os) g.connect(o.detune); l.start(t); l.stop(t + dura + 0.2);
  }
  private nota(voz: Voz, n: number, t: number, dura: number, fuerza: number) {
    const f = hz(n), fin = dura + 0.12;
    if (voz === 'guitarra') { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.cuerda(n); g.gain.value = fuerza * 0.85; s.connect(g).connect(this.salida); s.start(t); }
    else if (voz === 'marimba') {
      // Tabla de chonta: un golpe seco y el armónico alto que se apaga enseguida.
      for (const [veces, parte, cola] of [[1, 1, 0.55], [3.93, 0.28, 0.12], [9.2, 0.1, 0.05]] as const) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fuerza * parte, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0004, t + cola); g.connect(this.salida); this.oscila('sine', f * veces, t, cola + 0.02, g); }
    } else if (voz === 'clarinete') { const g = this.salir(t, 0.025, fuerza * 0.34, dura, 0.05), p = this.filtro('lowpass', f * 4.2, g); this.vibra([this.oscila('square', f, t, fin, p)], t, dura, 14); }
    else if (voz === 'gaita') {
      const g = this.salir(t, 0.035, fuerza * 0.6, dura, 0.06); this.vibra([this.oscila('triangle', f, t, fin, g), this.oscila('sine', f * 2, t, fin, this.apaga(0.22, g))], t, dura, 22);
      this.soplo(t, dura, f * 2, 0.07 * fuerza);
    } else if (voz === 'acordeon') { const g = this.salir(t, 0.018, fuerza * 0.2, dura, 0.04), p = this.filtro('lowpass', 3600, this.filtro('peaking', 1500, g, 1)); this.oscila('sawtooth', f, t, fin, p, -7); this.oscila('sawtooth', f, t, fin, p, 7); this.oscila('square', f * 2, t, fin, this.apaga(0.25, p)); }
    else { const g = this.salir(t, 0.03, fuerza * 0.36, dura, 0.05), p = this.filtro('lowpass', f * 2, g); p.frequency.setValueAtTime(f * 1.5, t); p.frequency.linearRampToValueAtTime(f * 5, t + 0.05); p.frequency.linearRampToValueAtTime(f * 3, t + dura); this.vibra([this.oscila('sawtooth', f, t, fin, p, -3), this.oscila('sawtooth', f, t, fin, p, 4)], t, dura, 12); }
  }
  private apaga(cuanto: number, a: AudioNode) { const g = this.ctx.createGain(); g.gain.value = cuanto; g.connect(a); return g; }
  private soplo(t: number, dura: number, f: number, fuerza: number) { const s = this.ctx.createBufferSource(); s.buffer = this.ruido; s.connect(this.filtro('bandpass', f, this.salir(t, 0.02, fuerza, dura, 0.05), 3)); s.start(t, Math.random() * 0.4, dura + 0.1); }
  private bajo(n: number, t: number, dura: number) {
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.62, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0004, t + dura + 0.12); g.connect(this.salida);
    this.oscila('triangle', hz(n), t, dura + 0.14, g); this.oscila('sine', hz(n + 12), t, dura + 0.14, this.apaga(0.35, g)); // El celular no suena tan grave: la octava lo deja oír.
  }
  private pegar(que: Golpe, t: number, fuerte: number) {
    const golpe = (de: number, a: number, dura: number, fuerza: number) => { const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fuerza * fuerte, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0004, t + dura); g.connect(this.salida); this.oscila('sine', de, t, dura + 0.02, g).frequency.exponentialRampToValueAtTime(a, t + dura * 0.6); };
    const roce = (tipo: BiquadFilterType, f: number, dura: number, fuerza: number, q = 0.7) => { const g = this.ctx.createGain(), s = this.ctx.createBufferSource(); g.gain.setValueAtTime(fuerza * fuerte, t); g.gain.exponentialRampToValueAtTime(0.0004, t + dura); g.connect(this.salida); s.buffer = this.ruido; s.connect(this.filtro(tipo, f, g, q)); s.start(t, Math.random() * 0.6, dura + 0.02); };
    if (que === 'bombo') { golpe(120, 52, 0.26, 0.75); roce('lowpass', 700, 0.03, 0.25); }
    else if (que === 'tambor') { golpe(fuerte === 1 ? 250 : 330, fuerte === 1 ? 170 : 260, 0.13, 0.32); roce('bandpass', 1500, 0.03, 0.2); }
    else if (que === 'palma') { golpe(420, 360, 0.07, 0.24); roce('bandpass', 2100, 0.045, 0.22); }
    else if (que === 'raspa') roce('bandpass', 5200, 0.055, 0.17, 1.6);
    else if (que === 'maraca') roce('highpass', 6500, 0.045, 0.11);
    else roce('highpass', 7500, 0.16, 0.1);
  }
  /** Una cuerda pulsada que se va apagando (Karplus-Strong). */
  private cuerda(nota: number): AudioBuffer {
    let b = this.cuerdas.get(nota);
    if (b) return b;
    const r = this.ctx.sampleRate, n = Math.round(r / hz(nota)), largo = Math.floor(r * 1.8), d = new Float32Array(largo), anillo = new Float32Array(n);
    let antes = 0;
    for (let i = 0; i < n; i++) { antes = antes * 0.55 + (Math.random() * 2 - 1) * 0.45; anillo[i] = antes; }
    for (let i = 0; i < largo; i++) { const k = i % n, v = anillo[k]!; d[i] = v * Math.min(1, (largo - i) / (r * 0.2)); anillo[k] = (v + anillo[(k + 1) % n]!) * 0.4975; }
    b = this.ctx.createBuffer(1, largo, r); b.copyToChannel(d, 0); this.cuerdas.set(nota, b);
    return b;
  }
}
