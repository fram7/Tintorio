const SEGUNDOS = 60, POR_SEGUNDO = 20;
export interface Eficiencia { /** De 0 a 1: parte del último minuto que trabajó. */ trabaja: number; falta: number; llena: number }

/** En qué se le fue el último minuto a un edificio. No se guarda: se vuelve a medir al abrir la partida. */
export class Uso {
  private readonly cubos = new Float32Array(SEGUNDOS * 3);
  private segundo = -1;
  private resumen: Eficiencia | null = null;

  /** Suma lo de un paso; los tres valores pueden ser cantidades de gente o partes de un viaje. */
  anotar(tick: number, trabaja: number, falta: number, llena: number) {
    const s = Math.floor(tick / POR_SEGUNDO);
    if (s !== this.segundo) {
      this.resumir();
      // Lo que quedó atrás hace más de un minuto se borra, también si la pieza estuvo quitada.
      for (let k = Math.max(this.segundo + 1, s - SEGUNDOS + 1); k <= s; k++) this.cubos.fill(0, k % SEGUNDOS * 3, k % SEGUNDOS * 3 + 3);
      this.segundo = s;
    }
    const i = s % SEGUNDOS * 3;
    this.cubos[i]! += trabaja; this.cubos[i + 1]! += falta; this.cubos[i + 2]! += llena;
  }

  private resumir() {
    let a = 0, b = 0, c = 0;
    for (let i = 0; i < this.cubos.length; i += 3) { a += this.cubos[i]!; b += this.cubos[i + 1]!; c += this.cubos[i + 2]!; }
    const n = a + b + c;
    this.resumen = n ? { trabaja: a / n, falta: b / n, llena: c / n } : null;
  }

  /** Se actualiza cada segundo; null mientras no haya nada medido. */
  get eficiencia() { return this.resumen; }
}
