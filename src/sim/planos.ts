import type { Giro } from './mundo';
import { BRAZO, EDIFICIOS, pistasDe, type Filtro, type IdComprador, type Insumo, type Niveles, type Pista, type TipoBrazo, type TipoEdificio } from '../data/catalogo';
import { DX, DY, girar, type Dir } from './direcciones';
import { empaca, esBanda, esBrazo, vaEnPar, type Boca, type Mundo } from './mundo';

/** Una pieza dibujada, sin construir. */
export interface Plano { tipo: TipoEdificio; x: number; y: number; dir: Dir; boca?: Boca; sigue?: Dir | null; filtro?: Filtro | null; exceso?: boolean; dobla?: Giro; primero?: Giro | null; aparta?: Giro | null; comprador?: IdComprador; pide?: Insumo | null; /** Al copiar se conservan las mejoras. */ nivel?: Niveles }
export type Espera = 'plata' | 'mejora' | 'sitio';

const seTocan = (a: Plano, b: Plano) => { const l = EDIFICIOS[a.tipo].lado, k = EDIFICIOS[b.tipo].lado; return a.x < b.x + k && b.x < a.x + l && a.y < b.y + k && b.y < a.y + l; };
const cubre = (p: Plano, x: number, y: number) => x >= p.x && y >= p.y && x < p.x + EDIFICIOS[p.tipo].lado && y < p.y + EDIFICIOS[p.tipo].lado;

/** Sube o baja un nivel a los planos marcados, hasta el tope de la finca. Devuelve la lista nueva y cuántos cambiaron. */
export function subirBajarNiveles(lista: readonly Plano[], marcados: readonly Plano[], sube: boolean, tope: number): { lista: Plano[]; cambiados: number } {
  let cambiados = 0;
  const nueva = lista.map((p) => {
    if (!marcados.includes(p)) return p;
    const nivel: Niveles = { ...(p.nivel ?? {}) };
    let movio = false;
    for (const k of pistasDe(p.tipo)) {
      const n = nivel[k] ?? 0, nn = sube ? (n >= tope ? n : n + 1) : Math.max(0, n - 1);
      if (nn === n) continue;
      movio = true; if (nn) nivel[k] = nn; else delete nivel[k];
    }
    if (!movio) return p;
    cambiados++;
    const resto = { ...p }; delete resto.nivel;
    return Object.keys(nivel).length ? { ...resto, nivel } : resto;
  });
  return { lista: nueva, cambiados };
}

/** El borrador de la fábrica: se dibuja sin gastar y se construye en el mismo orden, hasta donde alcance la plata. */
export class Planos {
  lista: readonly Plano[] = [];
  /** Automático: cada borrador se construye apenas alcance la plata. Si no, espera a que lo compren. */
  activo = false;
  /** Por qué no sigue. */
  espera: Espera | null = null;
  /** Cambia con la lista, para volver a dibujarla. */
  version = 0;

  constructor(private readonly mundo: Mundo) {}

  en(x: number, y: number): Plano | null { return this.lista.find((p) => cubre(p, x, y)) ?? null; }

  /** Cambia la lista completa: así deshacer es volver a la de antes. */
  cambiar(lista: readonly Plano[]) {
    this.mundo.historial.anotar({ clase: 'plano', antes: this.lista, despues: lista });
    this.lista = lista; this.version++;
    if (!lista.length) this.espera = null;
  }

  /** Lo que ya estaba dibujado debajo se reemplaza. */
  poner(p: Plano): boolean {
    if (this.mundo.impedimento(p.tipo, p.x, p.y, true)) return false;
    this.cambiar([...this.lista.filter((o) => !seTocan(o, p)), p]);
    return true;
  }

  /** Construye ya, o deja la pieza en borrador si no alcanza la plata. Devuelve false si quedó en borrador. */
  ponerYa(p: Plano, esperar = false): boolean {
    if (esperar || this.mundo.impedimento(p.tipo, p.x, p.y, false, p)) { this.poner(p); return false; }
    if (this.lista.some((o) => seTocan(o, p))) this.cambiar(this.lista.filter((o) => !seTocan(o, p)));
    this.hacer(p);
    return true;
  }

  /** Compra un borrador. Devuelve false si no alcanza o todavía no se puede. */
  comprar(p: Plano): boolean {
    const m = this.mundo;
    if (!m.disponible(p.tipo) || m.impedimento(p.tipo, p.x, p.y, false, p)) return false;
    this.cambiar(this.lista.filter((o) => o !== p));
    return this.hacer(p);
  }

  /** Compra todo lo que alcance, en el orden en que se dibujó. */
  comprarTodo(): number { return this.lista.filter((p) => this.comprar(p)).length; }

  private hacer(p: Plano): boolean {
    const m = this.mundo, e = m.construir(p.tipo, p.x, p.y, p.dir, p.boca, p.sigue);
    if (!e) return false;
    if (p.filtro && (esBanda(e) || esBrazo(e) || e.tipo === 'bodega' || empaca(e))) m.filtrar(e, p.filtro);
    if (p.primero != null && esBanda(e)) m.priorizar(e, p.primero);
    if (p.aparta && esBanda(e)) m.apartarPor(e, p.aparta);
    if (p.exceso && esBrazo(e)) m.soloExceso(e, true);
    if (esBrazo(e)) m.doblar(e, p.dobla ?? 0);
    if (p.comprador && e.tipo === 'muelle') m.venderA(e, p.comprador);
    for (const [pista, n] of Object.entries(p.nivel ?? {}) as [Pista, number][]) while ((e.nivel[pista] ?? 0) < n) if (!m.mejorar(e, pista)) break;
    if (p.pide !== undefined && e.tipo === 'tienda') m.pedir(e, p.pide); // Después de subirla: según el nivel, vende más.
    return true;
  }

  quitar(x: number, y: number): boolean {
    const p = this.en(x, y);
    if (p) this.cambiar(this.lista.filter((o) => o !== p));
    return !!p;
  }

  rotar(x: number, y: number, pasos = 1): boolean {
    const p = this.en(x, y);
    if (!p || !EDIFICIOS[p.tipo].gira || vaEnPar(p.tipo)) return false;
    this.cambiar(this.lista.map((o) => (o === p ? { ...o, dir: girar(o.dir, pasos) } : o)));
    return true;
  }

  /** Lo que cuesta construir todo, contando lo que todavía es gratis. */
  costo(lista: readonly Plano[] = this.lista): number {
    const porTipo = new Map<TipoEdificio, Plano[]>();
    for (const p of lista) porTipo.set(p.tipo, [...(porTipo.get(p.tipo) ?? []), p]);
    return [...porTipo].reduce((n, [tipo, lista]) => n + this.mundo.costoDe(tipo, lista).at(-1)!, 0);
  }

  /** Un brazo sale de lo último que se dibujó o construyó a su lado. */
  sugerirDir(x: number, y: number, tipo: TipoBrazo): Dir | null {
    const r = BRAZO[tipo].alcance;
    let mejor: Dir | null = null, cual = -1;
    for (let d = 0 as Dir; d < 4; d++) {
      const i = x - DX[d] * r, j = y - DY[d] * r, p = this.en(i, j), n = p ? this.lista.indexOf(p) + 1 : this.mundo.en(i, j) ? 0 : -1;
      if (n > cual) { cual = n; mejor = d as Dir; }
    }
    return mejor;
  }

  /** Construye en orden. Lo que falta por desbloquear o no cabe se salta; si no alcanza la plata, ahí espera. */
  avanzar(): number {
    const m = this.mundo, quedan: Plano[] = [], puestos: Plano[] = [];
    let espera: Espera | null = null;
    // Lo que otro cambio deshizo va en su propio paso, y nunca en mitad de lo que hace la persona.
    if (!this.lista.length || m.historial.abierto) return 0;
    const puede = this.lista.some((p) => m.disponible(p.tipo) && !m.impedimento(p.tipo, p.x, p.y, false, p));
    if (puede) m.historial.abrir();
    for (const [i, p] of this.lista.entries()) {
      if (!m.disponible(p.tipo)) { quedan.push(p); espera ??= 'mejora'; continue; }
      if (m.impedimento(p.tipo, p.x, p.y, true)) { quedan.push(p); espera ??= 'sitio'; continue; }
      if (m.impedimento(p.tipo, p.x, p.y, false, p)) { quedan.push(...this.lista.slice(i)); espera = 'plata'; break; }
      if (!this.hacer(p)) { quedan.push(p); espera ??= 'sitio'; continue; }
      puestos.push(p);
    }
    if (puestos.length) this.cambiar(quedan);
    if (puede) m.historial.cerrar();
    this.espera = quedan.length ? espera : null;
    return puestos.length;
  }
}
