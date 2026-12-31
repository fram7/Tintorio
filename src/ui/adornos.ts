import { cajaDe, ESCALA_AFUERA, puestasEn, type IdPuesto } from '../data/casa';
import { mueble } from '../render/casona';
import type { Camara } from '../render/camara';
import type { Vista } from '../render/vista';
import type { Mundo } from '../sim/mundo';
import { sonar } from '../sonido';

/** Lo que hacen los adornos del patio cuando los tocan: igual por dentro de la casa que en la finca. */
export const QUIETO: { readonly matches: boolean } = typeof matchMedia === 'undefined' ? { matches: false } : matchMedia('(prefers-reduced-motion: reduce)');
/** Cuánto dura el efecto de cada uno, en milisegundos. */
const DURA: Partial<Record<IdPuesto, number>> = { willys: 1600, materas: 3650, naranjo: 4900, fuente: 1350, farol: 0 };
const DICE: Partial<Record<IdPuesto, string>> = { materas: '¡Uy, se quebró! Ya traen otra.', naranjo: '¡Cayeron todas! Alcanza para el jugo.', fuente: 'Pide un deseo. En voz baja.' };
export const responde = (id: IdPuesto) => id in DURA;

let apagado = false;
export const farolApagado = () => apagado;
export const alumbrar = (raiz: Element) => raiz.querySelector('.luz')?.setAttribute('opacity', apagado ? '0' : '1');

/** Hace lo suyo. `g` es el sitio del adorno, con su dibujo como primer grupo; `x`, dónde lo tocaron. Devuelve lo que se dice. */
export function jugar(id: IdPuesto, g: SVGGElement, x?: number): string {
  const dibujo = g.querySelector<SVGGElement>(':scope > g > g')!;
  if (id === 'willys') pitar(g);
  else if (id === 'materas') quebrar(dibujo, x);
  else if (id === 'naranjo') sacudir(dibujo);
  else if (id === 'fuente') pedirDeseo(dibujo);
  else if (id === 'farol') { apagado = !apagado; sonar('clic'); alumbrar(g); return apagado ? 'Farol apagado' : 'Farol prendido'; }
  return DICE[id] ?? '';
}
/** El Yipao pita y tiembla con el motor prendido. */
function pitar(g: SVGGElement) {
  sonar('pito'); contesta(g, '¡Pi, piii!', 14);
  if (!QUIETO.matches) g.querySelector(':scope > g')?.animate([0, -2, 0.6, -1.6, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 170, iterations: 7 });
}
/** Un globito encima de lo que se tocó. */
export function contesta(g: Element, dice: string, alto = 0) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.classList.add('ladra'); if (alto) n.setAttribute('transform', `translate(0 ${-alto})`);
  const w = Math.max(34, dice.length * 4.3);
  n.innerHTML = `<path d="M${-w} -66h${w * 2}a8 8 0 018 8v12a8 8 0 01-8 8h${10 - w}l-8 8-4-8h${2 - w}a8 8 0 01-8-8v-12a8 8 0 018-8z" fill="#fff7de" stroke="#33241a" stroke-width="2"/><text y="-46.5" text-anchor="middle">${dice}</text>`;
  g.querySelector('.ladra')?.remove(); g.append(n); setTimeout(() => n.remove(), 1500);
}
/** Se quiebra la matera que tocaron, y al rato ponen otra. */
function quebrar(g: SVGGElement, x?: number) {
  const lejos = (m: Element) => { const q = m.getBoundingClientRect(); return Math.abs(q.left + q.width / 2 - x!); }, todas = [...g.querySelectorAll<SVGGElement>('.mt')];
  const m = x === undefined ? todas[Math.floor(Math.random() * todas.length)]! : todas.reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
  sonar('quiebra');
  if (QUIETO.matches) return;
  const cx = Number(m.dataset.x), color = m.querySelector('.tiesto path')!.getAttribute('fill')!, todo = { duration: 3600 }, brota = { transform: 'scale(0)', opacity: 1, offset: 0.86, easing: 'cubic-bezier(.2, 1.5, .4, 1)' };
  const planta = m.querySelector<SVGGElement>('.planta')!, tiesto = m.querySelector<SVGGElement>('.tiesto')!;
  for (const p of [planta, tiesto]) p.style.transformOrigin = `${cx}px 0px`;
  tiesto.animate([{ opacity: 1 }, { opacity: 0, offset: 0.01 }, { opacity: 0, transform: 'scale(0)', offset: 0.85 }, brota, { transform: 'none', opacity: 1 }], todo);
  planta.animate([{ transform: 'none', opacity: 1, easing: 'ease-in' }, { transform: 'translate(3px, 9px) rotate(24deg)', opacity: 1, offset: 0.07 }, { transform: 'translate(3px, 9px) rotate(24deg)', opacity: 1, offset: 0.76 }, { transform: 'translate(3px, 9px) rotate(24deg)', opacity: 0, offset: 0.84 }, { transform: 'scale(0)', opacity: 0, offset: 0.85 }, brota, { transform: 'none', opacity: 1 }], todo);
  const trozos = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  trozos.innerHTML = `<ellipse cx="${cx}" cy="-1" rx="9" ry="2.6" fill="#5a3a22"/>${['M-4 -3L3 -4L1 3z', 'M-3 -3L4 -1L-1 3z', 'M-4 0L1 -4L4 2z', 'M-3 -2L3 -3L2 3L-2 2z', 'M-2 -3L4 0L-3 2z', 'M-3 1L0 -4L3 1z'].map((d) => `<path d="${d}" fill="${color}" stroke="#33241a" stroke-width=".5"/>`).join('')}`;
  g.append(trozos);
  trozos.querySelectorAll('path').forEach((t, k) => { const a = (k - 2.5) * 5.4, giro = (k % 2 ? 1 : -1) * (120 + k * 40); t.animate([{ transform: `translate(${cx + a * 0.4}px, -8px)`, easing: 'ease-out' }, { transform: `translate(${cx + a}px, ${-20 - (k % 3) * 4}px) rotate(${giro / 2}deg)`, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${cx + a * 1.5}px, ${-1 + (k % 2) * 2}px) rotate(${giro}deg)` }], { duration: 460, fill: 'both' }); });
  trozos.animate([{ opacity: 1 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], { duration: 3000, fill: 'forwards' }).onfinish = () => trozos.remove();
}
/** Caen todas las naranjas, ruedan un poco y vuelven a salir. */
function sacudir(g: SVGGElement) {
  sonar('caen');
  if (QUIETO.matches) return;
  g.animate([0, -2.2, 2.2, -1.6, 1.2, 0].map((a) => ({ transform: `scale(${ESCALA_AFUERA}) rotate(${a}deg)` })), { duration: 380 });
  g.querySelectorAll<SVGCircleElement>('.frutas circle').forEach((n, k) => {
    const cae = -4 + (k % 3) * 2.5 - Number(n.getAttribute('cy')), rueda = (k % 2 ? 1 : -1) * (3 + (k * 5) % 13), en = (dx: number, dy: number) => `translate(${dx}px, ${dy}px)`;
    n.style.transformBox = 'fill-box'; n.style.transformOrigin = 'center';
    n.animate([{ transform: en(0, 0), easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: en(0, cae), offset: 0.11, easing: 'ease-out' }, { transform: en(rueda * 0.5, cae - 9), offset: 0.15, easing: 'ease-in' }, { transform: en(rueda, cae), offset: 0.19 }, { transform: en(rueda * 1.3, cae), offset: 0.3 }, { transform: en(rueda * 1.3, cae), opacity: 1, offset: 0.72 }, { transform: en(rueda * 1.3, cae), opacity: 0, offset: 0.78 }, { transform: `${en(0, 0)} scale(0)`, opacity: 0, offset: 0.79 }, { transform: `${en(0, 0)} scale(0)`, opacity: 1, offset: 0.8, easing: 'cubic-bezier(.2, 1.4, .4, 1)' }, { transform: `${en(0, 0)} scale(1)`, opacity: 1 }], { duration: 4200, delay: 120 + k * 45 });
  });
}
/** Una moneda da vueltas en el aire y cae al agua. */
function pedirDeseo(g: SVGGElement) {
  sonar('moneda');
  if (QUIETO.matches) return;
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  n.innerHTML = '<g class="va"><g class="gira"><circle r="6" fill="#f2b632" stroke="#8a5a12" stroke-width="1.4"/><circle r="3.4" fill="#ffd95a"/></g></g><g class="salta" opacity="0"><ellipse cx="14" cy="-20" rx="9" ry="2.6" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M8 -23l-4 -9M14 -24v-12M20 -23l4 -9" stroke="#e8f8fb" stroke-width="2.4" stroke-linecap="round"/></g>';
  g.append(n);
  n.querySelector('.va')!.animate([{ transform: 'translate(-34px, -8px)', easing: 'ease-out' }, { transform: 'translate(-8px, -92px)', offset: 0.5, easing: 'ease-in' }, { transform: 'translate(14px, -21px)', opacity: 1, offset: 0.98 }, { transform: 'translate(14px, -19px)', opacity: 0 }], { duration: 780, fill: 'forwards' });
  n.querySelector('.gira')!.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.12)' }, { transform: 'scaleX(1)' }], { duration: 200, iterations: 4 });
  n.querySelector('.salta')!.animate([{ opacity: 1, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(-3px)', offset: 0.4 }, { opacity: 0, transform: 'translateY(2px)' }], { duration: 520, delay: 770 }).onfinish = () => n.remove();
}

const SVG = 'http://www.w3.org/2000/svg';
/** El patio de la finca: encima del mapa se dibuja solo el adorno que está haciendo lo suyo, y al terminar vuelve a quedar pintado con la casa. */
export class PatioVivo {
  private readonly vivos = new Map<IdPuesto, { g: SVGGElement; hasta: number }>();
  private readonly capa = document.createElementNS(SVG, 'svg');
  private reloj = 0;
  constructor(private readonly mundo: Mundo, private readonly camara: Camara, private readonly vista: Vista, lienzo: HTMLCanvasElement) {
    this.capa.setAttribute('viewBox', '0 0 480 400'); this.capa.setAttribute('class', 'patio-vivo'); this.capa.setAttribute('aria-hidden', 'true');
    lienzo.after(this.capa); this.capa.style.display = 'none';
  }
  private get sitio() { return this.mundo.mapa.adornos.find((a) => a.tipo === 'casa'); }
  /** El adorno que responde en ese punto del mapa, si hay alguno. */
  en(x: number, y: number): IdPuesto | null {
    const a = this.sitio; if (!a) return null;
    const u = (x - a.x) / a.w * 480, v = (y - a.y) / a.h * 400;
    return puestasEn(this.mundo.casa, {}, 'afuera').reverse().find((q) => { const c = cajaDe(q.id, q.x, q.y); return responde(q.id) && u >= c.x && u <= c.x + c.w && v >= c.y && v <= c.y + c.h; })?.id ?? null;
  }
  tocar(id: IdPuesto, px: number): string {
    const q = puestasEn(this.mundo.casa, {}, 'afuera').find((z) => z.id === id)!, g = document.createElementNS(SVG, 'g');
    g.setAttribute('transform', `translate(${q.x} ${q.y})`); g.innerHTML = `<g>${mueble(id)}</g>`;
    if (id === 'farol') { const dice = jugar(id, g); this.vista.repintarCasa(); return dice; }
    this.vivos.get(id)?.g.remove(); this.capa.append(g); this.capa.style.display = '';
    this.vivos.set(id, { g, hasta: performance.now() + DURA[id]! + 150 });
    this.vista.repintarCasa([...this.vivos.keys()]);
    cancelAnimationFrame(this.reloj); this.seguir();
    return jugar(id, g, px);
  }
  /** Va pegado al mapa aunque lo muevan o lo acerquen. */
  private readonly seguir = () => {
    const a = this.sitio!, { escala, ancho, alto, x, y } = this.camara, ahora = performance.now();
    Object.assign(this.capa.style, { left: `${(a.x - x) * escala + ancho / 2}px`, top: `${(a.y - y) * escala + alto / 2}px`, width: `${a.w * escala}px`, height: `${a.h * escala}px` });
    const acaban = [...this.vivos].filter(([, v]) => v.hasta < ahora);
    if (acaban.length) {
      for (const [id] of acaban) this.vivos.delete(id);
      // Se quita cuando ya está pintado abajo, para que no parpadee.
      this.vista.repintarCasa([...this.vivos.keys()], () => { for (const [, v] of acaban) v.g.remove(); if (!this.capa.childElementCount) { cancelAnimationFrame(this.reloj); this.capa.style.display = 'none'; } });
    }
    this.reloj = requestAnimationFrame(this.seguir);
  };
}
