import { alcanceDe, type Niveles } from './data/catalogo';
import { DX, DY, type Dir } from './sim/direcciones';
import { esBanda, type Boca, type Mundo } from './sim/mundo';

export interface Punto { x: number; y: number }
export interface Tramo extends Punto { dir: Dir; boca?: Boca; sigue?: Dir | null; /** Solo en las bocas que se ponen solas: el nivel que necesitan para llegar. */ nivel?: Niveles }

/** El nivel que necesita una subterránea para llegar a `k` casillas, o null si ni la mejor alcanza. */
export function nivelPara(k: number, tope: number): Niveles | null {
  for (let n = 0; n <= Math.min(2, tope); n++) if (k <= alcanceDe('subterraneo', { paso: n })) return n ? { paso: n } : {};
  return null;
}

/** Donde el trazo de una banda se encuentra con otra línea o con un edificio, pasa por debajo con dos bocas. Si no hay cómo, queda igual. */
export function conTuneles(m: Mundo, ruta: readonly Tramo[]): Tramo[] {
  const fin = ruta.length - 1, cruza = (d: Dir, e: Dir) => d % 2 !== e % 2;
  /** Lo que un trazo no debe pisar: una línea que va atravesada o algo construido. En las puntas, en cambio, se une. */
  const estorba = (i: number) => {
    const p = ruta[i]!, e = m.en(p.x, p.y), b = m.planos.en(p.x, p.y);
    if (i === 0 || i === fin) return false;
    if (esBanda(e)) return cruza(e.dir, p.dir) && cruza(e.dir, ruta[i - 1]!.dir);
    return !!e || (!!b && b.tipo === 'banda' && cruza(b.dir, p.dir));
  };
  const cabe = (i: number) => {
    const p = ruta[i]!, e = m.en(p.x, p.y);
    return !m.impedimento('subterraneo', p.x, p.y, true) && (!e || (e.tipo === 'banda' && !cruza(e.dir, p.dir)));
  };
  const sale: Tramo[] = [];
  for (let i = 0; i <= fin; i++) {
    const p = ruta[i]!, d = p.dir;
    // La entrada va justo antes, y el café le llega derecho.
    if (i < fin && !estorba(i) && estorba(i + 1) && ruta[i + 1]!.dir === d && cabe(i) && (i === 0 ? (m.en(p.x, p.y) as { dir?: Dir } | null)?.dir ?? d : ruta[i - 1]!.dir) === d) {
      let j = i + 1, nivel: Niveles | null = null, sirve = false;
      for (; j <= fin && ruta[j]!.dir === d; j++) {
        nivel = nivelPara(j - i, m.topePiezas);
        if (!nivel || m.noCruza('subterraneo', p.x, p.y, d, j - i)) break;
        if (!estorba(j) && cabe(j) && (j === fin || !estorba(j + 1))) { sirve = true; break; }
      }
      if (sirve && nivel) {
        const n = nivel.paso ? { nivel } : {}, k = j - i;
        sale.push({ x: p.x, y: p.y, dir: d, boca: 'entra', ...n }, { x: p.x + DX[d] * k, y: p.y + DY[d] * k, dir: d, boca: 'sale', ...n });
        i = j; continue;
      }
    }
    sale.push(p);
  }
  return sale;
}
