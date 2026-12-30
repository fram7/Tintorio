export interface Punto { x: number; y: number }
/** Alguien que anda suelto: va a un punto, descansa un rato y escoge otro. */
export class Paseo {
  private meta: Punto | null = null;
  private espera = 0.6;
  /** Hacia dónde mira, en radianes. */
  rumbo = 0;
  constructor(public x: number, public y: number, private readonly paso: number, private readonly descanso: readonly [number, number], private readonly elegir: (de: Punto) => Punto | null) {}
  get anda() { return !!this.meta; }
  /** Se queda quieto un momento, por ejemplo cuando lo consienten. */
  quieto(segundos: number) { this.meta = null; this.espera = segundos; }
  avanzar(segundos: number) {
    if (!this.meta) {
      this.espera -= segundos;
      if (this.espera > 0) return;
      this.meta = this.elegir(this);
      if (!this.meta) { this.espera = 1; return; }
    }
    const dx = this.meta.x - this.x, dy = this.meta.y - this.y, falta = Math.hypot(dx, dy), da = this.paso * segundos;
    if (falta > 0.01) this.rumbo = Math.atan2(dy, dx);
    if (falta <= da) { this.x = this.meta.x; this.y = this.meta.y; this.quieto(this.descanso[0] + Math.random() * (this.descanso[1] - this.descanso[0])); return; }
    this.x += dx / falta * da; this.y += dy / falta * da;
  }
}
