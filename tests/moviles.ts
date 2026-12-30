import type { TipoEdificio } from '../src/data/catalogo';
import { DISENOS } from '../src/render/maquinas';
/** Cuántas piezas se mueven en ese nivel. Revisa que ninguna quede en un sitio imposible. */
export function figuraMoviles(tipo: TipoEdificio, n: number): number {
  const d = DISENOS[tipo]!, m = d.mueve?.(n) ?? [];
  for (const p of m) for (const t of [0, 0.3, 1.7, 40]) for (const v of Object.values(p.como(t))) if (!Number.isFinite(v)) throw new Error(`${tipo} ${n}: ${v}`);
  return m.length + (d.gira?.(n) ? 1 : 0);
}
