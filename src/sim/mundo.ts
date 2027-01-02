import { abonoMaximo, areaDe, copiar, costoFumigar, cupoRecibo, crearCampo, matasNuevas, moverCampo, moverRecibo, nuevoRecolector, vacio, type Campo, type Recolector, type Siembra } from './campos';
import { suma,
  abonar, esAbono, esEmpaque, esTipoBrazo, CABLE, ALCANCE, alcanceDe, POZO, BRAZO, EDIFICIOS, LOTE, MUELLE, transporteDe, empacadoDe, RECETAS, TANDAS, PRECIO, COMPRADORES, precioCon, todoEn, surte, FRUTAS, esFruta, type Fruta, type IdComprador, type Insumo, pagoPedido, ticksPedido, TIENDA, giroDe, velocidadDe, esTramo, entradasDe, esCostal, FINAS, REGALO, SEMILLA, COSTO, GRATIS, GRATIS_LUEGO, precioHasta, precioNivel, valorDe, type Niveles, type Pista, type Variedad, ROYA, SIEMBRA, VARIEDADES, deVariedad, franja, pasaFiltro, pesoDe, topesDe, type Filtro, type TipoBase, type TipoLote,
  type Inventario, type Receta, type TipoBanda, type TipoBrazo, type TipoCostal, type TipoEdificio, type TipoMaquina, type TipoObjeto,
} from '../data/catalogo';
import { abierto, casaNueva, cosasPara, esMascota, COSAS, cuartoDe, gastado, hitosDe, MUESTRA_MEJORA, PRECIO_PINTURA, puestasEn, sitioLibre, TAMANOS, topeCasa, type CasaPrincipal, type Hito, type IdCosa, type IdPuesto } from '../data/casa';
import { CUIDA, FINCA, LARGO_NOMBRE, NOMBRE_INICIAL, type IdFinca } from '../data/finca';
import { SABERES, type MapaLibre } from '../data/libre';
import { aprendido, NIVELES, permitidas, type Nivel, topeFinca } from '../data/niveles';
import { INICIALES, MEJORAS, requisitos, type IdMejora, type Mejora } from '../data/mejoras';
import { Historial } from './historial';
import { Planos } from './planos';
import { DX, DY, girar, opuesta, type Dir } from './direcciones';
import { Mapa, NOMBRE_ADORNO, Suelo } from './mapa';
import { Uso } from './uso';

export const TPS = 20;
/** Una casilla de banda mide 20 unidades y la normal avanza 1 por paso: 1 casilla/s. */
export const LARGO = 20;
/** Con 10 unidades entre objetos caben 2 por casilla: 120 objetos/min. */
export const SEPARACION = 10;

export interface Objeto {
  tipo: TipoObjeto;
  /** Avance dentro de la banda: de 0 a 19, o más si va por debajo de la tierra. */
  pos: number;
  /** Dirección con la que entró; si difiere de la banda, viene de lado. */
  desde: Dir;
  /** Último paso en que avanzó. Sirve para interpolar y no mover dos veces. */
  tick: number;
  /** Cuánto avanzó en ese paso. */
  avance: number;
}
export interface Salida { banda: Banda; dir: Dir }
export type Boca = 'entra' | 'sale';

interface Base {
  id: number; x: number; y: number;
  /** Lo que costó ponerla y lo que se le ha metido en mejoras: al quitarla se devuelve todo. */
  pagado: number; invertido: number;
  nivel: Niveles;
}

/** Al frente, a la derecha o a la izquierda de la pieza. */
export type Giro = 0 | 1 | 3;
export interface Banda extends Base {
  tipo: TipoBanda;
  dir: Dir;
  /** De adelante hacia atrás. */
  objetos: Objeto[];
  /** Recorrido en unidades; en una entrada subterránea incluye el tramo enterrado. */
  largo: number;
  siguiente: Banda | null;
  /** Bandas a las que entrega; solo un divisor o un filtro tiene varias. */
  salidas: Salida[];
  /** Salida que sigue. */
  turno: number;
  /** En un divisor o un filtro, la salida que se llena primero, contada desde el frente. Sin ella reparte parejo. */
  primero?: Giro | null;
  /** En un filtro, por dónde sale el producto escogido, contado desde el frente. Sin ella sigue derecho. */
  aparta?: Giro | null;
  /** Producto que separa un filtro. */
  filtro: Filtro | null;
  /** Solo en las subterráneas: qué boca es y cuál es la otra. */
  boca: Boca | null;
  par: Banda | null;
  /** Una torre de garrucha a la que llega el cable puede pasarlo a otra, hacia este lado. */
  sigue: Dir | null;
  /** Casillas de cable que se pagaron con esta torre. */
  hilo?: number;
  /** La torre a la que se lo pasa. Si no la hay, entrega a la casilla de ese lado, o al frente si no se escogió ninguno. */
  otra: Banda | null;
  entradas: Banda[];
  /** Quién pasó de último, para turnarse. */
  ultimaEntrada: Banda | null;
  /** Dirección de entrada que define la forma: igual a `dir` si es recta. */
  curva: Dir;
}

/** Lo que lleva encima una banda o un brazo. */
export interface Carga { objetos: Objeto[]; mano: TipoObjeto | null; fase: FaseBrazo; cuenta: number }
export type FaseBrazo = 'tomar' | 'ida' | 'soltar' | 'vuelta';
export interface Brazo extends Base { tipo: TipoBrazo; dir: Dir; fase: FaseBrazo; cuenta: number; mano: TipoObjeto | null; filtro: Filtro | null; /** Solo saca cuando se llena de donde toma: lleva lo que sobra. */ exceso?: boolean; /** Hacia dónde entrega, contado desde `dir`: 0 derecho, 1 a la derecha, 3 a la izquierda. */ dobla?: Giro }
export interface Lote extends Base {
  tipo: TipoLote; kilos: number; avance: number; ticksPorKilo: number;
  abono: number;
  abonoPremium: number;
  fertilizante: number;
  /** Kilos cogidos desde que se sembró. */
  cogido: number;
  /** Cuánto multiplica la cosecha el abono en uso. */
  mejora: number;
  /** Pasos de roya acumulados, hasta `ROYA.ticks`. */
  roya: number;
  /** Pasos que le quedan al abono que está usando. */
  efecto: number;
}

/** Donde los recolectores pesan y dejan la cereza. */
export interface Recibo extends Base { tipo: 'recibo'; salida: Inventario; estado: Estado; recolectores: Recolector[]; uso: Uso; /** Solo corta estas variedades; si falta o está vacía, corta todas. */ recibe?: Variedad[] }

/** Pasos sin que llegue más de lo mismo para que la ensacadora pase a otro producto. */
export const ESPERA_CAMBIO = 200;
/** Pulpa y cisco: si nadie los recoge, lo que no cabe se bota y la máquina sigue. */
const sobra = (t: TipoObjeto) => t === 'pulpa' || t === 'cisco';
export type Estado = 'trabajando' | 'falta-insumo' | 'salida-llena' | 'sin-lotes' | 'sin-gente';

export interface Maquina extends Base {
  tipo: TipoMaquina;
  entrada: Inventario;
  /** Lo que está haciendo o lo último que hizo. */
  receta: Receta;
  salida: Inventario;
  /** Pasos completados de la tanda actual; -1 si está quieta. */
  avance: number;
  estado: Estado;
  uso: Uso;
  /** Solo las que empacan: lo único que empaca, si se escogió. */
  filtro?: Filtro | null;
  /** Solo las que empacan: lo que está empacando, cuándo le llegó lo último, cuándo cambió dejando un resto y cuándo se vio que le llegan mezclados. */
  empaca?: TipoObjeto | null; llego?: number; cambio?: number; mezcla?: number;
}
export interface Bodega extends Base {
  tipo: 'bodega';
  contenido: Inventario;
  total: number;
  recibidos: number;
  /** Lo único que guarda. Si nadie lo escogió, se queda con lo primero que le llega. */
  filtro: Filtro | null;
  /** Entradas por segundo durante el último minuto. */
  historial: number[];
}
/** Donde se venden los costales. */
export interface Muelle extends Base {
  tipo: 'muelle';
  /** Hacia dónde sale el transporte. */
  dir: Dir;
  comprador: IdComprador;
  contenido: Inventario;
  total: number;
  /** Pasos que le faltan al transporte para volver; 0 si está esperando carga. */
  viaje: number;
  /** Qué tan lleno salió el último viaje, de 0 a 1. */
  carga: number;
  uso: Uso;
}
/** Trae de afuera lo que la finca no da. */
export interface Tienda extends Base {
  tipo: 'tienda';
  /** Lo que se está pidiendo; null si está cerrada. */
  pide: Insumo | null;
  /** Lo que pedía antes de deshacer su mejora, por si se rehace. */
  pedia?: Insumo;
  salida: Inventario;
  /** Pasos que le faltan al pedido para llegar; 0 si no hay ninguno en camino. */
  viaje: number;
  /** Lo que ya se pagó y viene en camino. */
  trae: Insumo | null;
}
/** Viven los recolectores. */
export interface Casa extends Base { tipo: 'casa' }
export type Entidad = Casa | Recibo | Muelle | Tienda | Banda | Brazo | Lote | Bodega | Maquina;

export const esMaquina = (e: Entidad | null | undefined): e is Maquina => !!e && e.tipo in RECETAS;
const BANDAS: readonly string[] = ['banda', 'subterraneo', 'divisor', 'filtro', 'puente', 'garrucha'];
/** Una boca sola no sirve: van de a dos. */
/** Dónde y cómo va a quedar una pieza, para sacarle el precio. */
export interface Punta { x: number; y: number; nivel?: Niveles; dir?: Dir; boca?: Boca; sigue?: Dir | null }
export const vaEnPar = (t: TipoEdificio) => t in ALCANCE;
export const esBanda = (e: Entidad | null | undefined): e is Banda => !!e && BANDAS.includes(e.tipo);
/** Las bandas abiertas son las únicas que un brazo alcanza. */
const esAbierta = (e: Entidad | null | undefined): e is Banda & { tipo: 'banda' | 'puente' } => e?.tipo === 'banda' || e?.tipo === 'puente';
/** Reciben solo por detrás. */
const esCerrada = (e: Banda): boolean => !esAbierta(e);
export const esBrazo = (e: Entidad | null | undefined): e is Brazo => esTipoBrazo(e?.tipo);
/** Lado por el que suelta un brazo: toma siempre por detrás de `dir`. */
export const entregaDe = (b: { dir: Dir; dobla?: Giro }): Dir => girar(b.dir, b.dobla ?? 0);
export const esLote = (e: Entidad | null | undefined): e is Lote => !!e && e.tipo in SIEMBRA;
/** Kilos por paso frente a los de un lote sano y sin abono. */
/** Lo que hay siempre en el modo de pruebas. */
export const SIN_FONDO = 1_000_000;
export const vigor = (l: Lote) => (l.efecto > 0 ? l.mejora : 1) * (1 - ROYA.resta * l.roya / ROYA.ticks);
const sonBandas = (t: TipoEdificio) => BANDAS.includes(t);
/** Una pieza se puede poner sobre otra de su familia para cambiarla. */
export const reemplaza = (tipo: TipoEdificio, e: Entidad | null): boolean =>
  !!e && tipo !== e.tipo && (sonBandas(tipo) ? esBanda(e) : tipo in SIEMBRA ? esLote(e) : esTipoBrazo(tipo) && esBrazo(e));

/** Lo que ya iba en la casilla al cambiar una banda por otra. */
function heredar(previa: Entidad | null): Objeto[] {
  if (!esBanda(previa)) return [];
  return previa.largo === LARGO ? previa.objetos : previa.objetos.filter((o) => o.pos < LARGO);
}

export type Cambio = 'alta' | 'baja' | 'cambio';

export const empaca = (e: { tipo?: string } | null | undefined): e is Maquina => !!e && esEmpaque(e.tipo);
/** Kilos lavados que esperan en la primera ensacadora del Valle. */
const REGALO_LAVADO = 25;
/** A qué máquinas les sirve lo que produce cada una. */
const SIRVE = Object.fromEntries((Object.keys(RECETAS) as TipoMaquina[]).map((de) => { const da = new Set(RECETAS[de].flatMap((r) => Object.keys(r.sale))); return [de, new Set((Object.keys(RECETAS) as TipoMaquina[]).filter((a) => RECETAS[a].some((r) => Object.keys(r.entra).some((t) => da.has(t)))))]; })) as unknown as Record<TipoMaquina, ReadonlySet<TipoMaquina>>;

export class Mundo {
  tick = 0;
  readonly historial = new Historial(this);
  readonly planos: Planos = new Planos(this);
  readonly entidades = new Map<number, Entidad>();
  readonly bandas = new Set<Banda>();
  readonly brazos = new Set<Brazo>();
  readonly lotes = new Set<Lote>();
  readonly bodegas = new Set<Bodega>();
  readonly recibos = new Set<Recibo>();
  readonly casas = new Set<Casa>();
  /** Zonas cultivables del mapa; el Valle no tiene. */
  readonly campos: Campo[];
  /** Mientras se abre una partida nada cuesta: ya se pagó. */
  gratis = false;
  /** Nivel con el que se pone cada pieza nueva, si se escogió uno en el menú. */
  nace: Partial<Record<TipoEdificio, number>> = {};
  readonly maquinas = new Set<Maquina>();
  readonly muelles = new Set<Muelle>();
  readonly tiendas = new Set<Tienda>();
  private readonly tuneles = new Set<Banda>();
  monedas = 0;
  readonly mejoras = new Set<IdMejora>();
  /** Las partidas viejas conservan las recetas de honey con baba normal; las nuevas usan la despulpadora de honey. */
  heredadas = false;
  nombre = NOMBRE_INICIAL;
  /** Nivel de cada mejora de toda la finca. */
  readonly finca: Partial<Record<IdFinca, number>> = {};
  readonly vendido: Inventario = {};
  /** Costales empacados y sin vender, y lo que suma su empaque entre todos: al vender se paga el promedio. */
  readonly empacados: Partial<Record<TipoObjeto, { n: number; suma: number }>> = {};
  /** Total producido en la partida y por segundo durante el último minuto. */
  readonly producido: Inventario = {};
  readonly ritmo = new Map<TipoObjeto, number[]>();
  alCambiar: (e: Entidad, c: Cambio) => void = () => {};
  alCambiarArbol: (x: number, y: number) => void = () => {};
  alCambiarCampo: (c: Campo) => void = () => {};

  private readonly ocupacion: Int32Array;
  private proximoId = 1;
  private orden: Banda[] = [];
  private ordenViejo = false;

  /** Lo que se puede aprender en esta finca. */
  private readonly permitidas: ReadonlySet<IdMejora>;

  /** Sin nivel es juego libre: todo se puede desbloquear. */
  constructor(readonly mapa: Mapa, readonly nivel: Nivel | null = null) {
    this.permitidas = permitidas(nivel);
    this.ocupacion = new Int32Array(mapa.ancho * mapa.alto);
    this.campos = mapa.campos.map((c, i) => crearCampo(c, i, mapa.altura[mapa.indice(c.x, c.y)]!));
  }

  en(x: number, y: number): Entidad | null {
    if (!this.mapa.dentro(x, y)) return null;
    return this.entidades.get(this.ocupacion[this.mapa.indice(x, y)]!) ?? null;
  }

  campoEn(x: number, y: number): Campo | null { return this.mapa.dentro(x, y) ? this.campos[this.mapa.zona[this.mapa.indice(x, y)]! - 1] ?? null : null; }

  /** Deja lista una finca nueva de la historia, con su plata y lo que ya se sabe. Sin nombre, usa el de su nivel. */
  estrenar(n: Nivel, nombre?: string | null) { this.monedas = n.monedas; this.nombre = nombre || n.finca; for (const id of aprendido(n)) this.mejoras.add(id); }
  /** Deja listo un mapa libre, con lo que se escogió al crearlo. Sin nombre, usa el del primer cafetal. */
  estrenarLibre(l: MapaLibre, nombre?: string | null) {
    this.nombre = nombre || `Finca ${this.mapa.campos[0]!.nombre}`; this.monedas = SABERES[l.saber].monedas; this.sinFondo = l.infinito;
    for (const id of l.saber === 2 ? MEJORAS.map((x) => x.id) : l.saber ? aprendido(NIVELES[2]!) : []) this.mejoras.add(id);
  }
  permite(id: IdMejora) { return this.permitidas.has(id); }

  /** Monedas que cuesta sembrar todo el campo. */
  costoSiembra(c: Campo, v: Variedad) {
    if (this.gratis) return 0;
    if (c.variedad === v) return c.pagado; // Reiniciar no cobra otra vez.
    return v === 'castillo' && areaDe(c) <= REGALO && !this.campos.some((o) => o !== c && o.variedad) ? 0 : areaDe(c) * SEMILLA[v] + (this.nivel?.terreno ?? 0);
  }

  private faltan(precio: number) { return precio > this.monedas ? `Te faltan ${precio - this.monedas} monedas` : null; }

  /** Siembra todo el campo. Con la misma variedad lo reinicia: matas nuevas y sin roya, por la misma semilla. */
  sembrar(c: Campo, v: Variedad): boolean {
    const pagado = this.costoSiembra(c, v), pago = pagado - c.pagado;
    if (pago > this.monedas) return false;
    this.cambiarCampo(c, { ...copiar(c), variedad: v, edad: 0, cogido: 0, matas: matasNuevas(c), roya: 0, pagado }, pago);
    return true;
  }

  private cambiarCampo(c: Campo, despues: Siembra, pago: number) {
    this.monedas -= pago;
    this.historial.anotar({ clase: 'siembra', c, antes: copiar(c), despues: copiar(despues), pago });
    Object.assign(c, copiar(despues));
    this.alCambiarCampo(c);
  }

  /** Cuántas puestas no costaron, por tipo. */
  private readonly regaladas = new Map<TipoEdificio, number>();
  contarRegaladas() { this.regaladas.clear(); for (const e of this.entidades.values()) this.anotarRegalo(e, 1); }
  private anotarRegalo(e: Entidad, n: number) { if (!e.pagado) this.regaladas.set(e.tipo, (this.regaladas.get(e.tipo) ?? 0) + n); }
  /** Cuántas más se pueden poner sin pagar. */
  porRegalar(tipo: TipoEdificio) { return this.gratis ? Infinity : Math.max(0, ((this.nivel && this.nivel.id !== 'valle' ? GRATIS_LUEGO : GRATIS)[tipo] ?? 0) - (this.regaladas.get(tipo) ?? 0)); }
  /** Lo que cuesta poner otra pieza de estas. */
  precioDe(tipo: TipoEdificio) { return this.porRegalar(tipo) ? 0 : COSTO[tipo]; }
  /** Las mejoras con las que sale del menú: nunca más de lo que deja la finca. */
  naceCon(tipo: TipoEdificio): Niveles { return todoEn(tipo, Math.min(this.nace[tipo] ?? 0, this.topePiezas)); }
  /** Lo que cuesta sacarla del menú, ya con su nivel. */
  precioMenu(tipo: TipoEdificio, nivel = this.naceCon(tipo)) { return this.gratis ? 0 : this.precioDe(tipo) + precioHasta(tipo, nivel); }
  /** Lo que devuelve una pieza al quitarla. */
  vale(e: Entidad) { return e.pagado + e.invertido; }

  /** Costo acumulado de poner una pieza en cada punto, con las mejoras que traiga, descontando lo que devuelve lo que se cambia. */
  costoDe(tipo: TipoEdificio, puntos: readonly Punta[]): number[] {
    let libres = this.porRegalar(tipo), total = 0;
    const tendidos = new Set<string>();
    return puntos.map((p, i) => {
      const { x, y, nivel } = p;
      if (tipo === 'garrucha' && !this.gratis) total += CABLE * this.cableDe(p, puntos.slice(0, i), tendidos);
      const previa = this.en(x, y), cambia = previa && (reemplaza(tipo, previa) || (previa.tipo === tipo && esBanda(previa)));
      if (cambia && previa.tipo === tipo) return total += this.gratis ? 0 : precioHasta(tipo, nivel, previa.nivel);
      if (!this.gratis) total += precioHasta(tipo, nivel);
      if (libres > 0) libres--; else total += COSTO[tipo];
      return total -= cambia ? this.vale(previa) : 0;
    });
  }

  /** Casillas de cable nuevo que tiende una torre puesta ahí, contando las que se van a poner antes en el mismo trazo. */
  private cableDe(p: Punta, antes: readonly Punta[] = [], tendidos = new Set<string>()): number {
    if (p.dir === undefined) return 0;
    const { x, y, dir } = p, boca = p.boca ?? this.bocaPara('garrucha', x, y, dir), sale = boca === 'entra' ? dir : p.sigue ?? null, tope = ALCANCE.garrucha!;
    const torre = (i: number, j: number) => { const v = antes.find((o) => o.x === i && o.y === j), r = this.bandaEn(i, j); return v ? { boca: v.boca, dir: v.dir, sigue: v.sigue ?? null } : r?.tipo === 'garrucha' ? r : null; };
    const yo = this.bandaEn(x, y);
    const nuevo = (i: number, j: number, k: number) => {
      const o = this.bandaEn(i, j), clave = [`${x},${y}`, `${i},${j}`].sort().join(' ');
      if (tendidos.has(clave)) return 0;
      tendidos.add(clave);
      return yo && o && (yo.par === o || yo.otra === o || o.par === yo || o.otra === yo) ? 0 : k;
    };
    let n = 0;
    if (boca === 'sale') for (let k = 1; k <= tope; k++) {
      const i = x - DX[dir] * k, j = y - DY[dir] * k, o = torre(i, j);
      if (!o) continue;
      if ((o.boca === 'entra' ? o.dir : o.sigue) === dir) { n += nuevo(i, j, k); break; }
      if (o.dir === dir) break;
    }
    if (sale !== null) for (let k = 1; k <= tope; k++) {
      const i = x + DX[sale] * k, j = y + DY[sale] * k, o = torre(i, j);
      if (!o) continue;
      if (o.dir === sale) { if (o.boca === 'sale') n += nuevo(i, j, k); break; }
      if (o.sigue === sale) break;
    }
    return n;
  }
  private vecinas(t: Banda) { return [...this.tuneles].filter((o) => o === t.par || o === t.otra || o.par === t || o.otra === t); }
  /** Si a una torre se le quita el cable que ella pagó, esa plata vuelve. */
  private recoger(t: Banda) {
    if (!t.hilo || !this.tuneles.has(t)) return;
    // Se compara lo pagado con lo tendido entre todas las torres unidas.
    const unidas = new Set<Banda>([t]);
    let sobra = 0;
    for (const u of unidas) { sobra += (u.hilo ?? 0) - this.vecinas(u).reduce((a, o) => a + (Math.abs(o.x - u.x) + Math.abs(o.y - u.y)) / 2, 0); for (const o of this.vecinas(u)) unidas.add(o); }
    const n = Math.min(t.hilo, sobra);
    if (n <= 0) return;
    this.pagar(-n * CABLE); this.enrollar(t, n); this.historial.anotar({ clase: 'cable', e: t, n });
  }
  /** Descuenta cable de lo que pagó una torre. */
  enrollar(t: Banda, n: number) { t.hilo = (t.hilo ?? 0) - n; t.pagado -= n * CABLE; }

  private pagar(monto: number) { if (monto) { this.monedas -= monto; this.historial.anotar({ clase: 'pago', monto }); } }

  /** Mientras se abre una partida, cada quien ya está donde trabaja. */
  gentePuesta = false;
  /** La gente de cada casa trabaja en el recibo más cercano. */
  /** Trabajadores que no caben en ningún recibo. */
  sinPuesto = 0;
  /** Cuántos esperan en cada casa. */
  readonly enCasa = new Map<Casa, number>();
  repartirGente() {
    if (this.gentePuesta) return;
    const van = new Map<Recibo, Casa[]>([...this.recibos].map((r) => [r, []]));
    // Cada quien va al recibo más cercano que tenga puesto; si no hay en ninguno, espera en la casa.
    this.sinPuesto = 0; this.enCasa.clear();
    for (const c of this.casas) for (let i = 0; i < this.vivenEn(c); i++) { const r = this.reciboDe(c, (x) => van.get(x)!.length < valorDe(x, 'puestos')); if (r) van.get(r)!.push(c); else { this.enCasa.set(c, (this.enCasa.get(c) ?? 0) + 1); if (this.recibos.size) this.sinPuesto++; } }
    for (const [r, casas] of van) {
      // Quien se va deja pesado lo que llevaba.
      while (r.recolectores.length > casas.length) { const p = r.recolectores.pop()!; if (p.lleva) r.salida[p.lleva] = (r.salida[p.lleva] ?? 0) + p.carga; }
      while (r.recolectores.length < casas.length) { const c = casas[r.recolectores.length]!; r.recolectores.push(nuevoRecolector(c.x, c.y, r.recolectores.length % 3)); }
    }
  }
  vivenEn(c: Casa) { return valorDe(c, 'gente') + this.efecto('camarotes'); }
  reciboDe(c: { x: number; y: number }, sirve: (r: Recibo) => boolean = () => true): Recibo | null {
    let mejor: Recibo | null = null, cerca = Infinity;
    for (const r of this.recibos) { const d = Math.hypot(r.x - c.x, r.y - c.y); if (d < cerca && sirve(r)) { cerca = d; mejor = r; } }
    return mejor;
  }

  /** Costales de café verde vendidos: la fama que miran los compradores exigentes. */
  verdesVendidos() { return (['costalVerde', 'costalHoney', 'costalNatural', 'costalBio', 'costalCofer', 'costalExcelso', 'costalSupremo', 'cajaTostado', 'cajaHoney', 'cajaNatural', 'cajaBio', 'cajaCofer', 'bolsaTostado', 'bolsaHoney', 'bolsaNatural', 'bolsaBio', 'bolsaCofer', 'costalSelHoney', 'costalSelNatural', 'costalSelBio'] as const).reduce((n, t) => n + this.totalDe(this.vendido, t), 0); }
  /** Los verdes vendidos y la recomendación con que se llegó. */
  fama() { return this.verdesVendidos() + (this.nivel?.fama ?? 0); }
  /** Si ese comprador llega hasta esta finca. */
  compra(c: IdComprador) { return !this.nivel || this.nivel.compradores.includes(c); }
  venderA(m: Muelle, c: IdComprador): boolean {
    if (!this.compra(c) || this.fama() < COMPRADORES[c].pide) return false;
    m.comprador = c;
    return true;
  }
  /** Lo que ya estaba cargado y el comprador no quiere se lo lleva la Federación. */
  private precioEn(m: Muelle, t: TipoCostal) { return Math.round((this.precioDeVenta(m.comprador, t) || PRECIO[t] * this.efecto('fama')) * valorDe(m, 'trato')); }
  /** Lo que paga hoy un comprador por un costal; 0 si no lo compra. */
  precioDeVenta(c: IdComprador, t: TipoCostal) { return Math.round(precioCon(c, t) * this.efecto('fama')); }

  /** Lo que vale hoy una mejora de toda la finca. */
  efecto(id: IdFinca) { return FINCA[id].valores[this.finca[id] ?? 0]!; }
  /** Cuánto más café da la finca por cuidar las matas y a la gente que las coge. */
  rinde() { return this.efecto('luna') + CUIDA.almuerzo[this.finca.almuerzo ?? 0]! + CUIDA.canastos[this.finca.canastos ?? 0]!; }
  /** Cambia lo que trae una tienda, o la cierra. Lo que ya venía en camino llega igual. */
  pedir(t: Tienda, que: Insumo | null) { if (!que || surte(t, que)) { t.pide = que; delete t.pedia; } }
  /** Todavía sube más, pero en otra finca de la historia. */
  topada(id: IdFinca) { const n = this.finca[id] ?? 0; return !!this.nivel && n >= topeFinca(this.nivel, id) && n < FINCA[id].precios.length; }
  /** Lo que cuesta subirla, o null si aquí ya no sube más. */
  precioFinca(id: IdFinca): number | null { return this.topada(id) ? null : FINCA[id].precios[this.finca[id] ?? 0] ?? null; }
  /** Se vende en un cuarto que ya esté hecho. */
  cuartoAbierto(id: IdFinca) { return abierto(this.casa, this.finca, MUESTRA_MEJORA[id].cuarto); }
  mejorarFinca(id: IdFinca): boolean {
    const precio = this.precioFinca(id);
    if (!this.cuartoAbierto(id) || precio === null || precio > this.monedas) return false;
    this.monedas -= precio;
    const n = this.finca[id] = (this.finca[id] ?? 0) + 1, [x, y] = MUESTRA_MEJORA[id].sitios[n - 1]!;
    this.ubicar(`${id}-${n}`, x, y);
    if (id === 'camarotes') this.repartirGente();
    return true;
  }
  /** La casa principal, con su tamaño, sus colores y lo que tiene afuera y adentro. */
  readonly casa: CasaPrincipal = casaNueva();
  private hitos?: Hito[];
  /** Todos los logros que dan orgullo en esta finca. */
  get logros(): readonly Hito[] { return this.hitos ??= hitosDe(this.nivel); }
  /** Orgullo para gastar en la casa por fuera. En pruebas no se acaba. */
  get orgullo(): number { return this.sinFondo ? Infinity : this.casa.regalo + this.logros.reduce((a, h) => a + (this.casa.hitos.includes(h.id) ? h.vale : 0), 0) - gastado(this.casa); }
  /** Anota los logros nuevos. */
  revisarLogros() { for (const h of this.logros) if (!this.casa.hitos.includes(h.id) && h.listo(this)) this.casa.hitos.push(h.id); }
  /** El orgullo que cuesta ampliarla, o null si aquí ya no crece más. */
  precioCasa(): number | null { return this.casa.tamano < topeCasa(this.nivel) ? TAMANOS[this.casa.tamano + 1]!.precio : null; }
  ampliarCasa(): boolean {
    const precio = this.precioCasa();
    if (precio === null || precio > this.orgullo) return false;
    this.casa.tamano++;
    return true;
  }
  /** Compra un adorno de afuera y lo deja en su sitio. */
  comprarCosa(id: IdCosa): boolean {
    if (this.casa.cosas[id] || COSAS[id].precio > this.orgullo || !cosasPara(this.nivel).includes(id)) return false;
    if (esMascota(id)) this.casa.cosas[id] = { x: COSAS[id].x, y: COSAS[id].y }; else this.ubicar(id, COSAS[id].x, COSAS[id].y);
    return true;
  }
  /** Lo ya pintado una vez se vuelve a poner gratis. */
  pintar(n: number): boolean {
    const nueva = n > 0 && !this.casa.tiene.includes(n), precio = nueva ? PRECIO_PINTURA[n] : 0;
    if (precio === undefined || precio > this.orgullo) return false;
    if (nueva) this.casa.tiene.push(n);
    this.casa.pintura = n;
    return true;
  }
  /** La pone en el sitio libre más cercano. Si no cabe, devuelve todo el cuarto a su sitio de siempre, donde sí cabe todo. */
  private ubicar(id: IdPuesto, x: number, y: number) {
    const { casa, finca, mapa } = this, q = sitioLibre(casa, finca, mapa.region, id, x, y);
    if (q) { casa.cosas[id] = q; return; }
    for (const p of puestasEn(casa, finca, cuartoDe(id))) if (p.id in COSAS) casa.cosas[p.id] = { x: COSAS[p.id as IdCosa].x, y: COSAS[p.id as IdCosa].y }; else delete casa.cosas[p.id];
    if (id in COSAS) casa.cosas[id] = { x: COSAS[id as IdCosa].x, y: COSAS[id as IdCosa].y }; else delete casa.cosas[id];
  }
  private puesta(id: IdPuesto) { return puestasEn(this.casa, this.finca, cuartoDe(id), true).find((p) => p.id === id); }
  /** Corre una cosa. Si ahí hay otra, queda al lado; devuelve false si no hubo por dónde. */
  correrCosa(id: IdPuesto, x: number, y: number): boolean {
    const p = this.puesta(id), q = p && !p.guardada && sitioLibre(this.casa, this.finca, this.mapa.region, id, x, y);
    if (!q) return false;
    this.casa.cosas[id] = q;
    return true;
  }
  /** La guarda sin perderla, o la vuelve a sacar. */
  guardarCosa(id: IdPuesto, si: boolean) { const p = this.puesta(id); if (!p) return; if (si) this.casa.cosas[id] = { x: p.x, y: p.y, guardada: true }; else this.ubicar(id, p.x, p.y); }

  /** Un nombre vacío deja el que estaba. */
  bautizar(nombre: string) { this.nombre = [...nombre.replace(/\s+/g, ' ').trim()].slice(0, LARGO_NOMBRE).join('').trim() || this.nombre; }

  /** Hasta dónde se mejoran las piezas en esta finca. */
  get topePiezas() { return this.nivel?.piezas ?? 2; }
  /** Todavía sube más, pero en otra finca de la historia. */
  piezaTopada(e: Entidad, pista: Pista) { return (e.nivel[pista] ?? 0) >= this.topePiezas && precioNivel(e, pista) !== null; }
  /** Lo que cuesta subirla, o null si aquí ya no sube más. */
  precioMejora(e: Entidad, pista: Pista) { return this.piezaTopada(e, pista) ? null : precioNivel(e, pista); }
  /** Sube un nivel de una pieza. */
  mejorar(e: Entidad, pista: Pista): boolean {
    const precio = this.precioMejora(e, pista), n = e.nivel[pista] ?? 0, monto = this.gratis ? 0 : precio;
    if (precio === null || monto! > this.monedas) return false;
    this.historial.anotar({ clase: 'nivel', e, pista, antes: n, despues: n + 1, monto: monto! });
    this.ponerNivel(e, pista, n + 1, monto!);
    return true;
  }
  /** Baja un nivel de una pieza y devuelve lo que costó ese nivel. */
  bajarNivel(e: Entidad, pista: Pista): boolean {
    const n = e.nivel[pista] ?? 0;
    if (n <= 0) return false;
    const precio = this.gratis ? 0 : precioNivel({ tipo: e.tipo, nivel: { ...e.nivel, [pista]: n - 1 } }, pista) ?? 0;
    const monto = -Math.min(precio, e.invertido);
    this.historial.anotar({ clase: 'nivel', e, pista, antes: n, despues: n - 1, monto });
    this.ponerNivel(e, pista, n - 1, monto);
    return true;
  }

  ponerNivel(e: Entidad, pista: Pista, n: number, monto: number) {
    e.nivel[pista] = n; e.invertido += monto; this.monedas -= monto;
    if (pista === 'gente' || pista === 'puestos') this.repartirGente();
    // Al deshacer la mejora, esa cadena ya no vende lo que se estaba pidiendo.
    if (e.tipo === 'tienda' && e.pide && !surte(e, e.pide)) { e.pedia ??= e.pide; e.pide = ['maracuya', 'lulo'].includes(e.pide) ? 'naranja' : 'abono'; }
    else if (e.tipo === 'tienda' && e.pedia && surte(e, e.pedia)) { e.pide = e.pedia; delete e.pedia; }
    if (e.tipo === 'subterraneo') this.reconectar(e.x, e.y); // Con el nivel cambia hasta dónde llega.
  }
  /** Al abrir una partida las bocas ya tienen su nivel: se vuelven a buscar. */
  reenlazar() { for (const t of [...this.tuneles]) this.reconectar(t.x, t.y); }

  /** Si ya se tiene esa pieza, de entrada o por una mejora. */
  disponible(tipo: TipoEdificio) { return this.existe(tipo) && (INICIALES.includes(tipo) || MEJORAS.some((x) => this.mejoras.has(x.id) && x.abre.includes(tipo))); }
  /** Hay piezas que solo se usan en una región, y otras que se aprenden en una finca más adelante. */
  existe(tipo: TipoEdificio) {
    const { region } = EDIFICIOS[tipo], x = MEJORAS.find((o) => o.abre.includes(tipo));
    return (!region || region === this.mapa.region) && (!x || this.permite(x.id));
  }

  /** Si ese proceso ya se desbloqueó. */
  sabe(r: Receta) { return (!r.heredada || this.heredadas) && (!r.mejora || this.mejoras.has(r.mejora)); }

  /** Mejoras que ya se pueden comprar, alcance o no la plata. */
  ofertas(): Mejora[] { return MEJORAS.filter((x) => this.permite(x.id) && !this.mejoras.has(x.id) && requisitos(x).every((p) => this.mejoras.has(p))); }

  /** Cura la roya de un lote a cambio de monedas. */
  fumigar(l: Lote | Campo): boolean {
    const costo = l.tipo === 'campo' ? costoFumigar(l) : ROYA.fumigar;
    if (!l.roya || this.monedas < costo) return false;
    this.monedas -= costo;
    l.roya = 0;
    return true;
  }

  /** Lo producido o vendido de algo, sumando sus variedades. */
  totalDe(cuenta: Inventario, t: TipoBase) { return (cuenta[t] ?? 0) + FINAS.reduce((n, v) => n + (deVariedad(t, v) === t ? 0 : cuenta[deVariedad(t, v)] ?? 0), 0); }

  comprar(id: IdMejora): boolean {
    const x = this.ofertas().find((o) => o.id === id);
    if (!x || this.monedas < x.precio) return false;
    this.monedas -= x.precio;
    this.mejoras.add(id);
    return true;
  }

  private bandaEn(x: number, y: number): Banda | null {
    const e = this.en(x, y);
    return esBanda(e) ? e : null;
  }

  /** Devuelve null si se puede construir, o el motivo por el que no. */
  /** Por qué no se puede poner ahí, o null. Un plano no mira la plata. */
  impedimento(tipo: TipoEdificio, x: number, y: number, plano = false, como?: Omit<Punta, 'x' | 'y'>): string | null {
    if (tipo in SIEMBRA && this.campos.length) {
      const c = this.campoEn(x, y), v = SIEMBRA[tipo as TipoLote];
      if (!c) return 'Siembra en una zona de cultivo, la de tierra arada';
      return c.variedad === v ? `${c.nombre} ya tiene ${VARIEDADES[v].nombre}` : plano ? null : this.faltan(this.costoSiembra(c, v) - c.pagado);
    }
    const lado = EDIFICIOS[tipo].lado;
    if (!this.mapa.dentro(x, y) || !this.mapa.dentro(x + lado - 1, y + lado - 1)) return 'Fuera del mapa';
    const nivel = this.mapa.altura[this.mapa.indice(x, y)];
    for (let j = y; j < y + lado; j++) for (let i = x; i < x + lado; i++) {
      const k = this.mapa.indice(i, j);
      const suelo = this.mapa.suelo[k];
      if (tipo === 'puente') { if (suelo !== Suelo.Agua) return suelo === Suelo.Camino ? 'Por el camino la banda pasa a ras: no hace falta puente' : 'El puente va sobre el agua'; }
      else if (suelo === Suelo.Agua) return 'Es el río o la quebrada: crúzalo con un puente';
      // Lo que ya estaba construido sobre un camino se respeta.
      else if (suelo === Suelo.Camino && !this.gratis && tipo !== 'banda') return 'Por aquí pasa el camino: solo lo cruza una banda';
      if (suelo === Suelo.Barranco) return this.permite('garrucha') ? 'Es un barranco: solo lo cruza la garrucha' : 'Es un barranco: aquí no se construye';
      if (this.mapa.zona[k]) return this.mapa.zona[k]! < 101 ? 'Aquí va café: toca el campo para sembrarlo' : `Aquí está: ${NOMBRE_ADORNO[this.mapa.adornos[this.mapa.zona[k]! - 101]!.tipo]}`;
      if (this.mapa.altura[k] !== nivel) return 'El terreno debe estar al mismo nivel';
      const e = this.en(i, j);
      if (e && !(sonBandas(tipo) && esBanda(e)) && !(reemplaza(tipo, e) && (!esLote(e) || (e.x === x && e.y === y)))) return 'Ya hay algo aquí';
    }
    return plano ? null : this.faltan(this.costoDe(tipo, [{ ...como, x, y }])[0]!);
  }

  /** Gira una banda o un brazo ya puestos. */
  rotar(x: number, y: number, pasos = 1): boolean {
    const e = this.en(x, y);
    if (!e || (!esBanda(e) && !esBrazo(e) && e.tipo !== 'muelle') || vaEnPar(e.tipo)) return false;
    this.orientar(e, girar(e.dir, pasos)); if (esBrazo(e)) this.aMano.add(e);
    return true;
  }

  /** Qué tanto sentido tiene pasar café de una pieza a otra. */
  private encaja(de: Entidad, a: Entidad): number {
    const boca = (e: Entidad) => vaEnPar(e.tipo) ? (e as Banda).boca : null;
    // De una entrada no se saca y a una salida no se le echa: el brazo va al revés.
    if (boca(de) === 'entra' || boca(a) === 'sale') return 0;
    if (boca(a) === 'entra' && (de.tipo === 'bodega' || esMaquina(de))) return 4;
    if (boca(de) === 'sale' && esBanda(a)) return 2; // De la salida a otra banda.
    if (boca(a) === 'entra' && esBanda(de)) return 2; // De una banda a la entrada.
    if (de.tipo === 'recibo') return esBanda(a) || a.tipo === 'bodega' || esMaquina(a) ? 5 : 0;
    if (de.tipo === 'tienda') return a.tipo === 'casa' || a.tipo === 'recibo' ? 0 : 5;
    if (a.tipo === 'muelle') return 4;
    // Entre dos máquinas manda la receta: el café va de la que lo produce a la que lo recibe, no al revés.
    if (esMaquina(a) && esMaquina(de)) return SIRVE[de.tipo].has(a.tipo) ? 5 : 1;
    if (esMaquina(a)) return esBanda(de) || de.tipo === 'bodega' ? ([...this.brazos].some((b) => this.puntas(b).destino === a) ? 2 : 4) : 1;
    if (esMaquina(de)) return esBanda(a) || a.tipo === 'bodega' ? 3 : 0;
    if (esBanda(de) && (a.tipo === 'bodega' || esLote(a))) return 3;
    return de.tipo === 'bodega' && esBanda(a) ? 1 : 0;
  }

  /** Lo mismo que `sugerirDir`, pero si derecho no hay a dónde entregar, dobla hacia la máquina, la bodega o la banda que quede al lado. */
  sugerir(x: number, y: number, tipo: TipoBrazo = 'brazo'): { dir: Dir; dobla: Giro } | null {
    const recto = this.sugerirDir(x, y, tipo);
    if (recto !== null) return { dir: recto, dobla: 0 };
    const r = BRAZO[tipo].alcance, en = (d: Dir) => this.en(x + DX[d] * r, y + DY[d] * r);
    let mejor: { dir: Dir; dobla: Giro } | null = null, puntos = 2; // Con menos de 3 no es claro: queda derecho.
    for (let d = 0 as Dir; d < 4; d++) {
      const de = en(girar(d, 2));
      if (!de || en(d)) continue;
      for (const g of [1, 3] as const) {
        const a = en(girar(d, g)), p = a && a !== de && !esLote(a) ? this.encaja(de, a) : 0;
        if (p > puntos) { puntos = p; mejor = { dir: d as Dir, dobla: g }; }
      }
    }
    return mejor;
  }

  /** Dirección más lógica para un brazo en esta casilla, o null si no es clara. */
  sugerirDir(x: number, y: number, tipo: TipoBrazo = 'brazo'): Dir | null {
    const r = BRAZO[tipo].alcance;
    let mejor: Dir | null = null, puntos = 0;
    for (let d = 0 as Dir; d < 4; d++) {
      const de = this.en(x - DX[d] * r, y - DY[d] * r), a = this.en(x + DX[d] * r, y + DY[d] * r);
      if (de && !a && this.campoEn(x + DX[d] * r, y + DY[d] * r)?.variedad && puntos < 3) { puntos = 3; mejor = d as Dir; }
      if (!de || !a || de === a) continue;
      const p = this.encaja(de, a);
      if (p > puntos) { puntos = p; mejor = d as Dir; }
    }
    return mejor;
  }

  /** Los que quien juega giró a propósito: esos no se acomodan solos. */
  private readonly aMano = new WeakSet<Brazo>();
  /** Si el brazo ya se giró a mano, se respeta aunque el juego lo vea al revés. */
  giradoAMano(b: Brazo) { return this.aMano.has(b); }
  /** Un brazo que se pone con la dirección escogida a mano tampoco se acomoda solo. */
  marcarAMano(b: Brazo) { this.aMano.add(b); }
  /** Hacia dónde debería mirar un brazo que claramente está mal puesto; null si está bien o no se sabe. */
  malPuesto(b: Brazo): Dir | null {
    if (b.dobla) return null;
    const { origen, destino } = this.puntas(b);
    if (destino && 'tipo' in destino && destino.tipo === 'campo') return null;
    // Con algo a cada lado solo está mal si al revés sí tiene sentido.
    if (origen && destino && esMaquina(origen) && esBanda(destino as Entidad) && this.leFalta(origen, destino as Banda)) return girar(b.dir, 2);
    if (origen && destino && origen !== destino && (this.encaja(origen, destino as Entidad) > 1 || this.encaja(destino as Entidad, origen) < 3)) return null;
    // Entre bodega y banda sirven los dos sentidos: el que está puesto funciona y no se marca.
    if (origen && destino && origen !== destino && ((origen.tipo === 'bodega' && esBanda(destino)) || (esBanda(origen) && (destino as Entidad).tipo === 'bodega'))) return null;
    const d = this.sugerirDir(b.x, b.y, b.tipo);
    return d === b.dir ? null : d;
  }
  /** Saca de una máquina a la que nada le llega y suelta en una banda que ya trae qué darle. */
  private leFalta(a: Maquina, de: Banda): boolean {
    const linea = new Set<Entidad>(this.linea(de)); let trae = false;
    for (const b of this.brazos) { const { origen, destino } = this.puntas(b); if (destino === a) return false; if (origen && origen !== a && destino && linea.has(destino as Entidad)) trae ||= esMaquina(origen) ? SIRVE[origen.tipo].has(a.tipo) : origen.tipo === 'recibo' && RECETAS[a.tipo].some((r) => 'cereza' in r.entra); }
    return trae;
  }
  /** Al poner una pieza, los brazos que la esperaban al lado se voltean hacia donde sirve. */
  acomodarBrazos(x: number, y: number, lado: number): Brazo[] {
    const cambian: Brazo[] = [];
    for (const b of this.brazos) {
      const r = BRAZO[b.tipo].alcance;
      if (b.x < x - r || b.x >= x + lado + r || b.y < y - r || b.y >= y + lado + r || this.aMano.has(b)) continue;
      const d = this.malPuesto(b); if (d === null) continue;
      this.orientar(b, d); cambian.push(b);
    }
    return cambian;
  }

  /** Producto que deja pasar un filtro o que lleva un brazo; null es cualquiera. */
  filtrar(e: Banda | Brazo | Bodega | Maquina, tipo: Filtro | null) {
    if ((e.filtro ?? null) === tipo) return;
    this.historial.anotar({ clase: 'filtro', e, antes: e.filtro ?? null, despues: tipo });
    e.filtro = tipo;
    if (esMaquina(e)) e.empaca = null;
  }
  /** Las variedades que corta el Recibo; null o vacío borra el filtro y corta todas. */
  recibeVariedades(r: Recibo, vs: readonly Variedad[] | null) {
    const antes = r.recibe ? [...r.recibe] : null;
    const despues = vs?.length ? (Object.keys(VARIEDADES) as Variedad[]).filter((v) => vs.includes(v)) : null;
    if ((antes?.join() ?? '') === (despues?.join() ?? '')) return;
    this.historial.anotar({ clase: 'recibo', e: r, antes, despues });
    if (despues?.length) r.recibe = despues; else delete r.recibe;
  }

  /** Escoge por dónde sale primero; null reparte parejo. */
  priorizar(e: Banda, por: Giro | null) {
    if ((e.primero ?? null) === por) return;
    this.historial.anotar({ clase: 'primero', e, antes: e.primero ?? null, despues: por });
    e.primero = por;
  }
  /** Por dónde sale lo que separa un filtro. */
  apartarPor(e: Banda, por: Giro) {
    const antes = e.aparta ?? 0;
    if (antes === por) return;
    this.historial.anotar({ clase: 'aparta', e, antes, despues: por });
    e.aparta = por;
  }
  /** Si el brazo saca siempre o solo lo que sobra. */
  soloExceso(e: Brazo, si: boolean) {
    if (!!e.exceso === si) return;
    this.historial.anotar({ clase: 'exceso', e, despues: si });
    e.exceso = si;
  }
  /** Hacia dónde entrega un brazo: derecho o doblando a un lado. */
  doblar(e: Brazo, por: Giro) {
    const antes = e.dobla ?? 0;
    if (antes === por) return;
    this.historial.anotar({ clase: 'dobla', e, antes, despues: por });
    e.dobla = por;
    this.alCambiar(e, 'cambio');
  }
  /** Si ya no le cabe más de eso: lo que se saque ahora es lo que sobra. */
  rebosa(e: Entidad, t: TipoObjeto): boolean {
    if (esBanda(e)) return e.objetos.length >= e.largo / SEPARACION;
    if (e.tipo === 'bodega') return e.total + pesoDe(t) > valorDe(e, 'cupo');
    if (e.tipo === 'recibo') return suma(e.salida) >= cupoRecibo(e);
    if (e.tipo === 'tienda') return (e.salida[t] ?? 0) + TIENDA.trae > TIENDA.cupo;
    if (esMaquina(e)) return RECETAS[e.tipo].some((r) => r.sale[t] && (e.salida[t] ?? 0) + r.sale[t]! > topesDe(e.tipo)[t]!);
    return true;
  }

  /** La fruta que hay en el cofermentador; si una partida vieja quedó con varias, la que más tiene. */
  private frutaEn(m: Maquina): Fruta | null { let mejor: Fruta | null = null; for (const f of FRUTAS) if ((m.entrada[f] ?? 0) > (mejor ? m.entrada[mejor]! : 0)) mejor = f; return mejor; }
  /** La que se ve en la olla: la que está fermentando o la que ya llegó. */
  frutaDe(m: Maquina): Fruta | null { return (m.avance >= 0 && FRUTAS.find((f) => m.receta.entra[f])) || this.frutaEn(m); }
  /** Le falta fruta para la tanda que sigue. */
  sinFruta(m: Maquina) { const f = this.frutaEn(m); return m.tipo === 'cofermentador' && m.avance < 0 && (!f || m.entrada[f]! < entradasDe(m.tipo)[f]!); }
  /** Una sola a la vez: cambia cuando no le alcanza para otra tanda y hace rato no le llega más. */
  private cabeFruta(m: Maquina, t: Fruta) { const f = this.frutaEn(m); return !f || f === t || (this.sinFruta(m) && this.tick - (m.llego ?? 0) >= ESPERA_CAMBIO); }

  /** Lo que empaca una ensacadora: lo escogido o lo que tiene entre manos. */
  empacaDe(m: Maquina): Filtro | null { return m.filtro ?? m.empaca ?? null; }
  /** Si puede pasar a otro producto: no le alcanza para otro costal y hace rato no le llega más. El resto queda guardado para cuando vuelva. */
  private suelta(m: Maquina) { return !m.empaca || (m.avance < 0 && (m.entrada[m.empaca] ?? 0) < entradasDe(m.tipo)[m.empaca]! && this.tick - (m.llego ?? 0) >= ESPERA_CAMBIO); }
  private empacaria(m: Maquina, t: TipoObjeto) { return m.filtro ? pasaFiltro(m.filtro, t) : m.empaca === t || this.suelta(m); }
  /** Un producto al tiempo: queda apartada desde que el brazo toma. */
  private apartar(m: Maquina, t: TipoObjeto) {
    if (m.empaca !== t) {
      if (m.empaca && m.entrada[m.empaca]) { if (m.cambio !== undefined && this.tick - m.cambio < 2400) m.mezcla = this.tick; m.cambio = this.tick; }
      m.empaca = t;
    }
    m.llego = this.tick;
  }

  /** Lo que lleva una banda o un brazo. */
  lleva(e: Banda | Brazo): TipoObjeto[] { return esBanda(e) ? e.objetos.map((o) => o.tipo) : e.mano ? [e.mano] : []; }

  /** Lo que hay en una bodega; si una vieja quedó con varias cosas, la que más tiene. */
  guarda(b: Bodega): TipoObjeto | null {
    let mejor: TipoObjeto | null = null;
    if (b.total) for (const t in b.contenido) if ((b.contenido[t as TipoObjeto] ?? 0) > (mejor ? b.contenido[mejor]! : 0)) mejor = t as TipoObjeto;
    return mejor;
  }
  /** Bota lo guardado y la deja lista para otro producto. */
  vaciarBodega(e: Bodega): boolean {
    if (!e.total && !e.filtro) return false;
    this.historial.anotar({ clase: 'bodega', e, antes: { ...e.contenido }, filtro: e.filtro });
    this.llenarBodega(e, {}, null);
    return true;
  }
  llenarBodega(e: Bodega, contenido: Inventario, filtro: Filtro | null) {
    e.contenido = { ...contenido }; e.filtro = filtro;
    e.total = (Object.entries(contenido) as [TipoObjeto, number][]).reduce((n, [t, k]) => n + k * pesoDe(t), 0);
  }

  /** Bota lo que lleva, por si algo se coló. La pieza queda igual. */
  vaciar(e: Banda | Brazo): boolean {
    if (!this.lleva(e).length) return false;
    this.historial.anotar({ clase: 'vaciado', e, antes: esBanda(e) ? { objetos: e.objetos, mano: null, fase: 'tomar', cuenta: 0 } : { objetos: [], mano: e.mano, fase: e.fase, cuenta: e.cuenta } });
    this.cargar(e, null);
    return true;
  }

  /** Le pone encima una carga, o nada. */
  cargar(e: Banda | Brazo, c: Carga | null) {
    if (esBanda(e)) e.objetos = c ? c.objetos.map((o) => ({ ...o })) : [];
    else { e.mano = c?.mano ?? null; e.fase = c?.fase ?? 'vuelta'; e.cuenta = c?.cuenta ?? giroDe(e); }
  }

  orientar(e: Banda | Brazo | Muelle, dir: Dir) {
    if (e.dir === dir) return;
    this.historial.anotar({ clase: 'giro', e, antes: e.dir, despues: dir });
    e.dir = dir;
    if (esBanda(e)) {
      for (const o of e.objetos) o.desde = dir;
      this.reconectar(e.x, e.y);
    }
    this.alCambiar(e, 'cambio');
  }

  construir(tipo: TipoEdificio, x: number, y: number, dir: Dir = 0, boca?: Boca, sigue: Dir | null = null): Entidad | null {
    if (this.impedimento(tipo, x, y, false, { dir, ...(boca && { boca }), sigue }) || (tipo in SIEMBRA && this.campos.length)) return null;

    const previa = this.en(x, y);
    if (previa && previa.tipo === tipo && esBanda(previa) && !vaEnPar(tipo)) {
      this.orientar(previa, dir);
      return previa;
    }
    // Volver a poner una torre o una boca donde ya había una la acomoda: conserva sus mejoras y lo que costó.
    const misma = previa && previa.tipo === tipo && esBanda(previa) ? previa : null, hilo = tipo === 'garrucha' && !this.gratis ? this.cableDe({ x, y, dir, ...(boca && { boca }), sigue }) : 0, cerca = misma ? this.vecinas(misma) : [];
    // Al cambiar una pieza por otra de su familia no se pierde lo que lleva.
    if (reemplaza(tipo, previa) || (previa && vaEnPar(previa.tipo))) { this.retirar(previa!); if (!misma) this.pagar(-this.vale(previa!)); }

    const nuevo = (misma ? 0 : this.precioDe(tipo)) + hilo * CABLE;
    this.pagar(nuevo);
    const base = { id: this.proximoId++, x, y, pagado: nuevo + (misma?.pagado ?? 0), invertido: misma?.invertido ?? 0, nivel: { ...misma?.nivel } };
    let e: Entidad;
    switch (tipo) {
      case 'banda': case 'subterraneo': case 'divisor': case 'filtro': case 'puente': case 'garrucha':
        e = { ...base, tipo, dir, objetos: heredar(previa), largo: LARGO, siguiente: null, salidas: [], turno: 0,
          filtro: null, boca: vaEnPar(tipo) ? boca ?? this.bocaPara(tipo, x, y, dir) : null, par: null, sigue: tipo === 'garrucha' ? sigue : null, otra: null, ...((hilo || misma?.hilo) && { hilo: hilo + (misma?.hilo ?? 0) }), entradas: [], ultimaEntrada: null, curva: dir };
        break;
      case 'brazo': case 'largo': case 'gancho': case 'ganchoLargo':
        e = { ...base, tipo, dir, fase: esBrazo(previa) && previa.mano ? 'soltar' : 'tomar', cuenta: 0, mano: esBrazo(previa) ? previa.mano : null, filtro: esBrazo(previa) ? previa.filtro : null, exceso: esBrazo(previa) && !!previa.exceso, ...(esBrazo(previa) && previa.dobla && { dobla: previa.dobla }) };
        break;
      case 'lote': case 'loteCaturra': case 'loteSl28': case 'loteGeisha': {
        const f = franja(this.mapa.altura[this.mapa.indice(x, y)]!);
        // Al resembrar se pierde la cereza que había, pero no el abono.
        const v = VARIEDADES[SIEMBRA[tipo]], antes = esLote(previa) ? previa : null;
        e = { ...base, tipo, kilos: antes || v.roya ? 0 : LOTE.inicial, avance: 0, ticksPorKilo: Math.round(LOTE.ticksPorKilo / f.produccion / v.rinde), roya: 0,
          abono: antes?.abono ?? 0, abonoPremium: antes?.abonoPremium ?? 0, fertilizante: antes?.fertilizante ?? 0, cogido: 0, mejora: antes?.mejora ?? LOTE.mejoraAbono, efecto: antes?.efecto ?? 0 };
        break;
      }
      case 'bodega':
        e = { ...base, tipo, contenido: {}, total: 0, recibidos: 0, filtro: null, historial: new Array<number>(60).fill(0) };
        break;
      case 'recibo': e = { ...base, tipo, salida: {}, estado: 'falta-insumo', recolectores: [], uso: new Uso() }; break;
      case 'casa': e = { ...base, tipo }; break;
      case 'muelle': e = { ...base, tipo, dir, contenido: {}, total: 0, viaje: 0, carga: 1, comprador: 'federacion', uso: new Uso() }; break;
      case 'tienda': e = { ...base, tipo, pide: this.mejoras.has('cofer') ? 'naranja' : 'abono', salida: {}, viaje: 0, trae: null }; break;
      default:
        e = { ...base, tipo, entrada: {}, receta: RECETAS[tipo][RECETAS[tipo].length - 1]!, salida: {}, avance: -1, estado: 'falta-insumo', uso: new Uso(), ...(esEmpaque(tipo) && { filtro: null, empaca: null }) };
    }
    // El abuelo dejó café ya lavado en la primera ensacadora: así la primera venta no se hace esperar.
    if (tipo === 'ensacadora' && this.nivel?.id === 'valle' && !this.gratis && !this.producido.costalHumedo && ![...this.maquinas].some((q) => q.tipo === tipo)) (e as Maquina).entrada.humedo = REGALO_LAVADO;
    this.insertar(e);
    if (tipo === 'garrucha' && !this.gratis) for (const t of new Set([e as Banda, ...cerca, ...this.vecinas(e as Banda)])) this.recoger(t);
    return e;
  }

  private conjuntoDe(e: Entidad): Set<Entidad> {
    if (esBanda(e)) return this.bandas as Set<Entidad>;
    if (esBrazo(e)) return this.brazos as Set<Entidad>;
    if (esLote(e)) return this.lotes as Set<Entidad>;
    const mapa = {
      recibo: this.recibos, casa: this.casas, muelle: this.muelles, tienda: this.tiendas, bodega: this.bodegas,
    };
    return (e.tipo in mapa ? mapa[e.tipo as keyof typeof mapa] : this.maquinas) as Set<Entidad>;
  }

  insertar(e: Entidad) {
    this.entidades.set(e.id, e);
    this.conjuntoDe(e).add(e);
    this.anotarRegalo(e, 1);
    this.ocupar(e, e.id);
    if (esBanda(e) && vaEnPar(e.tipo)) this.tuneles.add(e);
    this.historial.anotar({ clase: 'alta', e });
    if (e.tipo === 'casa' || e.tipo === 'recibo') this.repartirGente();
    if (esBanda(e)) this.reconectar(e.x, e.y);
    this.alCambiar(e, 'alta');
  }

  retirar(e: Entidad) {
    this.ocupar(e, 0);
    if (esBanda(e) && vaEnPar(e.tipo)) this.tuneles.delete(e);
    this.entidades.delete(e.id);
    this.conjuntoDe(e).delete(e);
    this.anotarRegalo(e, -1);
    this.historial.anotar({ clase: 'baja', e });
    if (e.tipo === 'casa' || e.tipo === 'recibo') this.repartirGente();
    if (esBanda(e)) this.reconectar(e.x, e.y);
    this.alCambiar(e, 'baja');
  }

  /** `campos`: también arranca el café. Al arrastrar no, para no perder un campo por descuido. */
  /** Por qué no se pueden correr esas piezas, o null. Entre ellas no se estorban. */
  impideMudar(es: readonly Entidad[], dx: number, dy: number): string | null {
    for (const e of es) this.ocupar(e, 0);
    let no: string | null = null;
    for (const e of es) {
      const { lado } = EDIFICIOS[e.tipo], x = e.x + dx, y = e.y + dy;
      no = this.impedimento(e.tipo, x, y, true);
      for (let j = y; j < y + lado; j++) for (let i = x; i < x + lado; i++) if (this.en(i, j)) no ??= 'Ya hay algo aquí';
      if (no) break;
    }
    for (const e of es) this.ocupar(e, e.id);
    return no;
  }

  /** Corre unas piezas con sus mejoras, su producto y lo que llevan adentro. No cuesta. */
  mudar(es: readonly Entidad[], dx: number, dy: number): boolean {
    if (es.some((e) => esLote(e)) || this.impideMudar(es, dx, dy)) return false;
    if (!dx && !dy) return true;
    this.historial.anotar({ clase: 'mudanza', es, dx, dy });
    this.historial.callado(() => this.trasladar(es, dx, dy));
    return true;
  }

  trasladar(es: readonly Entidad[], dx: number, dy: number) {
    for (const e of es) this.retirar(e);
    for (const e of es) { e.x += dx; e.y += dy; this.insertar(e); }
  }

  /** Las que se mejoran con esta: del mismo tipo, o de la misma línea si es banda, puente o subterránea. */
  hermanas(e: Entidad): Entidad[] { return esBanda(e) ? this.linea(e).filter((o) => esTramo(o.tipo)) : [...this.entidades.values()].filter((o) => o.tipo === e.tipo); }
  /** Las que suben de una vez, contando esta: todas las hermanas que van en su nivel, o solo ella. Las dos bocas de una subterránea van juntas. */
  /** Las dos bocas de una subterránea o todas las torres de un mismo cable: una sola no serviría de nada. */
  private pegadas(e: Entidad): Entidad[] {
    if (!esBanda(e) || !vaEnPar(e.tipo)) return [e];
    const vistas = new Set<Banda>([e]);
    for (const t of vistas) for (const o of [t.par, t.otra]) if (o) vistas.add(o);
    return [...vistas];
  }
  suben(e: Entidad, p: Pista, todas: boolean): Entidad[] { const n = e.nivel[p] ?? 0; return (todas ? this.hermanas(e) : this.pegadas(e)).filter((o) => (o.nivel[p] ?? 0) === n); }

  /** Todas las bandas unidas con esta. */
  linea(b: Banda): Banda[] {
    const vistas = new Set<Banda>([b]);
    for (const x of vistas) for (const o of [x.siguiente, x.par, x.otra, ...x.entradas, ...x.salidas.map((s) => s.banda)]) if (o) vistas.add(o);
    return [...vistas];
  }

  /** Productos que la persona fijó en su lista; null mientras el juego escoge. */
  fijados: TipoBase[] | null = null;
  /** Los que ya vio: los demás salen marcados como nuevos. */
  vistos = new Set<TipoBase>(['cereza']);

  /** Lo vendido en los últimos minutos, para saber a qué ritmo entra la plata. */
  ventas: { tick: number; monto: number }[] = [];
  private vendePorMinuto(minutos: number): number {
    const minuto = 60 * TPS, ventana = minutos * minuto;
    while (this.ventas[0] && this.tick - this.ventas[0].tick > 20 * minuto) this.ventas.shift();
    const total = this.ventas.reduce((n, v) => n + (this.tick - v.tick > ventana ? 0 : v.monto), 0);
    return total * minuto / Math.max(2 * minuto, Math.min(ventana, this.tick));
  }
  /** Minutos que faltan para juntar esas monedas al ritmo de ahora, o null si todavía no se vende. */
  demora(monedas: number): number | null {
    const gana = this.vendePorMinuto(5);
    return gana ? monedas / gana : null;
  }

  demoler(x: number, y: number, campos = false): boolean {
    const e = this.en(x, y), c = this.campoEn(x, y);
    if (e) {
      const cerca = e.tipo === 'garrucha' ? this.vecinas(e) : [];
      this.retirar(e);
      this.pagar(-this.vale(e));
      for (const t of cerca) this.recoger(t);
      return true;
    }
    if (c?.variedad && campos) { this.cambiarCampo(c, vacio(), -c.pagado); return true; }
    if (!this.mapa.dentro(x, y) || !this.mapa.arbol[this.mapa.indice(x, y)]) return false;
    this.ponerArbol(x, y, 0);
    return true;
  }

  ponerArbol(x: number, y: number, arbol: number) {
    const i = this.mapa.indice(x, y), antes = this.mapa.arbol[i]!;
    if (antes === arbol) return;
    if (!arbol) this.historial.anotar({ clase: 'tala', x, y, arbol: antes });
    this.mapa.arbol[i] = arbol;
    this.alCambiarArbol(x, y);
  }

  private ocupar(e: Entidad, id: number) {
    const lado = EDIFICIOS[e.tipo].lado;
    for (let j = e.y; j < e.y + lado; j++) for (let i = e.x; i < e.x + lado; i++) {
      this.ocupacion[this.mapa.indice(i, j)] = id;
      if (id) this.ponerArbol(i, j, 0);
    }
  }

  /** Recalcula las conexiones de una casilla y sus alrededores. */
  /** Gira una torre o una boca: la que entrega cambia de lado y una suelta da un cuarto de vuelta. Las demás miran hacia su pareja y no giran. */
  girarPar(b: Banda): 'lado' | 'fija' | 'suelta' | null {
    if (!b.par && !b.otra) { this.orientar(b, girar(b.dir, 1)); return 'suelta'; }
    if (this.entregaPorLado(b)) {
      const lados = [null, girar(b.dir, 1), girar(b.dir, 3)], i = lados.indexOf(b.sigue);
      for (let k = 1; k < 3; k++) {
        this.ponerRumbo(b, lados[(Math.max(0, i) + k) % 3]!);
        if (!b.otra) return 'lado'; // Hacia allá hay otra torre esperando: se uniría sin haber pagado el cable.
      }
      this.ponerRumbo(b, i < 0 ? null : lados[i]!);
      return null;
    }
    return 'fija';
  }
  /** Manda el café en el otro sentido por todo el cable o el túnel, desde cualquiera de sus puntas. */
  invertirPar(b: Banda): boolean {
    if (!b.par && !b.otra) return false;
    const antes = this.cadena(b).at(-1)!.sigue;
    if (!this.invertir(b, null)) return false;
    this.historial.anotar({ clase: 'inverso', e: b, antes });
    return true;
  }
  /** La última torre de un cable puede entregar al frente o a los lados. */
  entregaPorLado(b: Banda) { return b.tipo === 'garrucha' && b.boca === 'sale' && !!b.par && !b.otra; }
  ponerRumbo(b: Banda, sigue: Dir | null) {
    if (b.sigue === sigue) return;
    this.historial.anotar({ clase: 'rumbo', e: b, antes: b.sigue, despues: sigue });
    b.sigue = sigue; this.reconectar(b.x, b.y); this.alCambiar(b, 'cambio');
  }
  /** Las torres o bocas unidas, de donde sale el café hasta donde llega. */
  private cadena(b: Banda): Banda[] {
    let t = b;
    while (t.boca === 'sale' && t.par) t = t.par;
    const van = [t];
    for (let s = t.boca === 'entra' ? t.par : t.otra; s; s = s.otra) van.push(s);
    return van;
  }
  /** Voltea el sentido de todo el cable, con lo que lleva. `ultima`: hacia dónde entrega la que queda de última. */
  invertir(b: Banda, ultima: Dir | null): boolean {
    const van = this.cadena(b), n = van.length - 1, rumbo = van.map((t) => (t.boca === 'entra' ? t.dir : t.sigue)), eran = van.map(({ boca, dir, sigue, objetos, largo }) => ({ boca, dir, sigue, objetos, largo }));
    const voltear = (o: Objeto, pos: number, dir: Dir): Objeto => ({ ...o, pos, desde: dir, tick: 0, avance: 0 });
    van.forEach((t, i) => {
      const llega = i < n ? opuesta(rumbo[i]!) : null, sale = i ? opuesta(rumbo[i - 1]!) : null;
      t.boca = llega === null ? 'entra' : 'sale'; t.dir = llega ?? sale!; t.sigue = llega === null ? null : sale ?? ultima;
      t.objetos = [];
    });
    this.reconectar(b.x, b.y);
    if (van.some((t, i) => i && (i === n ? t.par : t.otra) !== van[i - 1])) {
      van.forEach((t, i) => Object.assign(t, eran[i]!)); this.reconectar(b.x, b.y);
      return false;
    }
    // Cada cosa queda en el mismo punto del cable, andando hacia el otro lado.
    van.forEach((t, i) => {
      const antes = i ? eran[i - 1]! : null;
      t.objetos = [...(antes?.objetos ?? []).filter((o) => o.pos >= LARGO).map((o) => voltear(o, antes!.largo + LARGO - o.pos, t.dir)), ...eran[i]!.objetos.filter((o) => o.pos < LARGO).map((o) => voltear(o, LARGO - o.pos, t.dir))]
        .filter((o) => o.pos < t.largo).sort((p, q) => q.pos - p.pos);
      this.reconectar(t.x, t.y); this.alCambiar(t, 'cambio');
    });
    return true;
  }

  private reconectar(x: number, y: number) {
    if (this.tuneles.size) this.emparejar();
    const zona = new Set<Banda>(this.tuneles);
    for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) {
      const b = this.bandaEn(i, j);
      if (b) zona.add(b);
    }
    for (const b of zona) {
      b.salidas = [];
      if (b.boca === 'entra') { if (b.par) b.salidas.push({ banda: b.par, dir: b.dir }); }
      else if (b.otra) b.salidas.push({ banda: b.otra, dir: b.sigue! });
      else for (const giro of b.tipo === 'divisor' || b.tipo === 'filtro' ? [0, 1, 3] : [0]) {
        const dir = girar(b.sigue ?? b.dir, giro), s = this.bandaEn(b.x + DX[dir], b.y + DY[dir]);
        // A una torre de paso también se le puede arrimar café por detrás del cable que sale.
        if (s && (s.otra ? s.sigue === dir : s.dir !== opuesta(dir) && s.boca !== 'sale' && (!esCerrada(s) || s.dir === dir))) b.salidas.push({ banda: s, dir });
      }
      b.siguiente = b.salidas[0]?.banda ?? null;
    }
    for (const b of zona) {
      b.entradas = [];
      const rumbos: Dir[] = [];
      const anotar = (v: Banda | null, d: Dir) => { if (v?.salidas.some((s) => s.banda === b && s.dir === d)) { b.entradas.push(v); rumbos.push(d); } };
      if (b.boca === 'sale') { anotar(b.par, b.dir); if (b.otra) anotar(this.bandaEn(b.x - DX[b.sigue!], b.y - DY[b.sigue!]), b.sigue!); }
      else for (let d = 0 as Dir; d < 4; d++) anotar(this.bandaEn(b.x - DX[d], b.y - DY[d]), d as Dir);
      const curva = rumbos.length === 1 ? rumbos[0]! : b.dir;
      if (curva !== b.curva) {
        b.curva = curva;
        this.alCambiar(b, 'cambio');
      }
      if (b.ultimaEntrada && !b.entradas.includes(b.ultimaEntrada)) b.ultimaEntrada = null;
    }
    this.ordenViejo = true;
  }

  /** Lo que no deja pasar una pareja de un punto a otro en línea recta, o null. */
  noCruza(tipo: TipoEdificio, x: number, y: number, dir: Dir, k: number): string | null {
    if (tipo === 'subterraneo') for (let n = 1; n < k; n++) {
      const i = x + DX[dir] * n, j = y + DY[dir] * n, s = this.mapa.dentro(i, j) ? this.mapa.suelo[this.mapa.indice(i, j)] : 0;
      if (s === Suelo.Agua) return 'Bajo el agua se inunda: usa un puente';
      if (s === Suelo.Barranco) return 'No pasa por debajo de un barranco';
    }
    return null;
  }

  /** Une cada entrada, subterránea o de garrucha, con la primera salida que tenga al frente. */
  private emparejar() {
    for (const t of this.tuneles) { t.par = t.otra = null; if (t.boca === 'sale') t.largo = LARGO; }
    for (const t of this.tuneles) {
      const dir = t.boca === 'entra' ? t.dir : t.sigue;
      if (dir === null) continue;
      for (let k = 1; k <= alcanceDe(t.tipo, t.nivel); k++) {
        const o = this.bandaEn(t.x + DX[dir] * k, t.y + DY[dir] * k);
        if (!o?.boca || o.tipo !== t.tipo) continue;
        if (o.dir !== dir) { if (o.sigue === dir) break; continue; }
        if (o.boca === 'entra' || o.par || this.noCruza(t.tipo, t.x, t.y, dir, k)) break;
        if (t.boca === 'entra') t.par = o; else t.otra = o;
        o.par = t;
        t.largo = LARGO * k;
        while (t.objetos[0] && t.objetos[0].pos >= t.largo) t.objetos.shift();
        break;
      }
    }
  }

  /** La boca que le tocaría a una pieza de dos bocas puesta aquí mirando hacia `dir`: salida si atrás hay una entrada que espera su otra punta. */
  bocaPara(tipo: TipoEdificio, x: number, y: number, dir: Dir): Boca {
    for (let k = 1; k <= alcanceDe(tipo, { paso: 2 }); k++) {
      const o = this.bandaEn(x - DX[dir] * k, y - DY[dir] * k);
      if (o?.boca && o.tipo === tipo && o.dir === dir && k <= alcanceDe(tipo, o.nivel) && !this.noCruza(tipo, o.x, o.y, dir, k)) return o.boca === 'entra' && !o.par ? 'sale' : 'entra';
    }
    return 'entra';
  }

  /** Ordena las bandas de la salida hacia la entrada, para que las filas avancen juntas. */
  private ordenar() {
    this.orden = [];
    const vistas = new Set<Banda>();
    for (const inicio of this.bandas) {
      // Una banda entra a la lista cuando ya entraron todas las que alimenta. No se usa recursión: las líneas son largas.
      const pila = [{ b: inicio, i: 0 }];
      if (vistas.has(inicio)) continue;
      vistas.add(inicio);
      while (pila.length) {
        const n = pila[pila.length - 1]!, s = n.b.salidas[n.i++]?.banda;
        if (!s) { this.orden.push(n.b); pila.pop(); } else if (!vistas.has(s)) { vistas.add(s); pila.push({ b: s, i: 0 }); }
      }
    }
    this.ordenViejo = false;
  }

  /** Modo de pruebas: la plata no se acaba. */
  sinFondo = false;
  /** Mientras se pone al día una finca que estaba sola: la roya no avanza sin que nadie la vea. */
  sola = false;
  /** Trabaja de una vez lo que habría hecho sin nadie mirando. Devuelve lo que ganó. */
  ponerAlDia(pasos: number): number {
    const antes = this.monedas;
    this.sola = true;
    for (let i = 0; i < pasos; i++) this.paso();
    this.sola = false;
    return this.monedas - antes;
  }
  /** Monedas por minuto que entran por ventas. Mira veinte minutos: un viaje grande puede tardar en llenarse. */
  gana() { return Math.round(this.vendePorMinuto(20)); }

  paso() {
    this.tick++;
    if (this.tick % 20 === 0) this.revisarLogros();
    if (this.sinFondo && this.monedas < SIN_FONDO) this.monedas = SIN_FONDO;
    if (this.tick % 10 === 0 && this.planos.activo) this.planos.avanzar();
    if (this.ordenViejo) this.ordenar();
    if (this.tick % TPS === 0) for (const r of this.ritmo.values()) { r.shift(); r.push(0); }
    for (const b of this.orden) this.moverBanda(b);
    for (const l of this.lotes) {
      if (l.kilos >= LOTE.maximo) continue;
      const da = l.efecto <= 0 && abonar(l, SIEMBRA[l.tipo]);
      if (da) { l.mejora = da; l.efecto = LOTE.ticksPorAbono; }
      if (VARIEDADES[SIEMBRA[l.tipo]].roya) l.roya = Math.min(ROYA.ticks, Math.max(0, l.roya + (l.efecto > 0 ? -ROYA.cura : this.sola ? 0 : this.efecto('sombra'))));
      l.avance += vigor(l) * this.rinde();
      if (l.efecto > 0) l.efecto--;
      if (l.avance >= l.ticksPorKilo) { l.avance -= l.ticksPorKilo; l.kilos++; }
    }
    for (const c of this.campos) moverCampo(this, c);
    for (const r of this.recibos) moverRecibo(this, r);
    for (const m of this.maquinas) { this.moverMaquina(m); m.uso.anotar(this.tick, +(m.estado === 'trabajando'), +(m.estado === 'falta-insumo'), +(m.estado === 'salida-llena')); }
    if (this.tick % TPS === 0) for (const b of this.bodegas) { b.historial.shift(); b.historial.push(0); }
    for (const b of this.brazos) this.moverBrazo(b);
    for (const m of this.muelles) this.moverMuelle(m);
    for (const t of this.tiendas) this.moverTienda(t);
  }

  private moverBanda(b: Banda) {
    const { objetos } = b, primero = objetos[0], v = velocidadDe(b);
    if (!primero) return;
    if (primero.tick !== this.tick && primero.pos + v >= b.largo) this.pasar(b, primero);
    let limite = b.largo - Math.min(1, v); // A menos de un paso de la punta, para que alcance a pasar.
    for (const o of objetos) {
      if (o.tick !== this.tick && o.pos < limite) {
        const pos = Math.min(o.pos + v, limite);
        o.avance = pos - o.pos; o.pos = pos; o.tick = this.tick;
      }
      limite = o.pos - SEPARACION;
    }
  }

  /** En un filtro, lo escogido va por su salida y lo demás, por las otras. */
  private vaPor(b: Banda, s: Salida, o: Objeto) { return b.tipo !== 'filtro' || !b.filtro || pasaFiltro(b.filtro, o.tipo) === (s.dir === girar(b.dir, b.aparta ?? 0)); }

  private pasar(b: Banda, o: Objeto) {
    const n = b.salidas.length;
    // Primero la escogida; las demás solo reciben cuando esa ya no puede.
    if (b.primero != null && (b.tipo !== 'filtro' || b.filtro)) { const s = b.salidas.find((x) => x.dir === girar(b.dir, b.primero!)); if (s && this.vaPor(b, s, o) && this.entregar(b, o, s)) return; }
    for (let k = 0; k < n; k++) {
      const i = (b.turno + k) % n, s = b.salidas[i]!;
      if (this.vaPor(b, s, o) && this.entregar(b, o, s)) {
        // Lo que separa un filtro no gasta turno: si no, lo demás se iría siempre por el mismo lado.
        if (b.tipo !== 'filtro' || !b.filtro || !pasaFiltro(b.filtro, o.tipo)) b.turno = (i + 1) % n;
        return;
      }
    }
  }

  /** Pasa el primer objeto a otra banda, si cabe y le toca el turno. */
  private entregar(b: Banda, o: Objeto, { banda: s, dir }: Salida): boolean {
    const ultimo = s.objetos[s.objetos.length - 1];
    const pos = Math.min(o.pos + velocidadDe(b) - b.largo, ultimo ? ultimo.pos - SEPARACION : LARGO);
    if (pos < 0) return false;
    // En una unión se turnan: quien acaba de pasar cede si otra banda espera.
    if (s.ultimaEntrada === b) {
      for (const otra of s.entradas) {
        const espera = otra !== b ? otra.objetos[0] : undefined;
        if (!espera || espera.pos + velocidadDe(otra) < otra.largo) continue;
        if (otra.salidas.some((x) => x.banda === s && this.vaPor(otra, x, espera))) return false;
      }
    }
    b.objetos.shift();
    o.avance = pos + b.largo - o.pos;
    o.pos = pos; o.desde = dir; o.tick = this.tick;
    s.objetos.push(o);
    s.ultimaEntrada = b;
    return true;
  }

  private moverTienda(t: Tienda) {
    if (t.viaje > 0 && --t.viaje === 0 && t.trae) { t.salida[t.trae] = (t.salida[t.trae] ?? 0) + TIENDA.trae; t.trae = null; }
    if (t.viaje || !t.pide || (t.salida[t.pide] ?? 0) + TIENDA.trae > TIENDA.cupo) return;
    const cuesta = pagoPedido(t.pide);
    if (cuesta > this.monedas) return;
    this.monedas -= cuesta; t.trae = t.pide; t.viaje = ticksPedido(t);
  }

  /** La venta más grande de esta finca, desde la última vez que se avisó. */
  mejorVenta = 0;
  alRecord: (monto: number, quien: IdComprador) => void = () => {};
  /** Un café para el del domicilio: lo que se vende en veinte segundos, y nunca menos de cinco. No cuenta como venta. */
  cobrarDomicilio() { const da = Math.max(5, Math.round(this.gana() / 3)); this.monedas += da; return da; }

  private moverMuelle(m: Muelle) {
    // Un viaje a medio llenar solo cuenta por lo que lleva.
    const va = m.viaje > 0 ? m.carga : 0;
    m.uso.anotar(this.tick, va, 1 - va, 0);
    if (m.viaje > 0) { m.viaje--; return; }
    if (!m.total) return;
    // Sale con lo que haya, primero lo que mejor paga.
    const { carga } = transporteDe(m);
    let cupo: number = carga, viaje = 0;
    if (COMPRADORES[m.comprador].completo && m.total < MUELLE.carga) return;
    for (const t of Object.keys(m.contenido).filter((k) => esCostal(k as TipoObjeto)).sort((a, b) => this.precioEn(m, b as TipoCostal) - this.precioEn(m, a as TipoCostal)) as TipoCostal[]) {
      const n = Math.min(cupo, m.contenido[t]!);
      cupo -= n; m.contenido[t]! -= n; m.total -= n;
      const monto = Math.round(this.precioEn(m, t) * (n + this.sacarEmpacados(t, n)));
      this.monedas += monto; viaje += monto;
      if (n) this.ventas.push({ tick: this.tick, monto });
      if (n) this.vendido[t] = (this.vendido[t] ?? 0) + n;
    }
    m.carga = 1 - cupo / carga;
    m.viaje = MUELLE.ticksViaje;
    // Tiene que ser bastante más que la anterior: si no, avisaría a cada rato.
    if (viaje > this.mejorVenta * 1.25) { this.mejorVenta = viaje; this.alRecord(viaje, m.comprador); }
  }

  /** Lo que suma el empaque de `n` costales que se venden. Los de antes de llevar la cuenta no suman. */
  private sacarEmpacados(t: TipoCostal, n: number): number {
    const c = this.empacados[t];
    if (!c || !c.n || !n) return 0;
    const van = Math.min(n, c.n), suma = c.suma * van / c.n;
    c.n -= van; c.suma = c.n ? c.suma - suma : 0;
    return suma;
  }
  /** Lo que suma el mejor empaque de la finca. */
  mejorEmpaque() { let s = 0; for (const e of this.maquinas) if (esEmpaque(e.tipo)) s = Math.max(s, empacadoDe(e)); return s; }

  /** De dónde toma y dónde suelta un brazo. */
  puntas(b: Brazo): { origen: Entidad | null; destino: Entidad | Campo | null } {
    const r = BRAZO[b.tipo].alcance, s = entregaDe(b), x = b.x + DX[s] * r, y = b.y + DY[s] * r;
    return { origen: this.en(b.x - DX[b.dir] * r, b.y - DY[b.dir] * r), destino: this.en(x, y) ?? this.campoEn(x, y) };
  }

  private moverBrazo(b: Brazo) {
    if (b.fase === 'ida' || b.fase === 'vuelta') {
      if (--b.cuenta > 0) return;
      b.fase = b.fase === 'ida' ? 'soltar' : 'tomar';
    }
    if (b.fase === 'soltar') {
      if (b.mano && this.recibir(this.puntas(b).destino, b.mano)) {
        b.mano = null;
        b.fase = 'vuelta';
        b.cuenta = giroDe(b);
      } else if (b.mano && esAbono(b.mano)) {
        // Si el cultivo cambió a uno que no recibe ese abono, el kilo se bota: si no, el brazo quedaría trancado.
        const d = this.puntas(b).destino, v = d && (d.tipo === 'campo' ? d.variedad : esLote(d) ? SIEMBRA[d.tipo] : null);
        if (v && !VARIEDADES[v].abonos.includes(b.mano)) { b.mano = null; b.fase = 'vuelta'; b.cuenta = giroDe(b); }
      }
      return;
    }
    const { origen, destino } = this.puntas(b);
    if (!destino || !origen || destino === origen) return;
    b.mano = this.sacar(origen, destino, b);
    if (b.mano) { b.fase = 'ida'; b.cuenta = giroDe(b); }
  }

  /** Saca del origen lo primero que el destino pueda usar. */
  private sacar(e: Entidad, destino: Entidad | Campo, { filtro, exceso }: Brazo): TipoObjeto | null {
    const sirve = (t: TipoObjeto) => (!filtro || pasaFiltro(filtro, t)) && (!exceso || this.rebosa(e, t)) && this.acepta(destino, t);
    if (esBanda(e)) {
      // De un túnel o un cable solo lo que está en esta casilla, no lo que va más allá.
      const i = e.objetos.findIndex((o) => o.pos <= LARGO && sirve(o.tipo));
      if (i < 0) return null;
      const { tipo } = e.objetos.splice(i, 1)[0]!;
      if (destino.tipo === 'bodega') destino.filtro = tipo; else if (empaca(destino)) this.apartar(destino, tipo);
      return tipo;
    }
    const inventario = e.tipo === 'bodega' ? e.contenido : 'salida' in e ? e.salida : null;
    if (!inventario) return null;
    // De lo que sirva, lo más abundante: así una salida no tapa a la otra.
    let mejor: TipoObjeto | null = null;
    for (const t of Object.keys(inventario) as TipoObjeto[]) {
      if (inventario[t]! > (mejor ? inventario[mejor]! : 0) && sirve(t)) mejor = t;
    }
    if (!mejor) return null;
    inventario[mejor]!--;
    if (e.tipo === 'bodega') e.total -= pesoDe(mejor);
    // La bodega se aparta desde que el brazo toma: así dos brazos no le traen cosas distintas.
    if (destino.tipo === 'bodega') destino.filtro = mejor; else if (empaca(destino)) this.apartar(destino, mejor);
    return mejor;
  }

  /** Si el edificio puede recibir una unidad de ese objeto ahora mismo. */
  private acepta(e: Entidad | Campo, tipo: TipoObjeto, enMano = false): boolean {
    if (e.tipo === 'campo') return !!e.variedad && esAbono(tipo) && VARIEDADES[e.variedad].abonos.includes(tipo) && e[tipo] < abonoMaximo(e);
    if (esBanda(e)) return true; // También en divisores, filtros, bocas y torres: cae en la mitad y sigue su camino.
    if (e.tipo === 'bodega') return (this.guarda(e) ?? tipo) === tipo && (!e.filtro || pasaFiltro(e.filtro, tipo)) && e.total + pesoDe(tipo) <= valorDe(e, 'cupo');
    if (e.tipo === 'muelle') return esCostal(tipo) && precioCon(e.comprador, tipo) > 0 && e.total < 2 * transporteDe(e).carga;
    if (esLote(e)) return esAbono(tipo) && VARIEDADES[SIEMBRA[e.tipo]].abonos.includes(tipo) && e[tipo] < LOTE.abonoMaximo;
    if (!esMaquina(e) || (!enMano && esEmpaque(e.tipo) && !this.empacaria(e, tipo))) return false;
    if (esFruta(tipo) && e.tipo === 'cofermentador' && !this.cabeFruta(e, tipo)) return false;
    const pide = entradasDe(e.tipo)[tipo];
    if (!RECETAS[e.tipo].some((r) => r.entra[tipo] && this.sabe(r))) return false;
    return pide !== undefined && (e.entrada[tipo] ?? 0) < pide * TANDAS.entrada;
  }

  private recibir(e: Entidad | Campo | null, tipo: TipoObjeto): boolean {
    // Si cambió el comprador con un costal en la mano, igual se recibe: si no, el brazo quedaría trancado.
    const enMano = e?.tipo === 'muelle' && esCostal(tipo) && e.total < 2 * transporteDe(e).carga;
    // Lo mismo con la ensacadora: lo que ya venía entra y espera su turno.
    if (!e || !(enMano || this.acepta(e, tipo, true))) return false;
    if (e.tipo === 'campo') { if (esAbono(tipo)) e[tipo]++; return true; }
    if (esBanda(e)) return this.ponerEnBanda(e, tipo);
    if (esLote(e)) { if (esAbono(tipo)) e[tipo]++; }
    else if (e.tipo === 'muelle') { e.contenido[tipo] = (e.contenido[tipo] ?? 0) + 1; e.total++; }
    else if (e.tipo === 'bodega') {
      e.filtro = tipo;
      e.contenido[tipo] = (e.contenido[tipo] ?? 0) + 1;
      e.total += pesoDe(tipo);
      e.recibidos += pesoDe(tipo);
      e.historial[59]! += pesoDe(tipo);
    } else if (esMaquina(e)) {
      if (esEmpaque(e.tipo) && this.empacaria(e, tipo)) this.apartar(e, tipo);
      if (esFruta(tipo) && e.tipo === 'cofermentador') { const f = this.frutaEn(e); if (f && f !== tipo) delete e.entrada[f]; e.llego = this.tick; }
      e.entrada[tipo] = (e.entrada[tipo] ?? 0) + 1;
    }
    return true;
  }

  contar(tipo: TipoObjeto, cantidad: number) {
    this.producido[tipo] = (this.producido[tipo] ?? 0) + cantidad;
    let r = this.ritmo.get(tipo);
    if (!r) this.ritmo.set(tipo, (r = new Array<number>(60).fill(0)));
    r[59]! += cantidad;
  }

  /** Kilos producidos en el último minuto, sumando variedades. */
  porMinuto(t: TipoBase) { return [...new Set([t, ...FINAS.map((v) => deVariedad(t, v))])].reduce((n, x) => n + this.ritmoDe(x), 0); }
  private ritmoDe(tipo: TipoObjeto) { return this.ritmo.get(tipo)?.reduce((a, b) => a + b, 0) ?? 0; }

  /** Cuántas veces más rápido trabaja una máquina que recién puesta: su nivel, el mecánico y el pozo. El dibujo se mueve igual de rápido. */
  rapidez(m: Maquina) { return valorDe(m, 'ritmo') * this.efecto('mecanico') * (this.conPozo(m) ? POZO.rinde : 1); }
  /** Si esa pieza, puesta ahí, saca agua de un pozo cercano. */
  conPozo(e: { tipo: TipoEdificio; x: number; y: number }): boolean {
    if (!POZO.usan.includes(e.tipo)) return false;
    const { lado } = EDIFICIOS[e.tipo];
    return this.mapa.pozos.some((p) => Math.max(p.x - (e.x + lado - 1), e.x - (p.x + p.w - 1), p.y - (e.y + lado - 1), e.y - (p.y + p.h - 1)) <= POZO.alcance);
  }

  private moverMaquina(m: Maquina) {
    if (m.avance < 0) {
      // La primera que se pueda hacer; si ninguna, se explica la que está más cerca de poderse.
      const de = esEmpaque(m.tipo) ? this.empacaDe(m) : null;
      let sigue = this.siguiente(m, de);
      // Terminó con ese producto: si quedó otro completo adentro, sigue con ese.
      if (typeof sigue === 'string' && de && !m.filtro && this.suelta(m)) sigue = this.siguiente(m, null);
      if (typeof sigue === 'string') { m.estado = sigue; return; }
      m.receta = sigue;
      if (esEmpaque(m.tipo)) m.empaca = Object.keys(m.receta.entra)[0] as TipoObjeto;
    }
    const receta = m.receta;
    if (m.avance < 0) {
      for (const t of Object.keys(receta.entra) as TipoObjeto[]) m.entrada[t]! -= receta.entra[t]!;
      m.avance = 0;
    }
    m.estado = 'trabajando';
    m.avance += this.rapidez(m);
    if (m.avance < receta.ticks) return;
    m.avance = -1;
    for (const t of Object.keys(receta.sale) as TipoObjeto[]) {
      m.salida[t] = (m.salida[t] ?? 0) + receta.sale[t]!;
      if (this.seBota(t)) m.salida[t] = Math.min(m.salida[t]!, topesDe(m.tipo)[t]!);
      this.contar(t, receta.sale[t]!);
      if (esEmpaque(m.tipo)) { const c = (this.empacados[t] ??= { n: 0, suma: 0 }); c.n += receta.sale[t]!; c.suma += receta.sale[t]! * empacadoDe(m); }
    }
  }

  /** La primera receta que puede hacer, o por qué no puede ninguna. Las máquinas quietas pasan por aquí en cada paso: no crea listas. */
  private siguiente(m: Maquina, de: Filtro | null): Receta | Estado {
    let traba: Estado = 'falta-insumo';
    for (const r of RECETAS[m.tipo]) {
      if (de) { let toca = false; for (const t in r.entra) if (pasaFiltro(de, t as TipoObjeto)) { toca = true; break; } if (!toca) continue; }
      const estado = this.puedeEmpezar(m, r);
      if (estado === 'trabajando') return r;
      if (traba === 'falta-insumo') traba = estado;
    }
    return traba;
  }

  /** Mientras no hay ni bodega ni compostera, la pulpa y el cisco no tienen a dónde ir: se botan. Después, como todo, llenos paran la máquina. */
  seBota(t: TipoObjeto) { return sobra(t) && !this.gratis && !this.mejoras.has('abono') && !this.mejoras.has('bodega'); }

  /** El producto que tiene parada a una máquina: el que ya no cabe a la salida. */
  llenaDe(m: Maquina): TipoObjeto | null {
    if (m.estado !== 'salida-llena') return null;
    const topes = topesDe(m.tipo);
    for (const r of RECETAS[m.tipo]) if (this.puedeEmpezar(m, r) === 'salida-llena') {
      let hay = true, t: TipoObjeto; for (t in r.entra) if ((m.entrada[t] ?? 0) < r.entra[t]!) hay = false;
      if (hay) for (t in r.sale) if (!this.seBota(t) && (m.salida[t] ?? 0) + r.sale[t]! > topes[t]!) return t;
    }
    let t: TipoObjeto; for (t in m.salida) if (!this.seBota(t) && topes[t] && m.salida[t]! >= topes[t]! - 1) return t;
    return null;
  }

  private puedeEmpezar(m: Maquina, receta: Receta): Estado {
    const topes = topesDe(m.tipo);
    let t: TipoObjeto;
    for (t in receta.sale) if (!this.seBota(t) && (m.salida[t] ?? 0) + receta.sale[t]! > topes[t]!) return 'salida-llena';
    for (t in receta.entra) if ((m.entrada[t] ?? 0) < receta.entra[t]!) return 'falta-insumo';
    return 'trabajando';
  }

  /** Suelta un objeto en la mitad de la casilla, si hay espacio a ambos lados. */
  private ponerEnBanda(b: Banda, tipo: TipoObjeto): boolean {
    const medio = LARGO / 2;
    if (b.objetos.some((o) => Math.abs(o.pos - medio) < SEPARACION)) return false;
    // Van en orden, el de adelante primero: en un túnel o un cable largo puede haber otros más allá de la mitad de la casilla.
    const i = b.objetos.findIndex((o) => o.pos < medio);
    b.objetos.splice(i < 0 ? b.objetos.length : i, 0, { tipo, pos: medio, desde: b.curva, tick: 0, avance: 0 });
    return true;
  }

  contarObjetos() {
    let n = 0;
    for (const b of this.bandas) n += b.objetos.length;
    return n;
  }
}
