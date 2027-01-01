import type { IdMejora } from './mejoras';
import { EDIFICIOS, VARIEDAD_DE, type TipoEdificio, type TipoObjeto } from './catalogo';

/** Pestañas del menú de construir: primero el camino del café, de la mata al camión, y luego lo que lo conecta todo. */
export type Grupo = 'campo' | 'lavado' | 'honey' | 'natural' | 'vender' | 'mover';
export interface FichaGrupo {
  nombre: string;
  /** Producto o pieza que la dibuja. */
  icono: string;
  /** En el orden en que se usan. Una pieza puede salir en varias. */
  piezas: readonly TipoEdificio[];
  /** Piezas que van justo antes de la siguiente: en el menú llevan una flecha. */
  siguen?: readonly TipoEdificio[];
  /** Con cualquiera de estas mejoras se usa; sin ninguna queda en gris y lleva al árbol. */
  mejoras?: readonly IdMejora[];
}
export const GRUPOS: Record<Grupo, FichaGrupo> = {
  // Conectar va de primero: es lo que más se usa. Las demás siguen el camino del café.
  mover: { nombre: 'Conectar', icono: 'banda', piezas: ['banda', 'brazo', 'largo', 'gancho', 'ganchoLargo', 'divisor', 'filtro', 'subterraneo', 'puente', 'garrucha'] },
  campo: { nombre: 'Campo', icono: 'cereza', piezas: ['lote', 'loteCaturra', 'loteSl28', 'loteGeisha', 'recibo', 'casa', 'compostera', 'tienda', 'bodega'] },
  lavado: { nombre: 'Lavado', icono: 'seco', piezas: ['despulpadora', 'tanque', 'lavadora', 'marquesina', 'secadora'], siguen: ['despulpadora', 'tanque', 'lavadora'] },
  honey: { nombre: 'Honey', icono: 'secoHoney', piezas: ['despulpadoraHoney', 'marquesina', 'camas'], siguen: ['despulpadoraHoney'], mejoras: ['honey'] },
  natural: { nombre: 'Natural', icono: 'secoNatural', piezas: ['marquesina', 'biorreactor', 'camas', 'cofermentador', 'secadora'], siguen: ['biorreactor', 'cofermentador'], mejoras: ['natural', 'bio', 'cofer'] },
  // El Despacho va de primero: sin él no se vende, y en el celular la fila se desliza.
  vender: { nombre: 'Vender', icono: 'costalVerde', piezas: ['muelle', 'trilladora', 'zaranda', 'escogida', 'tostador', 'ensacadora', 'empacadora', 'dosificadora'] },
};
export const ORDEN = Object.keys(GRUPOS) as Grupo[];
/** La primera pestaña donde sale una pieza. */
export const grupoDe = (t: TipoEdificio): Grupo => ORDEN.find((g) => GRUPOS[g].piezas.includes(t)) ?? 'campo';
/** Las que no están en ninguna pestaña no se podrían construir: lo revisa una prueba. */
export const sinPestana = () => (Object.keys(EDIFICIOS) as TipoEdificio[]).filter((t) => !ORDEN.some((g) => GRUPOS[g].piezas.includes(t)));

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
