import type { IdMejora } from './mejoras';
import { EDIFICIOS, VARIEDAD_DE, type TipoEdificio, type TipoObjeto } from './catalogo';

/** Pestañas del menú de construir: primero el camino del café, de la mata al camión, y luego lo que lo conecta todo. */
export type Grupo = 'campo' | 'lavado' | 'honey' | 'natural' | 'cofer' | 'vender' | 'mover';
export interface FichaGrupo {
  nombre: string;
  /** Producto o pieza que la dibuja. */
  icono: string;
  /** En el orden en que se usan. Una pieza puede salir en varias. */
  piezas: readonly TipoEdificio[];
  /** Con cualquiera de estas mejoras se usa; sin ninguna queda en gris y lleva al árbol. */
  mejoras?: readonly IdMejora[];
}
export const GRUPOS: Record<Grupo, FichaGrupo> = {
  // Conectar va de primero: es lo que más se usa. Las demás siguen el camino del café.
  // El enchufe de Conectar se dibuja en la interfaz; no es una pieza del atlas.
  mover: { nombre: 'Conectar', icono: 'enchufe', piezas: ['banda', 'brazo', 'largo', 'gancho', 'ganchoLargo', 'divisor', 'filtro', 'subterraneo', 'puente', 'garrucha'] },
  campo: { nombre: 'Campo', icono: 'cereza', piezas: ['lote', 'loteCaturra', 'loteSl28', 'loteGeisha', 'recibo', 'casa', 'compostera', 'tienda', 'bodega'] },
  lavado: { nombre: 'Lavado', icono: 'seco', piezas: ['despulpadora', 'tanque', 'lavadora', 'marquesina', 'secadora', 'trilladora', 'zaranda', 'escogida'] },
  honey: { nombre: 'Honey', icono: 'secoHoney', piezas: ['despulpadoraHoney', 'marquesina', 'camas', 'trilladora', 'escogida'], mejoras: ['honey'] },
  // Natural y anaeróbico van juntos: el biorreactor de primero queda en gris hasta investigarlo.
  natural: { nombre: 'Natural', icono: 'secoNatural', piezas: ['biorreactor', 'marquesina', 'camas', 'trilladora', 'escogida'], mejoras: ['natural', 'bio'] },
  // El cofermentado tiene su propia pestaña: un cítrico y «Cofer», que cabe en el celular.
  cofer: { nombre: 'Cofer', icono: 'naranja', piezas: ['cofermentador', 'secadora', 'trilladora'], mejoras: ['cofer'] },
  // Ensacadora primero: es lo que más se usa para vender.
  vender: { nombre: 'Vender', icono: 'costalVerde', piezas: ['ensacadora', 'muelle', 'tostador', 'empacadora', 'dosificadora'] },
};
export const ORDEN = Object.keys(GRUPOS) as Grupo[];
/** La primera pestaña donde sale una pieza. */
export const grupoDe = (t: TipoEdificio): Grupo => ORDEN.find((g) => GRUPOS[g].piezas.includes(t)) ?? 'campo';
/** Las que no están en ninguna pestaña no se podrían construir: lo revisa una prueba. */
export const sinPestana = () => (Object.keys(EDIFICIOS) as TipoEdificio[]).filter((t) => !ORDEN.some((g) => GRUPOS[g].piezas.includes(t)));

/** Un paso del menú: una pieza, o varias que hacen lo mismo (van con «o»). */
export interface PasoMenu {
  piezas: readonly TipoEdificio[];
  /** Si lleva flecha al paso siguiente. Por defecto sí. */
  une?: boolean;
}
export interface ContextoMenu {
  /** Si ya tienes Camas africanas: en honey y natural reemplazan a la Marquesina. */
  camas: boolean;
}
const paso = (piezas: TipoEdificio | readonly TipoEdificio[], une = true): PasoMenu => ({ piezas: Array.isArray(piezas) ? piezas as readonly TipoEdificio[] : [piezas as TipoEdificio], ...(!une && { une: false }) });

/** Las cadenas que se dibujan en cada pestaña: en orden y con sus flechas. */
export function pasosDe(g: Grupo, c: ContextoMenu): readonly PasoMenu[] {
  if (g === 'lavado') return [paso('despulpadora'), paso('tanque'), paso('lavadora'), paso(['marquesina', 'secadora']), paso('trilladora'), paso(['zaranda', 'escogida'])];
  if (g === 'honey') return [paso('despulpadoraHoney'), paso(c.camas ? 'camas' : 'marquesina'), paso('trilladora'), paso('escogida')];
  if (g === 'natural') return [paso('biorreactor'), paso(c.camas ? 'camas' : 'marquesina'), paso('trilladora'), paso('escogida')];
  if (g === 'cofer') return [paso('cofermentador'), paso('secadora'), paso('trilladora')];
  if (g === 'vender') return [paso('ensacadora', false), paso('muelle', false), paso('tostador'), paso(['empacadora', 'dosificadora'])];
  return GRUPOS[g].piezas.map((t) => paso(t, false));
}

/** Familias de productos, para escoger en un filtro sin ver todo a la vez. */
export type Familia = 'lavado' | 'honey' | 'natural' | 'bio' | 'cofer' | 'otros';
export const FAMILIAS: Record<Familia, { nombre: string; icono: TipoObjeto }> = {
  lavado: { nombre: 'Lavado', icono: 'seco' }, honey: { nombre: 'Honey', icono: 'secoHoney' }, natural: { nombre: 'Natural', icono: 'secoNatural' },
  bio: { nombre: 'Anaeróbico', icono: 'secoBio' }, cofer: { nombre: 'Cofermentado', icono: 'secoCofer' }, otros: { nombre: 'Abono y más', icono: 'abono' },
};
export function familiaDe(t: TipoObjeto): Familia {
  const base = t.split('_')[0]!;
  return !VARIEDAD_DE[t] ? 'otros' : /Honey$/.test(base) ? 'honey' : /Natural$/.test(base) ? 'natural' : /Bio$/.test(base) ? 'bio' : /Cofer$/.test(base) ? 'cofer' : 'lavado';
}
