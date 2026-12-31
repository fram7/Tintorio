import type { TipoEdificio } from '../../data/catalogo';
import { camas } from './camas';
import { cofermentador } from './cofermentador';
import { compostera } from './compostera';
import { escogida } from './escogida';
import { marquesina } from './marquesina';
import { NUEVAS } from './nuevas';
import { recibo } from './recibo';
import { tienda } from './tienda';
import type { Diseno, Movil } from './trazos';

/** Las que evolucionan: cada nivel es otra máquina, no la misma con un borde. */
export const DISENOS: Partial<Record<TipoEdificio, Diseno>> = { camas, cofermentador, compostera, escogida, marquesina, recibo, tienda, ...NUEVAS };
/** Nombre de su textura; el primer estado y el primer nivel van sin apellido. */
export const caraDe = (tipo: TipoEdificio, nivel = 0, estado?: string) => `${tipo}${estado && estado !== DISENOS[tipo]?.estados[0] ? `-${estado}` : ''}${nivel ? `-${nivel}` : ''}`;
/** La máquina completa y quieta en un lienzo aparte, para el menú. */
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

/** Un móvil en su pose de ese segundo, recortado como en el mapa. */
function pintarMovil(g: CanvasRenderingContext2D, m: Movil, t: number) {
  const p = m.como(t), alfa = p.alfa ?? 1;
  if (alfa <= 0) return;
  const ex = m.eje?.[0] ?? m.x + m.ancho / 2, ey = m.eje?.[1] ?? m.y + m.alto / 2;
  g.save();
  g.translate(ex + (p.x ?? 0), ey + (p.y ?? 0));
  if (p.gira) g.rotate(p.gira);
  if (p.escala && p.escala !== 1) g.scale(p.escala, p.escala);
  g.globalAlpha *= alfa;
  g.beginPath(); g.rect(m.x - ex, m.y - ey, m.ancho, m.alto); g.clip();
  g.translate(-ex, -ey);
  m.dibuja(g);
  g.restore();
}

/** Pinta la máquina en el segundo `t` de su trabajo, para animarla en la guía. */
export function pintarFigura(c: HTMLCanvasElement, tipo: TipoEdificio, nivel: number, lado: number, t: number) {
  const d = DISENOS[tipo];
  if (!d) return;
  if (c.width !== lado || c.height !== lado) { c.width = lado; c.height = lado; }
  const g = c.getContext('2d')!, k = lado / (d.lado * 64);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, lado, lado);
  g.save(); g.scale(k, k);
  if (d.vivo) d.vivo(g, nivel, t);
  else {
    d.dibuja(g, nivel, d.estados[0]!);
    if (d.lleno) { g.save(); d.lleno(g, nivel); g.restore(); }
    const gira = d.gira?.(nivel);
    if (gira) { g.save(); g.translate(gira.x, gira.y); g.rotate(t * 4); g.translate(-gira.lado / 2, -gira.lado / 2); gira.dibuja(g); g.restore(); }
    const reloj = tipo === 'recibo' ? (1 - Math.cos(t * 1.6)) / 2 : t;
    for (const m of d.mueve?.(nivel) ?? []) pintarMovil(g, m, reloj);
    if (d.brilla) { g.save(); g.globalAlpha *= 0.65 + 0.35 * Math.sin(t * 3.85); d.brilla(g, nivel); g.restore(); }
  }
  g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
}
