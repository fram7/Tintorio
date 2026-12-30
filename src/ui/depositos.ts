import { baseDe, esCostal, NOMBRE_OBJETO, type TipoEdificio, type TipoObjeto } from '../data/catalogo';
import type { Eficiencia } from '../sim/uso';

/**
 * Lo que entra y lo que sale de un edificio, dibujado como depósitos que se llenan.
 * Devuelve texto: los dibujos van en huecos `data-i`, que la interfaz llena con sus íconos.
 */
export interface Deposito {
  /** «o:cereza» un producto, «e:casa:1» un edificio en su nivel. Sin él queda vacío. */
  icono?: string; nombre: string; n: number; maximo: number;
  unidad?: string;
  /** Llenarse detiene algo: avisa con el color. */
  alerta?: boolean;
  /** Ya tiene parado al edificio, aunque le quepa un poco. */
  lleno?: boolean;
  /** Es lo que está esperando. */
  falta?: boolean;
  /** En vez de «6/8 kg». */
  dice?: string;
}
const miles = (n: number) => Math.round(n).toLocaleString('de-DE');
const parte = (n: number, maximo: number) => Math.max(0, Math.min(100, Math.round(n / maximo * 100)));
export const hueco = (icono?: string) => (icono ? `<i class="ic" data-i="${icono}"></i>` : '');

/** El nombre va sin la variedad: el dibujo ya lleva su letra. */
export const deProducto = (t: TipoObjeto, n: number, maximo: number, mas: Partial<Deposito> = {}): Deposito => ({ icono: `o:${t}`, nombre: NOMBRE_OBJETO[baseDe(t)], n, maximo, unidad: esCostal(t) ? '' : ' kg', ...mas });
export const deEdificio = (t: TipoEdificio, nivel = 0) => `e:${t}:${nivel}`;

const dibujar = (d: Deposito, _: number, todos: readonly Deposito[]) => {
  const p = parte(d.n, d.maximo), color = !d.alerta ? '' : d.lleno || p >= 95 ? ' lleno' : p >= 70 ? ' casi' : '';
  return `<div class="deposito${color}${d.falta ? ' falta' : ''}"><div class="tanque"><s style="height:${d.lleno ? Math.max(p, 88) : p}%"></s>${hueco(d.icono)}</div><b>${d.dice ?? `${miles(d.n)}/${miles(d.maximo)}${todos.length > 2 ? '' : d.unidad ?? ''}`}</b><span>${d.nombre}</span></div>`;
};
const grupo = (titulo: string, lista: readonly Deposito[]) => (lista.length ? `<div class="grupo" style="flex:${Math.min(3, lista.length)}"><h4>${titulo}</h4><div>${lista.map(dibujar).join('')}</div></div>` : '');

/** El anillo del centro: cuánto de lo posible está haciendo. */
export const anillo = (p: number, dice: string, abajo: string, color = '') => `<div class="anillo ${color}"><div><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25"/><circle class="va" cx="30" cy="30" r="25" pathLength="100" stroke-dasharray="${Math.max(0, Math.min(100, Math.round(p)))} 100"/></svg><b>${dice}</b></div><small>${abajo}</small></div>`;
export const anilloDe = (u: Eficiencia | null, abajo: string) => {
  const p = u ? Math.round(u.trabaja * 100) : 0;
  return anillo(p, u ? `${p} %` : '…', `eficiencia${abajo ? `<br>${abajo}` : ''}`, !u ? '' : p >= 90 ? 'alta' : u.llena > u.falta ? 'baja' : 'media');
};
export const depositos = (entra: readonly Deposito[], centro: string, sale: readonly Deposito[], [a, b]: readonly [string, string] = ['Entra', 'Sale']) => `<div class="depositos${entra.length + sale.length > 4 ? ' muchos' : ''}">${grupo(a, entra)}${centro}${grupo(b, sale)}</div>`;

/** Una hilera de dibujos: lo que lleva una banda, la gente de una casa. */
export const hilera = (titulo: string, iconos: readonly string[], nada: string, tope = 7) => `<div class="hilera"><h4>${titulo}</h4>${iconos.length ? iconos.slice(0, tope).map(hueco).join('') + (iconos.length > tope ? `<b>+${iconos.length - tope}</b>` : '') : `<span>${nada}</span>`}</div>`;
/** De dónde toma un brazo, qué lleva en la mano y dónde lo deja. */
export const pasaDe = (de: string | null, mano: string | null, a: string | null) => {
  const punta = (i: string | null, dice: string) => `<div class="${i ? '' : 'falta'}">${i ? hueco(i) : '?'}<span>${dice}</span></div>`, flecha = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  return `<div class="pasa">${punta(de, 'Toma')}${flecha}<div class="toma">${mano ? hueco(mano) : ''}<span>${mano ? 'Lleva' : 'Vacío'}</span></div>${flecha}${punta(a, 'Entrega')}</div>`;
};
