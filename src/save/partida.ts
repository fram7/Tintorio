import type { IdMejora } from '../data/mejoras';
import { acomodar, COSAS, esMascota, MUESTRA_MEJORA, PRECIO_PINTURA, topeCasa, traerCasa, type CasaPrincipal, type IdPuesto } from '../data/casa';
import { FINCA, type IdFinca } from '../data/finca';
import { COMPRADORES, precioCon, FRUTAS, INSUMOS, surte, COSTO, PISTAS, EDIFICIOS, FINO, PRECIO, VARIEDADES, type TipoBase, baseDe, type TipoCostal, NOMBRE_OBJETO, pesoDe, type TipoObjeto, REGALO, SEMILLA, type Inventario, type TipoEdificio } from '../data/catalogo';
import type { Dir } from '../sim/direcciones';
import { areaDe, copiar, type Siembra } from '../sim/campos';
import type { Plano } from '../sim/planos';
import { Suelo, type Mapa, type Region } from '../sim/mapa';
import { aprendido, type IdNivel } from '../data/niveles';
import { codigoDe } from '../data/libre';
import { esBrazo, type Boca, type Mundo } from '../sim/mundo';

const VERSION = 1, MAPA = 5;
/** Ancho de los primeros mapas, para saber qué árboles se habían talado. */
const ANCHO_ANTES: Record<Region, number> = { valle: 128, vallecito: 96, cauca: 128, huila: 160, sierra: 128 };
/** Si lo guardado es de un mapa que ya cambió. */
export const deOtroMapa = (texto: string, region: Region) => region !== 'valle' && (JSON.parse(texto) as Guardada).mapa !== MAPA;
/** Conexiones entre edificios: se vuelven a calcular al construirlos. */
const CONEXIONES = new Set(['id', 'siguiente', 'salidas', 'entradas', 'ultimaEntrada', 'par', 'otra', 'curva', 'uso']);

interface Guardada {
  version: number; /** El código del mapa, si salió de una semilla. */ libre?: string; tick: number; monedas: number; mejoras: IdMejora[]; producido: Inventario; vendido: Inventario; empacados?: Mundo['empacados'];
  talados: number[];
  nombre?: string;
  finca?: Partial<Record<IdFinca, number>>;
  casa?: Partial<CasaPrincipal>;
  mascotas?: boolean;
  /** Falta en las partidas de cuando el perro costaba 50. */
  perro90?: boolean;
  campos?: Siembra[];
  planos?: { lista: readonly Plano[]; activo: boolean };
  /** Falta en las de antes de que bandas y brazos tuvieran niveles: las suyas ya iban a la velocidad del segundo. */
  pasos?: boolean;
  /** Falta en las de cuando al recibo le cabía toda la gente. */
  puestos?: boolean;
  /** Las partidas de antes de la 0.9.0 conservan las recetas viejas de honey con baba normal. */
  heredadas?: boolean;
  /** Falta en las de cuando el puente y la subterránea iban siempre al máximo. */
  tramos?: boolean;
  /** Falta en las partidas de cuando la garrucha no tenía niveles. */
  cables?: boolean;
  /** Falta en las de cuando una torre sin otra adelante solo entregaba al frente. */
  rumbos?: boolean;
  /** Falta en las de cuando construir no costaba. */
  precios?: boolean;
  /** Las metas del Cauca, el Huila y la Sierra cambiaron de nombre y algunas se quitaron. */
  metas?: boolean;
  reloj?: number;
  /** Cuándo se guardó, en milisegundos. */
  fecha?: number;
  gana?: number;
  /** El café fino ya va en costales de 35 kg. */
  medios?: boolean;
  /** Productos fijados en la lista y los que ya se vieron. */
  fijados?: Mundo['fijados'];
  nace?: Mundo['nace'];
  vistos?: TipoBase[];
  /** Lo vendido en los últimos minutos. */
  ventas?: Mundo['ventas'];
  /** Falta en las de antes de que cada comprador fuera una marca y dejara de recibir unas cosas. */
  mejorVenta?: number;
  /** Falta en las de antes de que cada región tuviera su propia forma. */
  mapa?: number;
  edificios: ({ tipo: TipoEdificio; x: number; y: number; dir?: Dir; boca?: Boca; sigue?: Dir | null } & Record<string, unknown>)[];
}

/** Cuánto se ha jugado entre todas las fincas al guardar esta, y lo que ganaba por minuto. */
export function resumen(texto: string): { reloj: number | null; gana: number; monedas: number; nombre: string; fecha: number | null; minutos: number } {
  const d = JSON.parse(texto) as Guardada;
  return { reloj: d.reloj ?? null, gana: d.gana ?? 0, monedas: d.monedas, nombre: d.nombre ?? '', fecha: d.fecha ?? null, minutos: Math.floor(d.tick / 1200) };
}

export function guardar(m: Mundo, original: Mapa, reloj?: number, fecha?: number): string {
  const talados: number[] = [];
  original.arbol.forEach((a, i) => { if (a && !m.mapa.arbol[i]) talados.push(i); });
  const datos: Guardada = {
    version: VERSION, ...(fecha && { fecha }), ...(m.mapa.libre && { libre: codigoDe(m.mapa.libre) }), ...(m.fijados && { fijados: m.fijados }), ...(Object.keys(m.nace).length && { nace: m.nace }), vistos: [...m.vistos], precios: true, mascotas: true, perro90: true, pasos: true, tramos: true, cables: true, rumbos: true, puestos: true, medios: true, heredadas: m.heredadas, metas: true, mapa: MAPA, reloj, gana: m.gana(), ventas: m.gana() ? m.ventas : undefined, mejorVenta: m.mejorVenta, tick: m.tick, monedas: m.monedas, mejoras: [...m.mejoras], producido: m.producido, vendido: m.vendido, empacados: m.empacados, talados, nombre: m.nombre, finca: m.finca, casa: m.casa, campos: m.campos.map(copiar), planos: { lista: m.planos.lista, activo: m.planos.activo },
    edificios: [...m.entidades.values()].map((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !CONEXIONES.has(k))) as Guardada['edificios'][number]),
  };
  return JSON.stringify(datos);
}

/** Quita de una pieza guardada los productos que ya no existen. */
function limpiar(e: Record<string, unknown>) {
  const hay = (t: unknown) => typeof t === 'string' && t in NOMBRE_OBJETO;
  for (const k of ['contenido', 'entrada', 'salida']) if (e[k]) e[k] = Object.fromEntries(Object.entries(e[k] as object).filter(([t]) => hay(t)));
  if (Array.isArray(e.objetos)) e.objetos = e.objetos.filter((o: { tipo: string }) => hay(o.tipo));
  if (e.mano && !hay(e.mano)) { e.mano = null; e.fase = 'tomar'; }
  if (e.filtro && !hay(e.filtro) && !String(e.filtro).startsWith('todo_')) e.filtro = null;
  if ('recibe' in e) {
    const vs = Array.isArray(e.recibe) ? [...new Set(e.recibe.filter((v): v is string => typeof v === 'string' && v in VARIEDADES))] : [];
    if (vs.length) e.recibe = vs; else delete e.recibe;
  }
  if (e.empaca && !hay(e.empaca)) e.empaca = null;
}

/** Metas viejas que cambian de nombre o se quitan: el número es el orgullo que daban y pasa a regalo. */
const METAS_VIEJAS: Partial<Record<IdNivel, Record<string, string | number>>> = {
  cauca: { 'meta-0': 'meta-exporta', 'meta-1': 'meta-caturra', 'meta-2': 'meta-garrucha', 'meta-3': 'meta-honey', 'meta-siembra': 5, 'meta-gente': 5, 'meta-lavado': 5, 'meta-seco': 22, 'meta-campos': 22 },
  huila: { 'meta-1': 'meta-supremo', 'meta-2': 'meta-bio', 'meta-3': 'meta-sl28', 'meta-siembra': 8, 'meta-cuadrilla': 8, 'meta-linea': 8, 'meta-verde': 8, 'meta-campos': 54, 'meta-gente': 54, 'meta-0': 54 },
  sierra: { 'meta-1': 'meta-tostado', 'meta-2': 'meta-cofer', 'meta-3': 'meta-geishaTostado', 'meta-campos': 58, 'meta-0': 58 },
};

const TOSTADO = /^(tost|corriente)/;
const deTostado = (e: { filtro?: unknown; empaca?: unknown; entrada?: unknown }) => TOSTADO.test(String(e.filtro ?? e.empaca ?? '')) || Object.entries({ ...(e.entrada as Inventario | undefined) }).some(([t, n]) => n && TOSTADO.test(t));
/** Llena un mundo recién creado. Devuelve false si lo guardado no sirve. */
export function cargar(m: Mundo, texto: string): boolean {
  const d = JSON.parse(texto) as Guardada;
  if (d.version !== VERSION) return false;
  m.heredadas = d.heredadas ?? true;
  m.tick = d.tick;
  m.gratis = m.gentePuesta = true;
  // La energía y la recolectora ya no existen, y el Beneficio viene de entrada: se devuelve lo que costaron.
  let devuelve = 0;
  for (const id of d.mejoras as (IdMejora | 'energia' | 'recolectora' | 'rapida' | 'beneficio')[]) if (id === 'energia' || id === 'recolectora') devuelve += 60; else if (id === 'beneficio') devuelve += 90; else if (id === 'rapida') m.mejoras.add('gancho'); else m.mejoras.add(id);
  // Lo que ahora se aprende en una finca anterior, o ya se estaba usando.
  for (const id of m.nivel ? aprendido(m.nivel) : []) m.mejoras.add(id);
  if (d.edificios.some((e) => e.tipo === 'puente')) m.mejoras.add('puente');
  if (d.nombre) m.bautizar(d.nombre);
  for (const id of Object.keys(FINCA) as IdFinca[]) {
    const antes = { almuerzo: 'sueldo', luna: 'agronomo' }[id as string] ?? id, n = d.finca?.[id] ?? (d.finca as Record<string, number> | undefined)?.[antes]; // Así se llamaban al principio.
    if (n) m.finca[id] = Math.min(n, FINCA[id].precios.length);
  }
  if (d.casa) {
    // Antes la casa se compraba con monedas: se devuelven, y lo de afuera queda regalado.
    const vieja = d.casa.hitos ? null : traerCasa(d.casa as Parameters<typeof traerCasa>[0]);
    devuelve += vieja?.monedas ?? 0;
    const { tamano = 0, pintura = 0, tiene = [], cosas = {}, hitos = [], regalo = 0 } = vieja?.casa ?? d.casa;
    Object.assign(m.casa, { tamano: Math.min(tamano, topeCasa(m.nivel)), pintura: Math.min(pintura, 3), tiene: tiene.filter((n) => PRECIO_PINTURA[n]), hitos, regalo });
    for (const [id, p] of Object.entries(cosas) as [IdPuesto, { x: number; y: number; guardada?: true }][]) if (id in COSAS || MUESTRA_MEJORA[id.split('-')[0] as IdFinca]?.sitios[+id.split('-')[1]! - 1]) m.casa.cosas[id] = { ...acomodar(id, p.x, p.y), ...(p.guardada && !esMascota(id) && { guardada: true as const }) };
    // El Beneficio ya no se compra ni es meta: el orgullo que dio se conserva.
    if (m.nivel) for (const [id, vale] of [['aprende-beneficio', 3], ...(m.nivel.id === 'valle' ? [['meta-0', 8]] : [])] as [string, number][]) if (m.casa.hitos.includes(id)) { m.casa.hitos = m.casa.hitos.filter((h) => h !== id); m.casa.regalo += vale; }
    // Las metas del Cauca, Huila y Sierra cambiaron: lo cumplido se pasa a su nombre nuevo y lo quitado queda a regalo.
    if (m.nivel && !d.metas) {
      const mapa = METAS_VIEJAS[m.nivel.id];
      if (mapa) m.casa.hitos = m.casa.hitos.flatMap((h) => {
        const p = mapa[h];
        if (typeof p === 'number') { m.casa.regalo += p; return []; }
        return [p ?? h];
      }).filter((h, i, lista) => lista.indexOf(h) === i);
    }
    // El perro costaba 12: a quien ya lo tenía no se le cobra la diferencia.
    if (!vieja && !d.mascotas && cosas.perro) m.casa.regalo += COSAS.perro.precio - 12;
    else if (!vieja && !d.perro90 && cosas.perro) m.casa.regalo += COSAS.perro.precio - 50;
  }
  // El café fino iba en costales del doble de peso: las cuentas se doblan, y los que estaban sin vender se compensan en plata.
  const viejo = (t: string) => !d.medios && FINO.test(t) && t in PRECIO, doble = (i: Inventario) => Object.fromEntries(Object.entries(i).map(([t, n]) => [t, viejo(t) ? n * 2 : n]));
  if (!d.medios) for (const { contenido, entrada, salida, objetos, mano } of d.edificios as unknown as { contenido?: Inventario; entrada?: Inventario; salida?: Inventario; objetos?: { tipo: TipoObjeto }[]; mano?: TipoObjeto | null }[])
    for (const [t, n] of [contenido, entrada, salida].flatMap((i) => Object.entries(i ?? {})).concat((objetos ?? []).map((o) => [o.tipo, 1]), mano ? [[mano, 1]] : [])) if (viejo(t)) devuelve += PRECIO[t as TipoCostal] * n;
  Object.assign(m.producido, doble(d.producido)); Object.assign(m.vendido, doble(d.vendido)); Object.assign(m.empacados, d.empacados); m.ventas = d.ventas ?? [];
  const hay = (t: unknown): t is TipoBase => typeof t === 'string' && t in NOMBRE_OBJETO;
  m.nace = Object.fromEntries(Object.entries(d.nace ?? {}).filter(([t, n]) => t in EDIFICIOS && (n === 1 || n === 2)));
  m.fijados = Array.isArray(d.fijados) ? d.fijados.filter(hay) : null;
  // En las partidas de antes, todo lo que ya se producía es conocido.
  m.vistos = new Set<TipoBase>(['cereza', ...(d.vistos ?? Object.keys(d.producido).map((t) => baseDe(t as TipoObjeto))).filter(hay)]);
  const { mapa } = m, ancho = d.mapa ? mapa.ancho : ANCHO_ANTES[mapa.region];
  for (const i of d.talados) { const x = i % ancho, y = Math.floor(i / ancho); if (mapa.dentro(x, y)) mapa.arbol[mapa.indice(x, y)] = 0; }
  for (const { tipo: guardado, x, y, ...estado } of d.edificios) {
    // Donde había una recolectora queda un recibo, con su gente y la cereza que tenía.
    let tipo = (guardado as string) === 'recolectora' ? 'recibo' : guardado, alMaximo = false;
    // La banda rápida ahora es la banda en su nivel máximo, y los puentes que iban sobre el camino, también.
    if ((tipo as string) === 'rapida' || (tipo === 'puente' && mapa.dentro(x, y) && mapa.suelo[mapa.indice(x, y)] === Suelo.Camino)) { tipo = 'banda'; alMaximo = true; }
    // El tostado se empacaba en la ensacadora: la que estaba en eso queda convertida en la empacadora de kilo.
    if (tipo === 'ensacadora' && deTostado(estado as Record<string, unknown>)) tipo = 'empacadora';
    // Ruedas, postes y tuberías de antes, y el flotador y el choque térmico, que se quitaron para no complicar el cofermentado.
    if (!(tipo in EDIFICIOS)) { devuelve += (Number(estado.pagado) || 0) + (Number(estado.invertido) || 0); continue; }
    limpiar(estado);
    if (estado.estado === 'sin-energia' || estado.estado === 'sin-agua') estado.estado = 'falta-insumo';
    const e = m.construir(tipo, x, y, estado.dir, estado.boca, estado.sigue);
    // Lo que no cabe en el mapa nuevo vuelve en plata.
    if (!e) { devuelve += (Number(estado.pagado) || 0) + (Number(estado.invertido) || 0); continue; }
    Object.assign(e, estado);
    if (e.tipo === 'bodega') e.total = (Object.entries(e.contenido) as [TipoObjeto, number][]).reduce((n, [t, k]) => n + k * pesoDe(t), 0);
    // Lo que había costado queda igual: es lo que devuelve al quitarla.
    if (alMaximo) { const pago = e.pagado; e.pagado = Math.min(COSTO.banda, pago); e.invertido = (e.invertido || 0) + pago - e.pagado; e.nivel = { paso: 2 }; }
    else if (!d.pasos && (e.tipo === 'banda' || esBrazo(e))) e.nivel = { paso: 1 };
    // El recibo que ya tenía más gente queda regalado en el nivel que la recibe.
    if (!d.puestos && e.tipo === 'recibo') { const n = PISTAS.puestos.valores.findIndex((v) => v >= e.recolectores.length); if (n) e.nivel = { ...e.nivel, puestos: n < 0 ? 2 : n }; }
    // Quedan regaladas en lo más rápido que permite la finca: así ninguna línea se tranca. No devuelven de más.
    if (!d.tramos && (e.tipo === 'puente' || e.tipo === 'subterraneo') && m.topePiezas) e.nivel = { paso: Math.min(2, m.topePiezas) };
    // La garrucha iba a 120 por minuto: sigue igual, sin costo.
    if (!d.cables && e.tipo === 'garrucha' && m.topePiezas) e.nivel = { paso: 1 };
    // Antes al Despacho se le subían los costales por viaje, y no servía: se devuelve.
    if ('carga' in e.nivel) { devuelve += e.invertido; e.invertido = 0; e.nivel = {}; }
    // Lo que se puso cuando era gratis vale como pagado, para poder reacomodar la finca sin perder plata.
    if (!d.precios) e.pagado = tipo === 'muelle' ? 0 : COSTO[tipo];
  }
  // El cofermentador ahora tiene una sola fruta: queda la que más había.
  for (const e of m.maquinas) if (e.tipo === 'cofermentador') { const suya = FRUTAS.reduce((a, b) => ((e.entrada[b] ?? 0) > (e.entrada[a] ?? 0) ? b : a)); for (const f of FRUTAS) if (f !== suya) delete e.entrada[f]; }
  // Antes una sola tienda vendía de todo: la que pide algo de una cadena mejor queda en esa, de regalo.
  for (const t of m.tiendas) if (t.pide && !surte(t, t.pide)) t.nivel.ritmo = INSUMOS[t.pide].nivel;
  m.reenlazar();
  m.mejorVenta = d.mejorVenta ?? Math.max(0, ...m.ventas.map((v) => v.monto));
  // Un Despacho que quedó con algo que su comprador ya no quiere pasa a uno que sí, para que no se tranque.
  if (d.mejorVenta === undefined) for (const q of m.muelles) {
    const trae = [...Object.keys(q.contenido).filter((t) => q.contenido[t as TipoCostal]), ...[...m.brazos].filter((b) => m.puntas(b).destino === q).flatMap((b) => { const { origen: o } = m.puntas(b); return [b.mano, ...(o && 'salida' in o ? Object.keys(o.salida).filter((t) => o.salida[t as TipoCostal]) : [])]; })].filter((t): t is TipoCostal => !!t && t in PRECIO);
    if (trae.some((t) => !precioCon(q.comprador, t))) q.comprador = trae.every((t) => precioCon('exportador', t)) && m.compra('exportador') && m.fama() >= COMPRADORES.exportador.pide ? 'exportador' : 'federacion';
  }
  if (!d.rumbos) for (const b of m.bandas) if (b.tipo === 'garrucha' && b.sigue !== null && !b.otra) m.ponerRumbo(b, null);
  // Si la finca ya no tiene ese campo, vuelve lo que costó sembrarlo.
  d.campos?.forEach((s, i) => { const c = m.campos[i]; if (!c) devuelve += s.pagado ?? 0; else { Object.assign(c, s); if (!d.precios && s.variedad && !(s.variedad === 'castillo' && areaDe(c) <= REGALO)) c.pagado = areaDe(c) * SEMILLA[s.variedad]; m.alCambiarCampo(c); } });
  m.gentePuesta = false;
  // Antes la gente venía con el recibo: a cada uno se le arrima una casa.
  if (!d.precios) for (const r of m.recibos) {
    let casa = null;
    for (let k = 3; k < 12 && !casa; k++) for (let j = -k; j <= k && !casa; j++) for (let i = -k; i <= k && !casa; i++) if (Math.max(Math.abs(i), Math.abs(j)) === k) casa = m.construir('casa', r.x + i, r.y + j);
    if (casa) casa.pagado = COSTO.casa;
  }
  m.repartirGente();
  m.gratis = false;
  m.contarRegaladas();
  m.monedas = d.monedas + devuelve;
  m.revisarLogros();
  if (d.planos) { m.planos.cambiar(d.planos.lista.map((p) => ((p.tipo as string) === 'rapida' ? { ...p, tipo: 'banda' as const, nivel: { paso: 2 } } : p.tipo === 'ensacadora' && deTostado(p) ? { ...p, tipo: 'empacadora' as const } : p.tipo === 'tienda' && p.pide && !surte({ nivel: p.nivel ?? {} }, p.pide) ? { ...p, nivel: { ritmo: INSUMOS[p.pide].nivel } } : p)).filter((p) => p.tipo in EDIFICIOS && mapa.dentro(p.x, p.y))); m.planos.activo = d.planos.activo; }
  return true;
}
