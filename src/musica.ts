/** Cinco canciones instrumentales en ritmos colombianos, hechas con ElevenLabs para el juego. Van rotando; cada una se baja solo cuando le toca. */
export interface Cancion { id: string; nombre: string; ritmo: string }
export const CANCIONES: readonly Cancion[] = [
  { id: 'pasillo', nombre: 'Pasillo de la tarde', ritmo: 'Pasillo' },
  { id: 'cumbia', nombre: 'Cumbia de la cereza', ritmo: 'Cumbia' },
  { id: 'bambuco', nombre: 'Bambuco del cafetal', ritmo: 'Bambuco' },
  { id: 'porro', nombre: 'Porro del Despacho', ritmo: 'Porro' },
  { id: 'vallenato', nombre: 'Paseo de la trocha', ritmo: 'Paseo vallenato' },
];
/** Van dentro del código armado, una por archivo. */
const TRAER = import.meta.glob<string>('./canciones/*.mp3', { query: '?inline', import: 'default' });
export const traerCancion = (id: string) => TRAER[`./canciones/${id}.mp3`]!();
/** Un sonido que viene dentro del código, listo para sonar. */
export const abrirSonido = (c: BaseAudioContext, datos: string) => c.decodeAudioData(Uint8Array.from(atob(datos.slice(datos.indexOf(',') + 1)), (l) => l.charCodeAt(0)).buffer);
/** El silencio entre canción y canción, y lo que espera si una no baja, en segundos. */
const PAUSA = 3, REINTENTO = 10;

export class Tocadiscos {
  cual = 0;
  private disco: { fuente: AudioBufferSourceNode; brazo: GainNode } | null = null;
  /** Cambia con cada canción: lo que llega tarde de otra ya no suena. */
  private turno = 0;
  private buscando = false; private desde = 0;
  constructor(private readonly ctx: BaseAudioContext, private readonly fin: AudioNode, private readonly traer: (id: string) => Promise<string> = traerCancion) {}
  /** Quita la que suena, sin chasquido. */
  callar() {
    this.turno++; this.buscando = false; this.desde = 0;
    const d = this.disco; this.disco = null; if (!d) return;
    d.fuente.onended = null; d.brazo.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04); d.fuente.stop(this.ctx.currentTime + 0.4);
  }
  pasar() { this.callar(); this.siguiente(); void this.seguir(); }
  private siguiente() { this.cual = (this.cual + 1) % CANCIONES.length; }
  /** Pone la que toca, si no hay ninguna sonando. */
  async seguir() {
    if (this.disco || this.buscando || this.ctx.currentTime < this.desde) return;
    const turno = this.turno; this.buscando = true;
    try {
      const pista = await abrirSonido(this.ctx, await this.traer(CANCIONES[this.cual]!.id)); if (turno !== this.turno) return;
      const fuente = this.ctx.createBufferSource(), brazo = this.ctx.createGain();
      fuente.buffer = pista; brazo.gain.value = 0.9; fuente.connect(brazo).connect(this.fin);
      fuente.onended = () => { this.disco = null; this.desde = this.ctx.currentTime + PAUSA; this.siguiente(); };
      this.disco = { fuente, brazo }; fuente.start();
    } catch { if (turno === this.turno) { this.desde = this.ctx.currentTime + REINTENTO; this.siguiente(); } }
    if (turno === this.turno) this.buscando = false;
  }
}
