import { LOTE, transporteDe, TANDAS, TIENDA, valorDe, entradasDe, suma, topesDe, type Inventario, type TipoObjeto } from '../data/catalogo';
import { cupoRecibo } from './campos';
import { esLote, esMaquina, type Entidad } from './mundo';

export interface Nivel { cantidad: number; maximo: number }
/** Lo que espera ser usado y lo que espera salir de un edificio. */
export interface Llenado { entrada?: Nivel; salida?: Nivel }

/** El producto que más cerca está de su tope: es el que detiene la máquina. */
function masLleno(hay: Inventario, tope: Inventario, tandas: number, bota?: (t: TipoObjeto) => boolean): Nivel {
  let peor: Nivel = { cantidad: 0, maximo: 1 };
  for (const t of Object.keys(tope) as TipoObjeto[]) {
    if (bota?.(t)) continue;
    const n = { cantidad: hay[t] ?? 0, maximo: tope[t]! * tandas };
    if (peor.maximo === 1 || n.cantidad / n.maximo > peor.cantidad / peor.maximo) peor = n;
  }
  return peor;
}

/** `bota` dice qué restos se botan solos: esos no detienen nada. */
export function llenadoDe(e: Entidad, bota?: (t: TipoObjeto) => boolean): Llenado {
  if (esMaquina(e)) {
    return { entrada: masLleno(e.entrada, entradasDe(e.tipo), TANDAS.entrada), salida: masLleno(e.salida, topesDe(e.tipo), 1, bota) };
  }
  if (esLote(e)) return { salida: { cantidad: e.kilos, maximo: LOTE.maximo } };
  switch (e.tipo) {
    case 'bodega': return { salida: { cantidad: e.total, maximo: valorDe(e, 'cupo') } };
    case 'recibo': return { salida: { cantidad: suma(e.salida), maximo: cupoRecibo(e) } };
    case 'muelle': return { salida: { cantidad: e.total, maximo: 2 * transporteDe(e).carga } };
    case 'tienda': { const n = e.pide && e.salida[e.pide]; return { salida: { cantidad: n || (e.pide ? 0 : suma(e.salida)), maximo: TIENDA.cupo } }; }
    default: return {};
  }
}
