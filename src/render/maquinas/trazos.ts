export { azar } from '../../sim/mapa';

export type C = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

export function circulo(g: C, x: number, y: number, r: number, color: string) {
  g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
export function caja(g: C, x: number, y: number, w: number, h: number, r: number, color: string) {
  g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}

/** Pieza que da vueltas mientras la máquina trabaja: su centro en el lienzo y el lado del cuadro donde se dibuja. */
export interface Giratoria { x: number; y: number; lado: number; dibuja: (g: C) => void }
/** Una máquina que cambia entera con cada nivel. Se dibuja a 64 px por casilla, desde la esquina. */
export interface Diseno {
  lado: number;
  /** El primero es el que se ve en el menú; los demás se piden por nombre. */
  estados: readonly string[];
  dibuja: (g: C, nivel: number, estado: string) => void;
  /** Lo que lleva adentro, si va apareciendo poco a poco. */
  lleno?: (g: C, nivel: number) => void;
  gira?: ((nivel: number) => Giratoria | null) | null;
  /** Luces, chorros y pantallas: titilan encima mientras trabaja. */
  brilla?: ((g: C, nivel: number) => void) | null;
}
