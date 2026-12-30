import type { TipoEdificio } from '../../data/catalogo';
import { biorreactor } from './biorreactor';
import { camas } from './camas';
import { cofermentador } from './cofermentador';
import { compostera } from './compostera';
import { despulpadora } from './despulpadora';
import { dosificadora } from './dosificadora';
import { empacadora } from './empacadora';
import { ensacadora } from './ensacadora';
import { escogida } from './escogida';
import { lavadora } from './lavadora';
import { marquesina } from './marquesina';
import { recibo } from './recibo';
import { secadora } from './secadora';
import { tanque } from './tanque';
import { tienda } from './tienda';
import { tostador } from './tostador';
import type { Diseno } from './trazos';
import { trilladora } from './trilladora';
import { zaranda } from './zaranda';

/** Las que evolucionan: cada nivel es otra máquina, no la misma con un borde. */
export const DISENOS: Partial<Record<TipoEdificio, Diseno>> = { biorreactor, camas, cofermentador, compostera, despulpadora, dosificadora, empacadora, ensacadora, escogida, lavadora, marquesina, recibo, secadora, tanque, tienda, tostador, trilladora, zaranda };
/** Nombre de su textura; el primer estado y el primer nivel van sin apellido. */
export const caraDe = (tipo: TipoEdificio, nivel = 0, estado?: string) => `${tipo}${estado && estado !== DISENOS[tipo]?.estados[0] ? `-${estado}` : ''}${nivel ? `-${nivel}` : ''}`;
/** La máquina completa y quieta en un lienzo aparte, para el menú y la guía. */
export function figura(tipo: TipoEdificio, nivel = 0, lado = 96): HTMLCanvasElement {
  const d = DISENOS[tipo]!, c = document.createElement('canvas'), g = c.getContext('2d')!, k = lado / (d.lado * 64), gira = d.gira?.(nivel);
  c.width = c.height = lado; g.scale(k, k);
  const capa = (dibuja: () => void) => { g.save(); dibuja(); g.restore(); };
  capa(() => d.dibuja(g, nivel, d.estados[0]!));
  if (d.lleno) capa(() => d.lleno!(g, nivel));
  if (gira) capa(() => { g.translate(gira.x - gira.lado / 2, gira.y - gira.lado / 2); gira.dibuja(g); });
  for (const m of d.mueve?.(nivel) ?? []) if (!m.oculto) capa(() => { g.translate(m.pose?.x ?? 0, m.pose?.y ?? 0); m.dibuja(g); });
  if (d.brilla) capa(() => d.brilla!(g, nivel));
  return c;
}
