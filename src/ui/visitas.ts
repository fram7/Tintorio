import { COMPRADORES, type IdComprador } from '../data/catalogo';
import { CELULAR } from '../render/marcas/nequi.js';
import type { Vista } from '../render/vista';
import { historia } from '../save/fincas';
import type { Mundo } from '../sim/mundo';
import { sonar } from '../sonido';

/** Lo que se puede apagar en Ajustes, cada cosa por aparte. */
export type Visita = 'nequi' | 'rappi';
const LLAVE = 'pachorio-visitas', prendidas: Record<Visita, boolean> = { nequi: true, rappi: true };
try { const v = JSON.parse(localStorage.getItem(LLAVE) ?? 'null') as Partial<typeof prendidas> | null; for (const k of ['nequi', 'rappi'] as const) if (typeof v?.[k] === 'boolean') prendidas[k] = v[k]; } catch { /* Se quedan prendidas. */ }
export const recibe = (v: Visita) => prendidas[v];
export function recibir(v: Visita, si: boolean) { prendidas[v] = si; try { localStorage.setItem(LLAVE, JSON.stringify(prendidas)); } catch { /* Vale hasta cerrar. */ } }

/** Cada cuánto pasa Rappi: seis minutos de reloj, no de juego. Así no se acelera al jugar a 3× o 10×. */
const CADA = 6 * 60, ESPERA = 40;
/** La moto de Rappi: cada seis minutos de reloj pasa por un tinto. Si nadie la atiende, se va sin castigo. */
export class Domicilio {
  private falta = CADA;
  private va: { fase: 'llega' | 'espera' | 'sale'; x: number; queda: number } | null = null;
  constructor(private readonly mundo: Mundo, private readonly vista: Vista, private readonly decir: (t: string) => void, private readonly seVe: (x: number, y: number) => boolean) {}
  /** Donde para: en el patio, frente a la casa. */
  private get puesto() { const a = this.mundo.mapa.adornos.find((q) => q.tipo === 'casa'); return a ? { x: a.x + a.w * 0.52, y: a.y + a.h * 0.99 } : null; }
  llamar() { this.va = { fase: 'llega', x: 16, queda: ESPERA }; }
  avanzar(segundos: number) {
    const m = this.mundo, p = this.puesto;
    if (!p) return;
    if (!recibe('rappi')) { if (this.va) { this.va = null; this.vista.ponerMoto(null); } this.falta = CADA; return; }
    if (!this.va) {
      this.falta -= segundos;
      if (this.falta > 0) return;
      this.falta = CADA;
      if (!m.gana()) return; // Sin ventas no hay café para llevar.
      this.llamar();
    }
    const v = this.va!;
    if (v.fase === 'llega') { v.x -= Math.max(0.6, v.x * 1.6) * segundos; if (v.x <= 0) { v.x = 0; v.fase = 'espera'; sonar('clic'); if (!this.seVe(p.x, p.y)) this.decir('Llegó Rappi a la casa por un café'); } }
    else if (v.fase === 'espera') { v.queda -= segundos; if (v.queda <= 0) v.fase = 'sale'; }
    else { v.x -= (2 + Math.abs(v.x) * 1.4) * segundos; if (v.x < -16) { this.va = null; this.vista.ponerMoto(null); return; } }
    this.vista.ponerMoto({ x: p.x + v.x, y: p.y, alfa: Math.min(1, (16 - Math.abs(v.x)) / 5), queda: v.fase === 'espera' ? v.queda / ESPERA : 0 });
  }
  /** Si la tocaron, se lleva el café, paga y sigue. */
  tocar(x: number, y: number): boolean {
    const p = this.puesto, v = this.va;
    if (!p || !v || v.fase === 'sale' || Math.abs(x - p.x - v.x) > 1.6 || Math.abs(y - p.y) > 0.9) return false;
    const da = this.mundo.cobrarDomicilio(); v.fase = 'sale';
    sonar('moneda'); this.vista.saltarMonedas(p.x + v.x, p.y); this.decir(`+${da.toLocaleString('de-DE')}, y gracias por el café`);
    return true;
  }
}

/** Nequi se asoma cuando una venta bate el récord de la finca. Solo avisa: esa plata ya entró. */
export class AvisoPlata {
  readonly marco = document.createElement('div');
  private quita = 0;
  constructor(private readonly tapado: () => boolean) {
    this.marco.className = 'plata-llega'; this.marco.hidden = true; this.marco.setAttribute('role', 'status');
    this.marco.innerHTML = `<div class="cel">${CELULAR}</div>`;
  }
  mostrar(monto: number, quien: IdComprador) {
    if (!recibe('nequi')) return;
    if (this.tapado()) { clearTimeout(this.quita); this.marco.hidden = true; this.quita = window.setTimeout(() => this.mostrar(monto, quien), 400); return; } // Espera a que se vea.
    const pon = (q: string, t: string) => { this.marco.querySelector(q)!.textContent = t; }, { nombre } = historia(), h = new Date();
    pon('.hola', nombre ? `Hola, ${nombre}` : 'Hola'); pon('.monto', `$ ${Math.round(monto).toLocaleString('de-DE')}`); pon('.de', `De ${COMPRADORES[quien].nombre.replace(/^La /, 'la ').replace('Exportador', 'un exportador')}`); pon('.hora', `${h.getHours() % 12 || 12}:${String(h.getMinutes()).padStart(2, '0')}`);
    clearTimeout(this.quita); this.marco.classList.remove('va'); this.marco.hidden = false; void this.marco.offsetWidth; this.marco.classList.add('va'); sonar('nequi');
    this.quita = window.setTimeout(() => this.cerrar(), 3400);
  }
  private cerrar() { clearTimeout(this.quita); this.marco.classList.remove('va'); this.quita = window.setTimeout(() => { this.marco.hidden = true; }, 450); }
}
