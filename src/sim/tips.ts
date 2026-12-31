import { ROYA, type TipoEdificio } from '../data/catalogo';
import { malDestino, type MalDestino } from './destinos';
import { esBanda, esBrazo, type Banda, type Brazo, type Mundo } from './mundo';

/** Algo que el abuelo dice justo cuando pasa, con el sitio y la pieza que lo arregla. */
export interface Tip { id: 'gancho' | 'roya' | 'destino'; /** Con qué se recuerda, si el mismo tip sirve para varias cosas. */ clave?: string; dice: string; pieza?: TipoEdificio; x: number; y: number; lado: number; alto: number }

/** Pasos que un brazo lleva con algo en la mano sin poder soltarlo para que valga la pena hablar. */
const TRANCADO = 400;
/** Lo que espera un brazo que no sirve, y cuántos intentos seguidos bastan para no esperar. */
const SIN_SERVIR = 160, INTENTOS = 3;

/** Va revuelto lo que lleva una línea de bandas que nadie filtra. */
function revuelta(m: Mundo, desde: Banda): boolean {
  const tipos = new Set<string>(), vistas = new Set<Banda>();
  for (let b: Banda | null = desde; b && !vistas.has(b) && vistas.size < 80; b = b.siguiente ?? b.par) {
    if (b.tipo === 'filtro' || b.tipo === 'divisor') return false;
    vistas.add(b); for (const o of b.objetos) tipos.add(o.tipo);
  }
  return tipos.size > 1 && ![...m.entidades.values()].some((e) => esBrazo(e) && e.filtro && vistas.has(m.puntas(e).origen as Banda));
}

export class Tips {
  private readonly dichos = new Set<string>();
  private trancados = new Map<Brazo, number>();
  /** Los brazos que no sirven, y desde cuándo. */
  private inutiles = new Map<Brazo, number>();
  /** Cuántos brazos distintos se han probado para lo mismo: quien pone y quita no espera. */
  private readonly intentos = new Map<string, Set<Brazo>>();
  constructor(private readonly mundo: Mundo) {}
  /** Cada tip se dice una vez por visita. Quien pregunta avisa con `dicho` cuando de verdad lo mostró. */
  dicho(t: Tip) { this.dichos.add(t.clave ?? t.id); }
  private destino(): Tip | null {
    const m = this.mundo, antes = this.inutiles; this.inutiles = new Map(); let tip: Tip | null = null;
    for (const b of m.entidades.values()) if (esBrazo(b)) {
      const mal: MalDestino | null = malDestino(m, b); if (!mal) continue;
      const desde = antes.get(b) ?? m.tick, sale = mal.clave.split('>')[0]!, van = this.intentos.get(sale) ?? new Set<Brazo>(); this.inutiles.set(b, desde); this.intentos.set(sale, van.add(b));
      if (!tip && !this.dichos.has(mal.clave) && (m.tick - desde >= SIN_SERVIR || van.size >= INTENTOS)) { van.clear(); tip = { id: 'destino', clave: mal.clave, dice: mal.dice, pieza: mal.pieza, x: b.x, y: b.y, lado: 1, alto: 1 }; }
    }
    return tip;
  }
  revisar(): Tip | null {
    const m = this.mundo, antes = this.trancados; this.trancados = new Map();
    let tip: Tip | null = null;
    for (const b of m.entidades.values()) if (esBrazo(b) && b.fase === 'soltar' && b.mano) {
      const desde = antes.get(b) ?? m.tick; this.trancados.set(b, desde);
      if (tip || this.dichos.has('gancho') || b.filtro || m.tick - desde < TRANCADO || !m.mejoras.has('gancho')) continue;
      const { origen, destino } = m.puntas(b);
      // Solo si de donde toma salen dos cosas: ahí es donde un brazo común agarra de todo.
      if (!origen || !('salida' in origen) || Object.keys(origen.salida).length < 2 || !destino || destino.tipo === 'campo' || !esBanda(destino) || !revuelta(m, destino)) continue;
      tip = { id: 'gancho', dice: 'Ese brazo coge de todo y tranca la banda. Cámbialo por un gancho filtro', pieza: 'gancho', x: b.x, y: b.y, lado: 1, alto: 1 };
    }
    tip ??= this.destino();
    if (tip || this.dichos.has('roya') || !m.mejoras.has('abono')) return tip;
    const c = m.campos.find((k) => k.variedad && k.roya > ROYA.ticks * 0.2 && k.efecto <= 0);
    if (!c) return null;
    const que = c.variedad === 'geisha' ? 'Ponle abono premium y fertilizante' : c.variedad === 'sl28' ? 'Ponle abono premium' : 'Ponle abono';
    const hay = [...m.entidades.values()].some((e) => e.tipo === 'compostera');
    return { id: 'roya', dice: `Eso es roya. ${que} con un brazo y no vuelve`, pieza: hay ? 'brazo' : 'compostera', x: c.x, y: c.y, lado: c.w, alto: c.h };
  }
}
