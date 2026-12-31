import { baseDe, COMPRADORES, EDIFICIOS, esCostal, NOMBRE_OBJETO, precioCon, RECETAS, type TipoEdificio, type TipoMaquina, type TipoObjeto } from '../data/catalogo';
import { esBanda, esMaquina, type Brazo, type Entidad, type Mundo } from './mundo';

const NOMBRA: Partial<Record<TipoEdificio, string>> = { tanque: 'El tanque', biorreactor: 'El biorreactor', cofermentador: 'El cofermentador', tostador: 'El tostador', muelle: 'El Despacho', camas: 'Las camas africanas' };
export const conArticulo = (t: TipoEdificio) => NOMBRA[t] ?? `La ${EDIFICIOS[t].nombre.toLowerCase()}`;
const enFrase = (t: TipoEdificio) => conArticulo(t).replace(/^./, (l) => l.toLowerCase());
/** Lo que sobra: tiene sus propios avisos. */
const SOBRA: readonly string[] = ['pulpa', 'cisco', 'pasilla'];

/** Qué sale de una pieza: lo que ya tiene listo o, si apenas empieza, lo que dará lo que hay adentro. Con cada cosa van las que salen junto a ella. */
function sale(m: Mundo, e: Entidad): TipoObjeto[] {
  if (e.tipo === 'recibo') return Object.entries((e as { salida: Record<string, number> }).salida).filter(([, n]) => n > 0).map(([t]) => t as TipoObjeto);
  // De una banda solo cuenta la punta, donde el café se queda esperando.
  if (esBanda(e)) return e.siguiente || e.par || e.salidas.length ? [] : e.objetos.map((o) => o.tipo);
  if (!esMaquina(e)) return [];
  const lista = (Object.keys(e.salida) as TipoObjeto[]).filter((t) => (e.salida[t] ?? 0) > 0);
  const va = RECETAS[e.tipo].filter((r) => m.sabe(r) && (lista.length ? lista.some((t) => r.sale[t]) : (e.avance >= 0 ? r === e.receta : Object.keys(r.entra).every((t) => (e.entrada[t as TipoObjeto] ?? 0) > 0))));
  return [...new Set([...lista, ...va.flatMap((r) => Object.keys(r.sale) as TipoObjeto[])])];
}
const recibe = (m: Mundo, t: TipoMaquina, o: TipoObjeto) => RECETAS[t].some((r) => r.entra[o] && m.sabe(r));
/** La primera máquina desbloqueada que recibe ese café, en el orden del proceso. */
const paraDonde = (m: Mundo, o: TipoObjeto) => (Object.keys(RECETAS) as TipoMaquina[]).filter((t) => recibe(m, t, o) && m.disponible(t)).sort((a, b) => ORDEN.indexOf(a) - ORDEN.indexOf(b))[0];
const ORDEN: readonly TipoMaquina[] = ['despulpadora', 'despulpadoraHoney', 'tanque', 'lavadora', 'biorreactor', 'cofermentador', 'camas', 'marquesina', 'secadora', 'trilladora', 'zaranda', 'escogida', 'tostador', 'empacadora', 'dosificadora', 'ensacadora', 'compostera'];

export interface MalDestino { dice: string; pieza: TipoEdificio; /** Para no repetir el mismo consejo. */ clave: string }
/** Un brazo que une dos piezas que no se entienden: nada de lo que sale de una le sirve a la otra. */
export function malDestino(m: Mundo, b: Brazo): MalDestino | null {
  const { origen, destino } = m.puntas(b);
  if (!origen || !destino || destino.tipo === 'campo' || b.mano || b.filtro) return null;
  const d = destino as Entidad, hay = sale(m, origen), cafe = hay.filter((t) => !SOBRA.includes(baseDe(t)));
  if (!cafe.length) return null;
  if (d.tipo === 'muelle') {
    const quien = d.comprador, t = cafe[0]!;
    if (cafe.some((o) => esCostal(o) && precioCon(quien, o) > 0)) return null;
    if (esCostal(t)) return { dice: `${COMPRADORES[quien].nombre} no compra eso. Toca el Despacho y escoge la Federación, que compra todo`, pieza: 'muelle', clave: `${t}>${quien}` };
    const va = paraDonde(m, t); return va ? { dice: `El Despacho solo recibe café empacado. Ese va en ${enFrase(va)}`, pieza: va, clave: `${t}>muelle` } : null;
  }
  if (!esMaquina(d) || hay.some((t) => recibe(m, d.tipo, t))) return null;
  const t = cafe[0]!, va = paraDonde(m, t); if (!va || va === d.tipo) return null;
  return { dice: `${conArticulo(d.tipo)} no ${d.tipo === 'camas' ? 'reciben' : 'recibe'} ${NOMBRE_OBJETO[baseDe(t)].toLowerCase()}. Eso va en ${enFrase(va)}`, pieza: va, clave: `${t}>${d.tipo}` };
}
