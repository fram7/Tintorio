import { DX, DY, type Dir } from '../sim/direcciones';

/** Punto del recorrido en una casilla, relativo a su centro. `t` va de 0 a 1. */
export function camino(dir: Dir, desde: Dir, t: number, sale: { x: number; y: number }) {
  const dx = DX[dir], dy = DY[dir];
  if (desde === dir) {
    sale.x = dx * (t - 0.5);
    sale.y = dy * (t - 0.5);
    return sale;
  }
  const ex = DX[desde], ey = DY[desde];
  const a = Math.max(0, t) * Math.PI / 2, c = 0.5 * (1 - Math.cos(a)), s = 0.5 * (Math.sin(a) - 1);
  sale.x = dx * c + ex * s;
  sale.y = dy * c + ey * s;
  return sale;
}
