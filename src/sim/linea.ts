import { EDIFICIOS, type TipoEdificio } from '../data/catalogo';
import { esBrazo, type Entidad, type Mundo } from './mundo';
import { DX, DY, type Dir } from './direcciones';

/** La primera línea que vende, en orden. */
const LAVADO: readonly TipoEdificio[] = ['recibo', 'despulpadora', 'tanque', 'lavadora', 'ensacadora', 'muelle'];
/** La misma, pero vendiendo seco. */
const SECO: readonly TipoEdificio[] = ['recibo', 'despulpadora', 'tanque', 'lavadora', 'marquesina', 'ensacadora', 'muelle'];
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
export function loQueSigue(m: Mundo, meta: TipoEdificio, LINEA = LAVADO): Sugerencia | null {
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
  for (const t of LINEA.slice(1, LINEA.indexOf(meta) + 1)) {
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

/** La del Huila: hasta el café verde. */
const VERDE: readonly TipoEdificio[] = ['recibo', 'despulpadora', 'tanque', 'lavadora', 'marquesina', 'trilladora', 'ensacadora', 'muelle'];

/** Dónde cabe `t` junto a la máquina `d`, con un brazo en medio, y lo más cerca que se pueda de un cafetal sembrado. */
function pegada(m: Mundo, d: { tipo: TipoEdificio; x: number; y: number }, t: TipoEdificio): Sugerencia {
  const l = lado(t), a = lado(d.tipo), campos = m.campos.filter((k) => k.variedad); let mejor: Caja | null = null, menos = Infinity;
  for (const dir of [1, 3, 0, 2] as Dir[]) for (let i = 0; i < a; i++) for (let j = 1 - l; j <= 0; j++) {
    const bx = dir === 0 ? d.x + a : dir === 2 ? d.x - 1 : d.x + i, by = dir === 1 ? d.y + a : dir === 3 ? d.y - 1 : d.y + i;
    const x = dir === 0 ? bx + 1 : dir === 2 ? bx - l : bx + j, y = dir === 1 ? by + 1 : dir === 3 ? by - l : by + j;
    if (!cabe(m, 'brazo', bx, by) || !cabe(m, t, x, y)) continue;
    const lejos = Math.min(99, ...campos.map((k) => Math.max(k.x - x - l, x - k.x - k.w, 0) + Math.max(k.y - y - l, y - k.y - k.h, 0)));
    if (lejos < menos) { menos = lejos; mejor = { x, y, lado: l }; }
  }
  return { tipo: t, ...(mejor && { sitio: mejor }) };
}

/** Lo que falta para volver abono la pulpa y, con `regar`, para que llegue a las matas. Nada si ya está. */
export function loDelAbono(m: Mundo, regar: boolean): Sugerencia | null {
  const d = primera(m, 'despulpadora'), c = primera(m, 'compostera'), brazos = [...m.entidades.values()].filter(esBrazo);
  if (!d) return null;
  if (!c) return pegada(m, d, 'compostera');
  /** Una casilla que toca las dos cosas por lados opuestos. */
  const entre = (x0: number, y0: number, n: number, sirve: (x: number, y: number, d: Dir) => boolean): Sugerencia => {
    for (let y = y0 - 1; y <= y0 + n; y++) for (let x = x0 - 1; x <= x0 + n; x++) for (let k = 0 as Dir; k < 4; k++) if (sirve(x, y, k) && cabe(m, 'brazo', x, y)) return { tipo: 'brazo', sitio: { x, y, lado: 1 } };
    return { tipo: 'brazo' };
  };
  if (!brazos.some((b) => m.puntas(b).destino === c)) return entre(c.x, c.y, lado('compostera'), (x, y, k) => m.en(x - DX[k], y - DY[k]) === d && m.en(x + DX[k], y + DY[k]) === c);
  if (!regar || brazos.some((b) => m.puntas(b).destino?.tipo === 'campo')) return null;
  return entre(c.x, c.y, lado('compostera'), (x, y, k) => m.en(x - DX[k], y - DY[k]) === c && !m.en(x + DX[k], y + DY[k]) && !!m.campoEn(x + DX[k], y + DY[k])?.variedad);
}

/** El abono también tiene que salir: a las matas si están al lado y, si no, a una bodega. */
function elAbonoSale(m: Mundo, c: Entidad, b: Entidad | undefined): Sugerencia | null {
  if ([...m.entidades.values()].some((e) => esBrazo(e) && m.puntas(e).origen === c)) return null;
  const riega = loDelAbono(m, true);
  if (riega?.sitio) return riega;
  if (!b) return m.mejoras.has('bodega') ? pegada(m, c, 'bodega') : null;
  const l = lado('compostera');
  for (let y = c.y - 1; y <= c.y + l; y++) for (let x = c.x - 1; x <= c.x + l; x++) for (let k = 0 as Dir; k < 4; k++) if (m.en(x - DX[k], y - DY[k]) === c && m.en(x + DX[k], y + DY[k]) === b && cabe(m, 'brazo', x, y)) return { tipo: 'brazo', sitio: { x, y, lado: 1 } };
  return null;
}

/** El cisco de la trilladora, a una compostera: un brazo solo le pasa lo que ella recibe. */
function elCiscoSale(m: Mundo): Sugerencia | null {
  const t = primera(m, 'trilladora');
  if (!t || [...m.entidades.values()].some((e) => esBrazo(e) && m.puntas(e).origen === t && ['compostera', 'bodega'].includes(m.puntas(e).destino?.tipo ?? ''))) return null;
  const l = lado('trilladora');
  for (let y = t.y - 1; y <= t.y + l; y++) for (let x = t.x - 1; x <= t.x + l; x++) for (let k = 0 as Dir; k < 4; k++) if (m.en(x - DX[k], y - DY[k]) === t && m.en(x + DX[k], y + DY[k])?.tipo === 'compostera' && cabe(m, 'brazo', x, y)) return { tipo: 'brazo', sitio: { x, y, lado: 1 } };
  const s = pegada(m, t, 'compostera');
  return s.sitio ? s : null;
}

/** Metas del comienzo del Cauca y del Huila en las que brilla dónde va cada pieza. */
const GUIADAS: Partial<Record<string, readonly string[]>> = { cauca: ['gente', 'lavado', 'seco'], huila: ['cuadrilla', 'linea', 'verde'] };
export const seGuia = (m: Mundo, clave?: string) => !!clave && !!GUIADAS[m.nivel?.id ?? '']?.includes(clave);
/** Al llegar a una finca se vuelve a llevar de la mano hasta la primera venta. Nada si esa meta no se guía o ya está armada. */
export function deLaMano(m: Mundo, clave?: string): Sugerencia | null {
  if (!seGuia(m, clave)) return null;
  if (clave === 'gente' || clave === 'cuadrilla') return loQueSigue(m, 'casa');
  const linea = m.nivel?.id === 'huila' ? VERDE : SECO, lavado = loQueSigue(m, 'lavadora', linea);
  if (lavado) return lavado;
  // Aquí la pulpa ya no se bota sola: sin compostera, la despulpadora se tranca.
  const c = primera(m, 'compostera'), b = primera(m, 'bodega');
  const guarda = !m.mejoras.has('abono') || (b && !c) ? null : loDelAbono(m, false) ?? (c && elAbonoSale(m, c, b));
  if (guarda?.sitio) return guarda;
  return loQueSigue(m, 'muelle', linea) ?? (m.mejoras.has('abono') ? elCiscoSale(m) : null);
}
