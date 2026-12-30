import { EDIFICIOS, type TipoEdificio } from '../data/catalogo';
import { esBrazo, type Mundo } from './mundo';
import { DX, DY, type Dir } from './direcciones';

/** La primera línea que vende, en orden. */
const LINEA = ['recibo', 'despulpadora', 'tanque', 'lavadora', 'ensacadora', 'muelle'] as const;
export interface Sugerencia { tipo: TipoEdificio; /** Dónde queda bien; falta si lo armado no deja decirlo. */ sitio?: { x: number; y: number; lado: number } }

const primera = (m: Mundo, t: TipoEdificio) => [...m.entidades.values()].find((e) => e.tipo === t);
/** Que falte plata no quita que el sitio sirva. */
const cabe = (m: Mundo, t: TipoEdificio, x: number, y: number) => { const no = m.impedimento(t, x, y); return !no || /^Te falta/.test(no); };
const lado = (t: TipoEdificio) => EDIFICIOS[t].lado;

interface Caja { x: number; y: number; lado: number }
/** Casilla del brazo y esquina de la máquina que sigue, saliendo de `p` hacia `d`. */
function alLado(p: Caja, t: TipoEdificio, d: Dir): { brazo: Caja; caja: Caja } {
  const a = p.lado, b = lado(t);
  const [bx, by] = d === 0 ? [p.x + a, p.y] : d === 1 ? [p.x, p.y + a] : d === 2 ? [p.x - 1, p.y] : [p.x, p.y - 1];
  return { brazo: { x: bx, y: by, lado: 1 }, caja: { x: d === 0 ? p.x + a + 1 : d === 2 ? p.x - 1 - b : p.x, y: d === 1 ? p.y + a + 1 : d === 3 ? p.y - 1 - b : p.y, lado: b } };
}
const choca = (a: Caja, b: Caja) => a.x < b.x + b.lado && b.x < a.x + a.lado && a.y < b.y + b.lado && b.y < a.y + a.lado;
/** El mejor sitio para la primera de `faltan`, contando con que después quepan las otras. */
function acomodar(m: Mundo, p: Caja, faltan: readonly TipoEdificio[], puestas: readonly Caja[] = []): Caja | null {
  const [t, ...luego] = faltan;
  if (!t) return p;
  for (const d of [0, 1, 3, 2] as Dir[]) {
    const { brazo, caja } = alLado(p, t, d);
    if (puestas.some((c) => choca(c, brazo) || choca(c, caja)) || !cabe(m, 'brazo', brazo.x, brazo.y) || !cabe(m, t, caja.x, caja.y)) continue;
    if (!luego.length || acomodar(m, caja, luego, [...puestas, brazo, caja])) return caja;
  }
  return null;
}

/** Qué pieza falta para seguir la línea hasta `meta`, y dónde ponerla. Nada si ya está armada. */
export function loQueSigue(m: Mundo, meta: TipoEdificio): Sugerencia | null {
  let p = primera(m, 'recibo');
  if (!p) {
    const c = m.campos.find((k) => k.variedad), l = lado('recibo');
    if (c) for (const y of [c.y + c.h, c.y - l]) for (let x = c.x; x + l <= c.x + c.w; x++) if (cabe(m, 'recibo', x, y)) return { tipo: 'recibo', sitio: { x, y, lado: l } };
    return { tipo: 'recibo' };
  }
  if (meta === 'casa') {
    if (primera(m, 'casa')) return null;
    const l = lado('casa');
    // Debajo del Recibo o a la izquierda: a la derecha va la línea.
    for (const [x, y] of [[p.x, p.y + 2], [p.x - l, p.y], [p.x - l, p.y + 2], [p.x, p.y + 3], [p.x - l - 1, p.y]] as const) if (cabe(m, 'casa', x, y)) return { tipo: 'casa', sitio: { x, y, lado: l } };
    return { tipo: 'casa' };
  }
  const brazos = [...m.entidades.values()].filter(esBrazo);
  for (const t of LINEA.slice(1, LINEA.indexOf(meta as (typeof LINEA)[number]) + 1)) {
    const q = primera(m, t), de = p;
    if (!q) {
      const faltan = LINEA.slice(LINEA.indexOf(t)).filter((k) => !primera(m, k)), caja = { x: de.x, y: de.y, lado: lado(de.tipo) };
      const sitio = acomodar(m, caja, faltan) ?? acomodar(m, caja, [t]);
      if (sitio) return { tipo: t, sitio };
      return { tipo: t };
    }
    // Con bandas en medio vale igual: un brazo saca de una y otro entrega en la otra.
    if (!brazos.some((b) => m.puntas(b).origen === de) || !brazos.some((b) => m.puntas(b).destino === q)) {
      for (let y = de.y - 1; y <= de.y + lado(de.tipo); y++) for (let x = de.x - 1; x <= de.x + lado(de.tipo); x++) for (let d = 0 as Dir; d < 4; d++)
        if (m.en(x - DX[d], y - DY[d]) === de && m.en(x + DX[d], y + DY[d]) === q && cabe(m, 'brazo', x, y)) return { tipo: 'brazo', sitio: { x, y, lado: 1 } };
      return { tipo: 'brazo' };
    }
    p = q;
  }
  return null;
}
