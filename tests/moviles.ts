import type { TipoEdificio } from '../src/data/catalogo';
import { DISENOS } from '../src/render/maquinas';
/** Cuántas piezas se mueven en ese nivel. Revisa que ninguna quede en un sitio imposible. */
export function figuraMoviles(tipo: TipoEdificio, n: number): number {
  const d = DISENOS[tipo]!, m = d.mueve?.(n) ?? [];
  for (const p of m) for (const t of [0, 0.3, 1.7, 40]) for (const v of Object.values(p.como(t))) if (!Number.isFinite(v)) throw new Error(`${tipo} ${n}: ${v}`);
  return m.length + (d.gira?.(n) ? 1 : 0) + (d.vivo && dibujado(tipo, n, 0.4) !== dibujado(tipo, n, 1.1) ? 1 : 0);
}
/** Lo que dibuja una máquina en un momento, anotado paso a paso. Revisa que no haya medidas imposibles. */
export function dibujado(tipo: TipoEdificio, n: number, t: number): string {
  const pasos: string[] = [], degradado = { addColorStop: () => {} };
  const lienzo = new Proxy({} as Record<string, unknown>, {
    get: (_, k) => (...a: unknown[]) => {
      for (const x of a) if (typeof x === 'number' && !Number.isFinite(x)) throw new Error(`${tipo} ${n} en ${t}: ${String(k)}(${a.join()})`);
      pasos.push(`${String(k)}(${a.join()})`); return degradado;
    },
    set: (_, k, v) => { if (/NaN|undefined/.test(String(v))) throw new Error(`${tipo} ${n} en ${t}: ${String(k)} = ${v}`); pasos.push(`${String(k)}=${v}`); return true; },
  });
  DISENOS[tipo]!.vivo!(lienzo as unknown as CanvasRenderingContext2D, n, t);
  return pasos.join('\n');
}
