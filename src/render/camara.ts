import { CASILLA } from './atlas';

export class Camara {
  /** Centro de la vista, en casillas. */
  x: number;
  y: number;
  zoom = 1.6;
  ancho = 1;
  alto = 1;
  /** Lo que tapan los menús en cada lado, en píxeles: el mapa se puede correr ese tanto para dejar ver el lindero. */
  margenAbajo = 0; margenArriba = 0; margenIzquierda = 0; margenDerecha = 0;

  constructor(x: number, y: number, private readonly mapaAncho: number, private readonly mapaAlto: number) {
    this.x = x; this.y = y;
  }

  get escala() { return CASILLA * this.zoom; }

  aMundo(px: number, py: number) {
    return { x: this.x + (px - this.ancho / 2) / this.escala, y: this.y + (py - this.alto / 2) / this.escala };
  }

  mover(dx: number, dy: number) { this.x += dx; this.y += dy; this.limitar(); }

  /** Acerca o aleja dejando fijo el punto bajo el cursor. */
  acercar(factor: number, px: number, py: number) {
    const antes = this.aMundo(px, py);
    this.zoom *= factor;
    this.limitar();
    const despues = this.aMundo(px, py);
    this.mover(antes.x - despues.x, antes.y - despues.y);
  }

  limitar() {
    // Al alejar del todo, la finca llena por lo menos el espacio que dejan libre los menús.
    const minimo = Math.max((this.ancho - this.margenIzquierda - this.margenDerecha) / this.mapaAncho, (this.alto - this.margenArriba - this.margenAbajo) / this.mapaAlto) / CASILLA;
    this.zoom = Math.min(4, Math.max(minimo, 0.35, this.zoom));
    const mx = this.ancho / 2 / this.escala, my = this.alto / 2 / this.escala;
    const e = this.escala;
    this.x = Math.min(this.mapaAncho - mx + this.margenDerecha / e, Math.max(mx - this.margenIzquierda / e, this.x));
    this.y = Math.min(this.mapaAlto - my + this.margenAbajo / e, Math.max(my - this.margenArriba / e, this.y));
  }
}
