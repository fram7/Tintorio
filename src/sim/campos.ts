import { abonar, MATA, RECIBO, RECOLECTOR, SIEMBRA, valorDe, type Niveles, ROYA, LOTE, VARIEDADES, deVariedad, franja, suma, type TipoObjeto, type Variedad } from '../data/catalogo';
import { azar, Suelo, type CampoMapa } from './mapa';
import { esLote, type Lote, type Mundo, type Recibo } from './mundo';

/** Lo que cambia con el tiempo en un campo; es lo que se guarda y se deshace. */
export interface Siembra {
  variedad: Variedad | null;
  /** Pasos desde la siembra, hasta que la mata da café. */
  edad: number;
  /** Madurez de cada mata, de 0 a 1, por filas. Solo se cosecha en 1. */
  matas: number[];
  abono: number; abonoPremium: number; fertilizante: number; mejora: number; efecto: number; roya: number;
  /** Lo que costó la semilla; se devuelve al arrancar. */
  pagado: number;
  /** Kilos cogidos desde que se sembró. */
  cogido: number;
}
export interface Campo extends CampoMapa, Siembra { tipo: 'campo'; id: number; produccion: number }

export type FaseRecolector = 'busca' | 'va' | 'corta' | 'vuelve';
export interface Recolector {
  x: number; y: number;
  /** Dónde estaba en el paso anterior, para dibujarlo sin saltos. */
  px: number; py: number;
  fase: FaseRecolector;
  campo: number; mata: number;
  /** Lote del Valle al que va, si no es un campo: su casilla más uno, que no cambia al guardar. */
  lote?: number;
  carga: number;
  lleva: TipoObjeto | null;
  cuenta: number;
}

export const vacio = (): Siembra => ({ variedad: null, edad: 0, matas: [], abono: 0, abonoPremium: 0, fertilizante: 0, mejora: LOTE.mejoraAbono, efecto: 0, roya: 0, pagado: 0, cogido: 0 });
export const copiar = ({ variedad, edad, matas, abono, abonoPremium, fertilizante = 0, mejora, efecto, roya, pagado, cogido }: Siembra): Siembra => ({ variedad, edad, matas: [...matas], abono, abonoPremium, fertilizante, mejora, efecto, roya, pagado, cogido });
export const crearCampo = (m: CampoMapa, id: number, altura: number): Campo => ({ ...m, ...vacio(), tipo: 'campo', id, produccion: franja(altura).produccion });
export const areaDe = (c: CampoMapa) => c.w * c.h;
export const abonoMaximo = (c: CampoMapa) => Math.ceil(LOTE.abonoMaximo * areaDe(c) / 9);
export const costoFumigar = (c: CampoMapa) => Math.ceil(ROYA.fumigar * areaDe(c) / 9);
/** Las matas de un campo no maduran al tiempo: por eso hay que volver a pasar. */
export const matasNuevas = (c: CampoMapa) => Array.from({ length: areaDe(c) }, (_, i) => 0.15 + azar(i, c.x, c.y) * 0.8);
export const vigorDe = (c: Siembra) => (c.efecto > 0 ? c.mejora : 1) * (1 - ROYA.resta * c.roya / ROYA.ticks);
/** Kilos por minuto que da el campo. */
export const rindeCampo = (c: Campo, m?: Mundo) => (c.variedad ? daria(c, c.variedad, m) * vigorDe(c) : 0);
/** Kilos por minuto que daría sano y sin abono con esa variedad. */
export const daria = (c: Campo, v: Variedad, m?: Mundo) => (m?.rinde() ?? 1) * areaDe(c) * MATA.kilos * 1200 / MATA.ticks * c.produccion * VARIEDADES[v].rinde;
export const maduras = (c: Campo) => (c.edad < MATA.crece ? 0 : c.matas.reduce((n, m) => n + (m >= 1 ? 1 : 0), 0));

export function moverCampo(m: Mundo, c: Campo) {
  if (!c.variedad) return;
  const crece = c.edad < MATA.crece;
  if (!crece && c.matas.every((m) => m >= 1)) return; // Lleno: no gasta abono.
  const da = c.efecto <= 0 && abonar(c, c.variedad);
  // Un kilo alcanza menos en un campo más grande.
  if (da) { c.mejora = da; c.efecto = LOTE.ticksPorAbono * 9 / areaDe(c); }
  const v = VARIEDADES[c.variedad];
  // A las matas recién sembradas no les da.
  if (v.roya && (!crece || c.efecto > 0)) c.roya = Math.min(ROYA.ticks, Math.max(0, c.roya + (c.efecto > 0 ? -ROYA.cura : m.sola ? 0 : m.efecto('sombra'))));
  if (c.efecto > 0) c.efecto--;
  if (crece) { c.edad++; return; }
  const paso = m.rinde() * c.produccion * v.rinde * vigorDe(c) / MATA.ticks;
  for (let i = 0; i < c.matas.length; i++) if (c.matas[i]! < 1) c.matas[i] = Math.min(1, c.matas[i]! + paso);
}

/** Donde espera cada recolector: en dos filas, frente al recibo. */
const puesto = (r: { x: number; y: number }, n: number) => ({ x: r.x + 0.35 + n % 3 * 0.65, y: r.y + 2.3 + Math.floor(n / 3) * 0.55 });
/** Sale por la puerta de su casa. */
export const nuevoRecolector = (x: number, y: number, n: number): Recolector => { const p = puesto({ x, y }, n); return { ...p, px: p.x, py: p.y, fase: 'busca', campo: 0, mata: 0, carga: 0, lleva: null, cuenta: n * 7 }; };

interface Lugar { x: number; y: number; nivel?: Niveles }
const alcanza = (r: Lugar, x: number, y: number, w: number, h: number) =>
  Math.max(x - (r.x + 1), r.x - (x + w - 1), y - (r.y + 1), r.y - (y + h - 1)) <= valorDe(r, 'alcance');
/** Campos a los que llegan los recolectores de un recibo. */
export const camposCerca = (m: Mundo, r: Lugar) => m.campos.filter((c) => alcanza(r, c.x, c.y, c.w, c.h) && !separa(m, r, c));
/** Campos que quedan cerca, pero al otro lado de un río o un barranco. */
export const camposAlOtroLado = (m: Mundo, r: Lugar) => m.campos.filter((c) => alcanza(r, c.x, c.y, c.w, c.h) && separa(m, r, c));
const fijar = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** La gente no cruza agua ni barrancos: se mira en línea recta, a lo más cercano del campo y a su centro. */
function separa(m: Mundo, r: Lugar, c: CampoMapa): boolean {
  const x = r.x + 1, y = r.y + 1;
  for (const [i, j] of [[fijar(x, c.x + 0.5, c.x + c.w - 0.5), fijar(y, c.y + 0.5, c.y + c.h - 0.5)], [c.x + c.w / 2, c.y + c.h / 2]] as const) {
    const n = Math.ceil(Math.hypot(i - x, j - y) * 2);
    for (let k = 1; k < n; k++) {
      const s = m.mapa.suelo[m.mapa.indice(Math.floor(x + (i - x) * k / n), Math.floor(y + (j - y) * k / n))];
      if (s === Suelo.Agua || s === Suelo.Barranco) return true;
    }
  }
  return false;
}
export const lotesCerca = (m: Mundo, r: Lugar) => [...m.lotes].filter((l) => alcanza(r, l.x, l.y, 3, 3));
/** Variedades sembradas al alcance del Recibo. */
export const variedadesCerca = (m: Mundo, r: Lugar): Variedad[] => {
  const hay = new Set<Variedad>();
  for (const c of camposCerca(m, r)) if (c.variedad) hay.add(c.variedad);
  for (const l of lotesCerca(m, r)) hay.add(SIEMBRA[l.tipo]);
  return (Object.keys(VARIEDADES) as Variedad[]).filter((v) => hay.has(v));
};
/** Lo que corta de verdad el Recibo: lo escogido que tenga cerca; si nada de lo escogido está cerca, corta todo. */
export const filtroRecibo = (m: Mundo, r: Recibo): ReadonlySet<Variedad> | null => {
  if (!r.recibe?.length) return null;
  const cerca = variedadesCerca(m, r), activas = r.recibe.filter((v) => cerca.includes(v));
  return activas.length ? new Set(activas) : null;
};
/** Kilos que caben en un recibo. */
export const cupoRecibo = (r: Recibo) => Math.max(RECIBO.minimo, RECIBO.cupoPorPersona * r.recolectores.length);
/** Qué tan rápido cortan: la mejora del recibo por el sueldo. */
const rapidez = (m: Mundo, r: Recibo) => valorDe(r, 'oficio') * m.efecto('almuerzo');
/** Kilos por minuto que coge la gente de un recibo si el café está cerca y maduro. Es aproximado: depende de cuánto caminen. */
export const cosechaDe = (m: Mundo, r: Recibo) => {
  // Cada mata pide cortar y caminar; llevar el canasto lleno al recibo se reparte entre más kilos si es más grande.
  const base = RECOLECTOR.canasto, matas = base / MATA.kilos, corta = matas * RECOLECTOR.corta, camina = base * 1200 / RECOLECTOR.rinde - corta, canasto = m.efecto('canastos');
  const viaje = camina * 0.6, entre = camina - viaje;
  return r.recolectores.length * canasto * 1200 / ((corta / rapidez(m, r) + entre / m.efecto('descanso')) * canasto / base + viaje / m.efecto('descanso'));
};

/** Acerca al recolector; devuelve true cuando llega. */
function caminar(m: Mundo, p: Recolector, x: number, y: number) {
  const paso = RECOLECTOR.paso * m.efecto('descanso');
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
  if (d <= paso) { p.x = x; p.y = y; return true; }
  p.x += dx / d * paso; p.y += dy / d * paso;
  return false;
}

/** Lo maduro más cercano que nadie más esté cosechando. En el canasto no se mezclan variedades. */
function buscarMata(m: Mundo, r: Recibo, p: Recolector, filtro: ReadonlySet<Variedad> | null): boolean {
  const ocupadas = new Set<number>(), enLote = new Map<number, number>();
  for (const o of m.recibos) for (const q of o.recolectores) if (q !== p && (q.fase === 'va' || q.fase === 'corta')) {
    if (q.lote) enLote.set(q.lote, (enLote.get(q.lote) ?? 0) + 1); else ocupadas.add(q.campo * 1000 + q.mata);
  }
  let cerca = Infinity;
  for (const c of camposCerca(m, r)) {
    if (!c.variedad || (filtro && !filtro.has(c.variedad)) || c.edad < MATA.crece || (p.lleva && deVariedad('cereza', c.variedad) !== p.lleva)) continue;
    c.matas.forEach((madurez, i) => {
      if (madurez < 1 || ocupadas.has(c.id * 1000 + i)) return;
      const d = Math.hypot(c.x + i % c.w + 0.5 - p.x, c.y + Math.floor(i / c.w) + 0.5 - p.y);
      if (d < cerca) { cerca = d; p.campo = c.id; p.mata = i; p.lote = undefined; }
    });
  }
  for (const l of lotesCerca(m, r)) {
    if (filtro && !filtro.has(SIEMBRA[l.tipo])) continue;
    const van = enLote.get(casillaDe(m, l)) ?? 0;
    if (l.kilos < MATA.kilos * (van + 1) || (p.lleva && cerezaDe(l) !== p.lleva)) continue;
    const d = Math.hypot(l.x + 1.5 - p.x, l.y + 1.5 - p.y);
    if (d < cerca) { cerca = d; p.lote = casillaDe(m, l); p.mata = (Math.floor(l.kilos / MATA.kilos) * 4 + van) % 9; }
  }
  return cerca < Infinity;
}
const casillaDe = (m: Mundo, l: Lote) => m.mapa.indice(l.x, l.y) + 1;
const cerezaDe = (l: Lote) => deVariedad('cereza', SIEMBRA[l.tipo]);

/** La mata que escogió, si todavía está y tiene café; `coger` la deja vacía. */
function mataDe(m: Mundo, p: Recolector): { x: number; y: number; cereza: TipoObjeto; coger: () => void } | null {
  if (p.lote) {
    const l = m.en((p.lote - 1) % m.mapa.ancho, Math.floor((p.lote - 1) / m.mapa.ancho));
    return esLote(l) && l.kilos >= MATA.kilos ? { x: l.x + p.mata % 3 + 0.5, y: l.y + Math.floor(p.mata / 3) + 0.62, cereza: cerezaDe(l), coger: () => { l.kilos -= MATA.kilos; l.cogido += MATA.kilos; } } : null;
  }
  const c = m.campos[p.campo];
  return c?.variedad && (c.matas[p.mata] ?? 0) >= 1 ? { x: c.x + p.mata % c.w + 0.5, y: c.y + Math.floor(p.mata / c.w) + 0.62, cereza: deVariedad('cereza', c.variedad), coger: () => { c.matas[p.mata] = 0; c.cogido += MATA.kilos; } } : null;
}

export function moverRecibo(m: Mundo, r: Recibo) {
  let activos = 0, esperan = 0;
  const filtro = filtroRecibo(m, r);
  r.recolectores.forEach((p, n) => {
    p.px = p.x; p.py = p.y;
    if (p.cuenta > 0) { p.cuenta--; if (p.fase !== 'busca') activos++; return; }
    const sitio = puesto(r, n);
    if (p.fase === 'busca') {
      if (p.carga < m.efecto('canastos') && buscarMata(m, r, p, filtro)) p.fase = 'va';
      else if (p.carga) p.fase = 'vuelve';
      else if (caminar(m, p, sitio.x, sitio.y)) p.cuenta = 20; // Sin nada maduro, espera junto al recibo.
      return;
    }
    activos++;
    if (p.fase === 'va') {
      // El café se pudo arrancar mientras iba en camino.
      const mata = mataDe(m, p);
      if (!mata || (p.lleva && mata.cereza !== p.lleva)) p.fase = 'busca';
      else if (caminar(m, p, mata.x, mata.y)) { p.fase = 'corta'; p.cuenta = Math.round(RECOLECTOR.corta / rapidez(m, r)); }
    } else if (p.fase === 'corta') {
      p.fase = 'busca';
      const mata = mataDe(m, p);
      if (!mata || (p.lleva && mata.cereza !== p.lleva)) return;
      mata.coger();
      p.lleva = mata.cereza;
      p.carga += MATA.kilos;
      m.contar(p.lleva, MATA.kilos);
    } else if (caminar(m, p, sitio.x, r.y + 1.9)) {
      if (suma(r.salida) + p.carga > cupoRecibo(r)) { esperan++; return; }
      if (p.lleva) r.salida[p.lleva] = (r.salida[p.lleva] ?? 0) + p.carga;
      p.carga = 0; p.lleva = null; p.fase = 'busca';
    }
  });
  const quietos = r.recolectores.reduce((n, p) => n + +(p.fase === 'busca' && !p.carga), 0);
  r.uso.anotar(m.tick, r.recolectores.length - quietos - esperan, quietos, esperan);
  if (m.tick % 20 === 0 || esperan) r.estado = !r.recolectores.length ? 'sin-gente' : esperan === r.recolectores.length ? 'salida-llena' : activos ? 'trabajando' : camposCerca(m, r).some((c) => c.variedad) || lotesCerca(m, r).length ? 'falta-insumo' : 'sin-lotes';
}
