import { COMPRADORES, EDIFICIOS, NOMBRE_OBJETO, PISTAS, VARIEDADES, type Pista, type TipoObjeto } from './data/catalogo';
import type { Mundo } from './sim/mundo';

/** Datos de juego para mejorarlo: anónimos, solo tras aceptar los términos y solo en la versión pública. Sin dirección configurada no hace nada. */
export type Valor = string | number | boolean;
/** `uuid`: al cerrar la página un evento puede salir dos veces; con él, el servicio descarta el repetido. */
export interface Evento { uuid: string; event: string; timestamp: string; properties: Record<string, Valor> }
interface Guardado { terminos: number; id: string; cola: Evento[]; visitas?: number; ultima?: number; dia?: string; hoy?: number }
type Caja = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
/** Si cambia lo que dicen los términos, se sube el número y se vuelven a mostrar. */
export const TERMINOS = 1;
const LLAVE = 'pachorio-datos';
const TOPE = 200;
/** Eventos por aparato al día: cuida el plan gratis (un millón al mes). Lo más valioso pasa siempre. */
export const TOPE_DIA = 300;
const SIEMPRE = new Set(['abre', 'paso', 'escuela', 'escuela_salta', 'escuela_termina', 'escuela_sigue', 'meta', 'compra_finca', 'completa', 'opina']);

export class Datos {
  private aceptados = false;
  private id = '';
  private cola: Evento[] = [];
  private enviando = false;
  private visitas = 0;
  private ultima = 0;
  private dia = '';
  private hoy = 0;
  /** Cuántas veces ha venido y hace cuántos días no venía. Recargar o cambiar de finca no es otra visita. */
  readonly visita: { visita: number; dias_sin_venir: number } = { visita: 1, dias_sin_venir: 0 };
  constructor(private readonly url: string, private readonly clave: string, private readonly caja: Caja, private readonly comunes: Record<string, Valor> = {}, private readonly pedir: typeof fetch = (...a) => fetch(...a)) {
    if (!this.activo) return;
    try { const g = JSON.parse(caja.getItem(LLAVE) ?? 'null') as Partial<Guardado> | null; if (g?.terminos === TERMINOS && g.id) { this.aceptados = true; this.id = String(g.id); this.cola = Array.isArray(g.cola) ? g.cola.slice(-TOPE) : []; this.visitas = g.visitas ?? 0; this.ultima = g.ultima ?? 0; this.dia = g.dia ?? ''; this.hoy = g.hoy ?? 0; } } catch { /* Se vuelven a mostrar. */ }
    const lejos = Date.now() - this.ultima;
    if (!this.ultima || lejos > 30 * 60_000) this.visitas++;
    this.visita = { visita: Math.max(1, this.visitas), dias_sin_venir: this.ultima ? Math.floor(lejos / 86_400_000) : 0 };
  }
  get activo() { return !!this.url && !!this.clave; }
  get falta() { return this.activo && !this.aceptados; }
  get comparte() { return this.activo && this.aceptados; }

  /** Se llama cuando la persona empieza a jugar con los términos a la vista. */
  aceptar() {
    if (!this.falta) return;
    this.aceptados = true; this.id = crypto.randomUUID();
    this.guardar(); void this.enviar();
  }
  /** Al borrar todo: se va el número, y nada lo vuelve a guardar al cerrar la página. */
  olvidar() { this.aceptados = false; this.id = ''; this.cola = []; if (this.activo) this.caja.removeItem(LLAVE); }
  /** Mientras no se hayan aceptado, solo queda en memoria. */
  anotar(event: string, properties: Record<string, Valor> = {}) {
    if (!this.activo) return;
    const dia = new Date().toISOString().slice(0, 10);
    if (dia !== this.dia) { this.dia = dia; this.hoy = 0; }
    if (this.hoy >= TOPE_DIA && !SIEMPRE.has(event)) return;
    this.hoy++; this.ultima = Date.now();
    this.cola.push({ uuid: crypto.randomUUID(), event, timestamp: new Date().toISOString(), properties: { ...this.comunes, ...properties } });
    if (this.cola.length > TOPE) this.cola.shift();
    this.guardar();
  }
  private guardar() { if (this.aceptados) try { this.caja.setItem(LLAVE, JSON.stringify({ terminos: TERMINOS, id: this.id, cola: this.cola, visitas: this.visitas, ultima: this.ultima, dia: this.dia, hoy: this.hoy } satisfies Guardado)); } catch { /* Sin espacio: la partida va primero. */ } }

  async enviar() {
    if (!this.comparte || !this.cola.length || this.enviando) return;
    this.enviando = true;
    const van = this.cola.slice(0, 40), id = this.id;
    try {
      const r = await this.pedir(`${this.url}/batch/`, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: this.clave, batch: van.map((e) => ({ ...e, distinct_id: id, properties: { ...e.properties, $process_person_profile: false, $geoip_disable: true } })) }) });
      // Lo que el servicio rechaza no se reintenta para siempre; si está caído, sí.
      if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429)) { this.cola = this.cola.filter((e) => !van.includes(e)); this.guardar(); }
    } catch { /* Sin internet: queda para después. */ } finally { this.enviando = false; }
  }
}

export interface Paso { texto: string; lista(m: Mundo): boolean }
/** Mira la finca cada tanto y anota lo que cambió. No toca la simulación. */
export class Observador {
  /** Primeros pasos ya hechos. Quitar la pieza después no los deshace. */
  private readonly dados = new Set<Paso>();
  private readonly vistos: Set<string>;
  private readonly usos: Record<string, number> = {};
  private readonly ritmos: Record<string, number> = {};
  private readonly motivos = new Set<string>();
  private activo = 0;
  private latido = 0;
  private ultimo = 0;
  private avance = 0;
  private salida = -Infinity;
  private cuadros = 0;
  private segundos = 0;
  constructor(private readonly datos: Datos, private readonly mundo: Mundo, private readonly partida: string, private readonly velocidad: () => number, private readonly pasos: readonly Paso[] = [], llegada: Record<string, Valor> = {}) {
    for (const p of pasos) if (p.lista(mundo)) this.dados.add(p);
    this.vistos = new Set(this.primeras().map(([clave]) => clave));
    this.anotar('abre', { nueva: mundo.tick === 0, ...datos.visita, ...llegada });
  }
  /** Todo lo que se cuenta una sola vez por finca: [clave, evento, datos]. */
  private primeras(): [clave: string, evento: string, mas: Record<string, Valor>][] {
    const m = this.mundo, r: [string, string, Record<string, Valor>][] = [];
    for (const h of m.casa.hitos) if (h.startsWith('meta-')) r.push([h, 'meta', { cumplida: m.logros.find((l) => l.id === h)?.texto ?? h }]);
    for (const x of m.mejoras) r.push([`mejora-${x}`, 'desbloquea', { mejora: x }]);
    for (const [id, n] of Object.entries(m.finca)) if (n) r.push([`finca-${id}-${n}`, 'mejora_finca', { mejora: id, nivel: n }]);
    for (const t of Object.keys(m.vendido) as TipoObjeto[]) if (m.vendido[t]) r.push([`vende-${t}`, 'primera_venta', { producto: NOMBRE_OBJETO[t] }]);
    for (const c of m.campos) if (c.variedad) r.push([`siembra-${c.variedad}`, 'siembra', { variedad: VARIEDADES[c.variedad].nombre }]);
    for (const id of Object.keys(m.casa.cosas)) r.push([`cosa-${id}`, 'decora', { que: id }]);
    if (m.casa.tamano) r.push([`casa-${m.casa.tamano}`, 'decora', { que: `casa ${m.casa.tamano + 1}` }]);
    const vistas = new Set<string>();
    for (const e of m.entidades.values()) {
      if (!vistas.has(e.tipo)) { vistas.add(e.tipo); r.push([`pieza-${e.tipo}`, 'primera_pieza', { pieza: EDIFICIOS[e.tipo].nombre }]); }
      if ('comprador' in e && !vistas.has(e.comprador)) { vistas.add(e.comprador); r.push([`compra-${e.comprador}`, 'comprador', { quien: COMPRADORES[e.comprador].nombre }]); }
      for (const p of Object.keys(e.nivel) as Pista[]) { const n = e.nivel[p] ?? 0, k = `sube-${e.tipo}-${p}-${n}`; if (n && !vistas.has(k)) { vistas.add(k); r.push([k, 'mejora_pieza', { pieza: EDIFICIOS[e.tipo].nombre, mejora: PISTAS[p].nombre, nivel: n }]); } }
    }
    return r;
  }
  /** Se suma y viaja en el siguiente resumen: un clic no es un evento. */
  uso(que: string) { this.usos[que] = (this.usos[que] ?? 0) + 1; }
  /** Quiso construir y no se pudo. Cada motivo se manda una vez por visita; los demás se cuentan. */
  noPudo(motivo: string) {
    this.uso('no_pudo');
    const que = motivo.replace(/\d[\d.]*/g, 'N').slice(0, 90);
    if (!this.motivos.has(que) && this.motivos.size < 12) { this.motivos.add(que); this.anotar('no_pudo', { motivo: que }); }
  }
  cuadro() { this.cuadros++; }
  /** Quien juega tocó algo. */
  toco() { this.ultimo = this.activo; }
  private meta() { const falta = this.pasos.findIndex((p) => !this.dados.has(p)); if (falta >= 0) return `Paso ${falta + 1}. ${this.pasos[falta]!.texto}`; const n = this.mundo.nivel, i = n?.metas.findIndex((q) => q.lleva(this.mundo) < q.total) ?? -1; return n && i >= 0 ? `${i + 1}. ${n.metas[i]!.texto}` : 'ninguna'; }
  anotar(evento: string, mas: Record<string, Valor> = {}) {
    const m = this.mundo;
    this.datos.anotar(evento, { finca: this.partida, minuto: Math.round(m.tick / 1200), jugado: Math.round(this.activo / 60), meta: this.meta(), monedas: Math.round(m.monedas), gana: Math.round(m.gana()), ...mas });
  }
  /** `segundos` con el juego a la vista desde la última vez. */
  mirar(segundos: number) {
    this.activo += segundos; this.segundos += segundos;
    const v = `seg_x${this.velocidad()}`; this.ritmos[v] = (this.ritmos[v] ?? 0) + segundos;
    this.pasos.forEach((p, i) => { if (!this.dados.has(p) && p.lista(this.mundo)) { this.dados.add(p); this.progresa('paso', { numero: i + 1, cumplido: p.texto }); } });
    for (const [clave, evento, mas] of this.primeras()) if (!this.vistos.has(clave)) { this.vistos.add(clave); if (evento === 'meta') this.progresa(evento, mas); else this.anotar(evento, mas); }
    if (this.activo - this.latido >= 300) { this.latido = this.activo; this.estado('sigue'); }
  }
  /** `tardo`: segundos de juego desde el paso o la meta anterior, en esta visita. */
  private progresa(evento: string, mas: Record<string, Valor>) { this.anotar(evento, { ...mas, tardo: Math.round(this.activo - this.avance) }); this.avance = this.activo; }
  estado(evento: 'sigue' | 'sale') {
    // Ir y volver entre pestañas no llena la cuenta.
    if (evento === 'sale') { if (this.activo - this.salida < 20) return; this.salida = this.activo; }
    const m = this.mundo; let maquinas = 0, llenas = 0, esperando = 0;
    for (const q of m.maquinas) { const e = q.estado; maquinas++; if (e === 'salida-llena') llenas++; else if (e === 'falta-insumo') esperando++; }
    this.anotar(evento, {
      piezas: m.entidades.size, campos: m.campos.filter((c) => c.variedad).length, casas: m.casas.size, maquinas, llenas, esperando, borradores: m.planos.lista.length, mejoras: m.mejoras.size,
      velocidad: this.velocidad(), quieto: Math.round(this.activo - this.ultimo), en_meta: Math.round(this.activo - this.avance),
      cuadros_seg: this.segundos ? Math.round(this.cuadros / this.segundos) : 0, ...this.ritmos, ...Object.fromEntries(Object.entries(this.usos).map(([k, n]) => [`uso_${k}`, n])),
    });
    this.cuadros = this.segundos = 0;
  }
}
