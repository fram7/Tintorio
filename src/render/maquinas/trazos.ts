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
/** Cómo está una pieza en un momento: corrida, girada, más grande o más tenue. */
export interface Pose { x?: number; y?: number; gira?: number; escala?: number; alfa?: number }
/** Pieza que va y viene mientras la máquina trabaja. Se dibuja en las medidas de la máquina y se recorta en su cuadro. */
export interface Movil {
  x: number; y: number; ancho: number; alto: number; dibuja: (g: C) => void;
  /** Punto sobre el que gira; si falta, su centro. */
  eje?: readonly [number, number];
  /** Cómo se ve quieta. */
  pose?: Pose;
  /** No se ve si la máquina está quieta, ni en el menú. */
  oculto?: boolean;
  /** Se muestra solo en el menú y la guía: en la finca la reemplaza algo de verdad. */
  muestra?: boolean;
  /** `t`: segundos trabajados. En el Recibo, qué tan lleno está, de 0 a 1. */
  como: (t: number) => Pose;
}
/** Una máquina que cambia entera con cada nivel. Se dibuja a 64 px por casilla, desde la esquina. */
export interface Diseno {
  lado: number;
  /** El primero es el que se ve en el menú; los demás se piden por nombre. */
  estados: readonly string[];
  dibuja: (g: C, nivel: number, estado: string) => void;
  /** Lo que lleva adentro, si va apareciendo poco a poco. */
  lleno?: (g: C, nivel: number) => void;
  gira?: ((nivel: number) => Giratoria | null) | null;
  /** Lo que va y viene mientras trabaja. */
  mueve?: ((nivel: number) => readonly Movil[]) | null;
  /** La máquina entera en el segundo `t` de su trabajo. Si está, el mapa la anima con `src/render/tiras.ts` y no usa `gira`, `mueve` ni `brilla`. */
  vivo?: (g: C, nivel: number, t: number) => void;
  /** Cada cuántos segundos repite cada nivel. */
  vuelta?: readonly number[];
  /** Luces, chorros y pantallas: titilan encima mientras trabaja. */
  brilla?: ((g: C, nivel: number) => void) | null;
}
