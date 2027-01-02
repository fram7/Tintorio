import { responde } from './adornos';
import { recibe, recibir } from './visitas';
import { iconoDespacho } from '../render/caras';
import { LOCAL } from '../render/marcas/arte.js';
import { EMBLEMA } from '../render/marcas/logos';
import type { IdPuesto } from '../data/casa';
import { apartarMusica, callarAbuelo, despertar, hablando, hablar, recienDespierto, otraCancion, suena, ponerVolumen, sonar, volumenDe } from '../sonido';
import type { Giro } from '../sim/mundo';
import { nivelCara } from '../render/caras';
import { anillo, anilloDe, deEdificio, depositos, deProducto, hilera, hueco, pasaDe, type Deposito } from './depositos';
import { FAMILIAS, familiaDe, GRUPOS, grupoDe, ORDEN, pasosDe, type Familia, type Grupo } from '../data/menu';
import { CON_DEDOS, conTeclado } from '../data/controles';
import { baseDe, esFruta, CADENAS, surte, esTramo, todoEn, esGancho, esLargo, esTipoBrazo, type Abono, CABLE, alcanceDe, entradasDe, pesoDe, POZO, BRAZO, COMPRADORES, mueve, type TipoBanda, type TipoBrazo, type IdComprador, type Insumo, INSUMOS, ETAPAS, verNivel, empacadoDe, MUELLE, transporteDe, cadenaDe, esEmpaque, envaseDe, pagoPedido, ticksPedido, TIENDA, type TipoLote, COSTO, FINAS, ROYA, MATA, RECOLECTOR, PISTAS, pistasDe, valorDe, type Pista, SIEMBRA, VARIEDADES, VARIEDAD_DE, deTodo, nombreFiltro, suma, type Filtro, type TipoBase, type Variedad, EDIFICIOS, LOTE, NOMBRE_OBJETO, PRECIO, RECETAS, TANDAS, esCostal, franja, topesDe, type TipoCostal, deVariedad, type TipoEdificio, type TipoObjeto } from '../data/catalogo';
import type { Dirigible, Gesto } from '../controles';
import { CasaAbierta, ORGULLO } from './casa';
import { NIVELES, siguienteNivel, type IdNivel, type MetaNivel, type Nivel } from '../data/niveles';
import { Avisos, puntas, type Aviso } from '../sim/avisos';
import { loDeAntes, crearRespaldo, leerRespaldo, traerRespaldo } from '../save/respaldo';
import { costalesVendidos } from '../data/casa';
import { conLapiz } from './lapiz';
import { version } from '../../package.json';
import type { Datos } from '../datos';
import { conNombre, HISTORIA, LARGO_PERSONA, limpiarPersona, vozDe, type Cara, type Carta } from '../data/historia';
import { escena, retrato } from './abuelo';
import { hayVoz, vozDeFrase } from '../voz';
import { CLASES, claseDe, IDS_CLASE, type IdClase } from '../data/clases';
import { tocaInvitar, vieneDeEscuela, abierta, libreAbierto, anotarHistoria, atraso, enVenta, historia, leerReloj, PARTIDAS, pasados, PRUEBAS, PUBLICO, type IdPartida } from '../save/fincas';
import { resumen } from '../save/partida';
import { sinGuardado } from '../save/almacen';
import { ALTO, ANCHO, dibujarColombia, LETREROS } from './colombia';
import { ARBOL, MEJORAS, requisitos, type IdMejora, type Mejora } from '../data/mejoras';
import type { Atlas } from '../render/atlas';
import type { Camara } from '../render/camara';
import { DISENOS, figura } from '../render/maquinas';
import {  girar,DX, DY, type Dir } from '../sim/direcciones';
import { colorMinimapa } from '../render/terreno';
import type { Eficiencia } from '../sim/uso';
import { Tips, type Tip } from '../sim/tips';
import { loDelAbono, loQueSigue, type Sugerencia } from '../sim/linea';
import { enviarReporte, type TipoReporte } from './reporte';
import { codigoDe, TAMANOS_LIBRES, type MapaLibre } from '../data/libre';
import { enlaceDe, nombreRegion, pantallaLibre, senasDe } from './libre';
import { camposDe, CUENTO_ADORNO, NOMBRE_ADORNO, REGIONES, Suelo, type Region } from '../sim/mapa';
import { abonoMaximo, areaDe, camposAlOtroLado, camposCerca, cosechaDe, daria, cupoRecibo, filtroRecibo, lotesCerca, costoFumigar, maduras, rindeCampo, variedadesCerca, type Campo } from '../sim/campos';
import { TPS, empaca, esBanda, esBrazo, esLote, esMaquina, vaEnPar, vigor, type Entidad, type Estado, type Mundo, type Recibo } from '../sim/mundo';

export type Herramienta = TipoEdificio | 'demoler' | null;
/** Pestañas del menú: las piezas por grupos y las herramientas para copiar, mover y comprar borradores. */
type Pestana = Grupo | 'planos';
const PESTANAS: readonly Pestana[] = [...ORDEN, 'planos'];
/** Lo que se abre en la ventana grande, cada cosa por su lado. */
type Panel = 'arbol' | 'viajes' | 'ajustes' | 'controles';
const TITULOS: Record<Panel, string> = { arbol: 'Mejoras', viajes: 'Mapa de Colombia', ajustes: 'Ajustes', controles: 'Controles' };
type Util = Gesto | 'todo' | 'dibujar' | 'solo' | 'borrar';
const UTILES: readonly { id: Util; nombre: string; dice: string; dibujo: string }[] = [
  { id: 'todo', nombre: 'Comprar todo', dice: 'Compra de una vez los borradores que alcancen (Enter)', dibujo: 'M3 5h3l2.4 10.5h9.8L20.5 8H7M9.5 20h.01M17 20h.01' },
  { id: 'comprar', nombre: 'Comprar uno', dice: 'Toca un borrador azul para comprar solo ese, o arrastra sobre varios (B)', dibujo: 'M20 4L10.5 13.5M8.5 13a3.4 3.4 0 00-3.4 3.4c0 1.8-1 2.6-2.1 3.1 3.6 1.2 8.9.6 8.9-3.1A3.4 3.4 0 008.5 13z' },
  { id: 'copiar', nombre: 'Copiar', dice: 'Copia un pedazo de fábrica (C)', dibujo: 'M9 9h11v11H9zM5 15H4V4h11v1' },
  { id: 'mover', nombre: 'Reubicar', dice: 'Pasa un pedazo de fábrica a otro sitio, con sus mejoras y sin costo', dibujo: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3' },
  { id: 'cortar', nombre: 'Cortar', dice: 'Quita un pedazo de fábrica, te devuelve la plata y lo deja en la mano (Cmd X)', dibujo: 'M20 5L8.6 15.4M20 19L8.6 8.6M9 6a3 3 0 11-6 0 3 3 0 016 0zM9 18a3 3 0 11-6 0 3 3 0 016 0z' },
  { id: 'dibujar', nombre: 'Dibujar', dice: 'Todo lo que pongas queda en borrador, sin gastar (P)', dibujo: 'M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4' },
  { id: 'solo', nombre: 'Automático', dice: 'Los borradores se compran solos apenas alcance la plata', dibujo: 'M13 2L4.5 13.5H11L10 22l8.5-11.5H12z' },
  { id: 'subir', nombre: 'Subir nivel', dice: 'Sube un nivel las piezas y borradores que marques; a las puestas las cobra normal', dibujo: 'M12 19V5M5 12l7-7 7 7' },
  { id: 'bajar', nombre: 'Bajar nivel', dice: 'Baja un nivel las piezas y borradores que marques; a las puestas les devuelve la plata', dibujo: 'M12 5v14M5 12l7 7 7-7' },
  { id: 'borrar', nombre: 'Borrar todo', dice: 'Borra todos los borradores', dibujo: 'M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13' },
];
interface Acciones {
  tocarPieza(h: Exclude<Herramienta, null>): void;
  escoger(h: Herramienta): void;
  cerrarInfo(): void;
  deshacer(): void;
  rehacer(): void;
  /** Cambia el producto del filtro que está abierto. */
  filtrar(t: Filtro | null): void;
  /** Escoge qué variedades corta el Recibo; null corta todas. */
  recibir(r: Recibo, vs: Variedad[] | null): void;
  girar(): void;
  invertir(): void;
  /** Bota lo que lleva la pieza de la ficha, o toda su línea. */
  vaciar(linea: boolean): void;
  /** Toma otra pieza igual a la que está abierta. */
  copiar(): void;
  /** Toma la pieza abierta para ponerla en otro sitio. */
  mover(): void;
  /** Toma o suelta una herramienta de Planos. */
  usar(g: Gesto): void;
  /** Entra o sale del modo de dibujar sin gastar. */
  plano(): void;
  comprarPlanos(): void;
  alternarSolo(): void;
  borrarPlano(): void;
  /** Cura la roya del lote que está abierto. */
  fumigar(): void;
  /** Siembra el campo o lote abierto; con la misma variedad lo reinicia. */
  sembrar(v: Variedad): void;
  arrancar(): void;
  bautizar(nombre: string): void;
  venderA(c: IdComprador): void;
  priorizar(por: Giro | null): void;
  /** Escoge por dónde sale lo que separa el filtro abierto. */
  apartarPor(por: Giro): void;
  soloExceso(si: boolean): void;
  /** Hacia dónde entrega un brazo. */
  doblar(por: Giro): void;
  /** Lo que trae la tienda abierta; null la cierra. */
  pedir(que: Insumo | null): void;
  /** Sube un nivel de la pieza que está abierta. */
  mejorar(p: Pista, todas: boolean): void;
  comprar(id: IdMejora): boolean;
  reiniciar(): void;
  /** Guarda y abre otra finca. */
  viajar(id: IdPartida): void;
  /** Arma un mapa libre y se va para allá. Devuelve por qué no se pudo. */
  crearLibre(l: MapaLibre): string | null;
  borrarLibre(id: IdPartida): void;
  /** Guarda una copia aparte y devuelve su nombre; null si no se pudo. */
  copiarLibre(id: IdPartida): string | null;
  /** Guarda y vuelve a la historia. */
  cerrarLibre(): boolean;
  /** Entra o sale del modo de pruebas. */
  probar(si: boolean): void;
  /** Cambia esta finca de pruebas por una ya armada. */
  armar(): void;
  /** Borra todas las fincas del modo en que se está. */
  borrarTodo(): void;
  /** Compra otra finca con la plata de esta. Devuelve false si no alcanza o no está en venta. */
  comprarFinca(n: Nivel): boolean;
  /** Qué tal le pareció la finca a quien juega. */
  opinar(que: string): void;
  datos: Datos;
  /** Se cumplieron las metas de la finca. Devuelve true la primera vez. */
  completar(): boolean;
  velocidad(v: number): void;
  /** Va a la escuelita y vuelve a esta finca. */
  escuela(): void;
  /** Abre la clase de un café especial, en un terreno aparte. */
  clase(id: IdClase): void;
  irA(x: number, y: number): void;
  /** Hace destellar un lugar del mapa. */
  senalar(a: Pick<Aviso, 'x' | 'y' | 'lado' | 'alto'>): void;
  /** Guarda ya mismo la finca que se está jugando. */
  guardar(): boolean;
  /** Vuelve a abrir el juego sin guardar encima de lo que se acaba de traer. */
  reabrir(): void;
}

const hecho = (m: Mundo, t: TipoBase, n = 1) => m.totalDe(m.producido, t) >= n;
const vende = (m: Mundo, t: TipoBase) => m.totalDe(m.vendido, t) > 0;
const vendeDe = (m: Mundo, v: Variedad) => (Object.keys(m.vendido) as TipoObjeto[]).some((t) => VARIEDAD_DE[t] === v);
interface Meta { texto: string; lista: (m: Mundo) => boolean; /** Con campos ya arados o con lotes sueltos. */ campos?: boolean; meta?: MetaNivel; /** Piezas que pide, en orden: se resaltan en el menú. */ piezas?: readonly TipoEdificio[] }
const CORTO_COMPRADOR: Record<IdComprador, string> = { federacion: 'Federación', intermediario: 'Starbucks', tostadora: 'Pergamino', exportador: 'Exportador' };
/** Primeros pasos que se enseñan en la primera finca de la historia. */
const PASOS_HISTORIA = 3;
const METAS: Meta[] = [
  { texto: 'Siembra lotes de café: los 3 primeros son gratis', lista: (m) => m.lotes.size > 0, campos: false },
  { texto: 'Toca la tierra arada junto a la casa y siémbrala de Castillo: es gratis', lista: (m) => m.campos.some((c) => c.variedad), campos: true },
  { texto: 'Pon un Recibo cerca: ahí se pesa la cereza', lista: (m) => m.recibos.size > 0, piezas: ['recibo'] },
  { texto: 'Construye una casa de trabajadores: 2 recolectores salen a coger lo maduro', lista: (m) => m.casas.size > 0, piezas: ['casa'] },
  { texto: 'Pon una ensacadora y llévale cereza con brazos y banda', lista: (m) => hecho(m, 'costalCereza'), piezas: ['ensacadora', 'brazo'] },
  { texto: 'Pon el Despacho y pásale el costal con un brazo: el Willys lo lleva y te pagan', lista: (m) => Object.keys(m.vendido).length > 0, piezas: ['muelle', 'brazo'] },
  { texto: 'Toca una casa de trabajadores, el Recibo u otra pieza y mejórala', lista: (m) => [...m.entidades.values()].some((e) => e.invertido > 0) },
  { texto: 'Desbloquea una pieza: toca una gris para ver cómo', lista: (m) => m.mejoras.size > 0 },
  { texto: 'Vende un costal de pergamino húmedo: paga 3 veces más', lista: (m) => vende(m, 'costalHumedo') },
  { texto: 'Vende un costal de pergamino seco', lista: (m) => vende(m, 'costalSeco') },
  { texto: 'Vende un costal de café verde, el que mejor paga', lista: (m) => vende(m, 'costalVerde') },
  { texto: 'Desbloquea honey y véndelo: la despulpadora de honey lleva la baba directo a la marquesina', lista: (m) => vende(m, 'costalHoney') },
  { texto: 'Desbloquea natural y véndelo: seca la cereza entera', lista: (m) => vende(m, 'costalNatural') },
  { texto: 'Seca en camas africanas la cereza del biorreactor y véndela', lista: (m) => vende(m, 'costalBio') },
  { texto: 'Vende cofermentado: cereza con fruta de la Tienda y a la secadora', lista: (m) => vende(m, 'costalCofer') },
  { texto: 'Lleva pulpa y cisco a una compostera: sale abono premium', lista: (m) => hecho(m, 'abonoPremium') },
  { texto: 'Abona el café con abono premium: pon un brazo mirando al cultivo', lista: (m) => [...m.lotes, ...m.campos].some((l) => l.efecto > 0 && l.mejora > LOTE.mejoraAbono) },
  { texto: 'Compra Caturra y vende un costal: abónalo, que le da roya', lista: (m) => vendeDe(m, 'caturra') },
  { texto: 'Vende un costal de Geisha, el café más caro', lista: (m) => vendeDe(m, 'geisha') },
];

const ESTADOS: Record<Estado, string> = {
  trabajando: 'Trabajando',
  'falta-insumo': 'Espera café', 'salida-llena': 'Está llena: saca lo que produjo', 'sin-lotes': 'No hay café sembrado cerca', 'sin-gente': 'No tiene gente: construye una casa',
};
/** Lo que no es café: va de último entre lo que sale. */
const SOBRAS = new Set<TipoObjeto>(['pulpa', 'cisco', 'pasilla']);
/** Qué frena a una pieza. */
const razon = (u: Eficiencia | null, falta: string, llena: string, maximo: string) => !u ? '' : `<p class="razon">${u.trabaja >= 0.895 ? maximo : u.falta >= u.llena ? `${falta} el ${Math.round(u.falta * 100)} % del tiempo.` : `${llena} el ${Math.round(u.llena * 100)} % del tiempo.`}</p>`;
/** Lo que pide de más una variedad. */
const PIDE: Partial<Record<Variedad, string>> = { sl28: 'solo recibe abono premium', geisha: 'pide abono premium y fertilizante' };
/** Lo que hay de cada abono que recibe el cultivo. */
const abonosDe = (c: Record<Abono, number>, v: Variedad, tope: number, premium: boolean) => [...VARIEDADES[v].abonos].reverse().filter((a) => a !== 'abonoPremium' || premium || !VARIEDADES[v].abonos.includes('abono')).map((a) => deProducto(a, c[a], tope));
const cura = (v: Variedad) => v === 'geisha' ? 'con abono premium y fertilizante se cura y no le vuelve. Fumigar solo la quita por un rato' : v === 'sl28' ? 'con abono premium se cura y no le vuelve. Fumigar solo la quita por un rato' : 'con abono se cura y no le vuelve. Fumigar solo la quita por un rato';
/** Nombres que caben en el árbol. */
const CORTO: Partial<Record<IdMejora, string>> = { reparto: 'Divisor', gancho: 'Gancho', tienda: 'Tienda', cofer: 'Cofermentado', caturra: 'Caturra', sl28: 'SL28', geisha: 'Geisha', garrucha: 'Garrucha', seleccion: 'Selección', tostado: 'Tostado', marca: 'Marca', trilla: 'Exportar', honey: 'Honey', natural: 'Natural', camas: 'Camas', bio: 'Reactor' };
const CUANTOS: Record<number, string> = { 2: 'Dos', 6: 'Seis', 12: 'Doce', 14: 'Catorce' };
const HACIA = ['la derecha', 'abajo', 'la izquierda', 'arriba'] as const;
const AGUA: Record<Region, string> = { valle: 'Río Cauca', vallecito: 'Agua del río Cauca', cauca: 'Río encañonado', huila: 'Río Magdalena', sierra: 'Agua de la Sierra' };
/** Igual que en los estilos: celular en vertical o en horizontal. */
const MAC = /Mac/.test(navigator.platform);
const CELULAR = matchMedia('(max-width: 760px), (max-height: 500px)');
/** El árbol de mejoras va parado solo en el celular vertical; acostado en el horizontal y en el computador. */
const ARBOL_PARADO = () => matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
/** En el celular la ayuda se quita sola para no tapar la finca. */
const TIEMPO_AYUDA = 4500, TIEMPO_DESTELLO = 1900;
const trazos = (d: string, ancho = 2.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
/** Marca lo que hay que desbloquear antes de construirlo. */
const CANDADO = () => { const c = crear('i', 'candado', trazos('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3', 3)); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Por desbloquear'); return c; };
/** Qué le falta a un brazo que no une dos piezas. */
const sinPuntas = (m: Mundo, b: Entidad) => { if (!esBrazo(b)) return ''; const { origen, destino } = puntas(m, b); return m.malPuesto(b) !== null ? 'Quedó al revés: gíralo y se acomoda' : !origen && !destino ? 'No toca nada: ponlo entre dos piezas' : !origen ? 'No tiene nada atrás de dónde tomar' : !destino ? 'No tiene dónde soltar: ponle algo adelante' : ''; };
/** Hace cuánto se guardó, en palabras. */
const hace = (fecha: number | null | undefined) => { if (!fecha) return 'antes'; const m = Math.floor((Date.now() - fecha) / 60_000), d = Math.floor(m / 1440); return m < 1 ? 'hace un momento' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.floor(m / 60)} h` : d === 1 ? 'ayer' : `hace ${d} días`; };
/** El color de cada variedad en los chips del Recibo. */
const COLOR_CEREZA: Record<Variedad, string> = { castillo: '#b55a3b', caturra: '#d9932f', sl28: '#7d4a8f', geisha: '#2f8a6a' };
const numero = (n: number) => Math.round(n).toLocaleString('de-DE');
/** El tostado ya empacado: por cada proceso, en kilo y de 250 g. */
const EN_BOLSA = ['cajaTostado', 'bolsaTostado', 'cajaHoney', 'bolsaHoney', 'cajaNatural', 'bolsaNatural', 'cajaBio', 'bolsaBio', 'cajaCofer', 'bolsaCofer'] as const;
const cantidad = (t: TipoObjeto, n: number) => `${numero(n)}${esCostal(t) ? '' : ' kg'}`;
const decimal = (n: number) => (Math.round(n * 10) / 10).toLocaleString('de-DE');
const MINUTO = 60 * TPS;
const fila = (a: string, b: string | number) => `<dt>${a}</dt><dd>${b}</dd>`;
/** En qué se empaca cada producto para venderlo. */
const EMPAQUE: Partial<Record<TipoBase, TipoBase>> = Object.fromEntries([...RECETAS.ensacadora, ...RECETAS.empacadora].filter((r) => !Object.keys(r.sale)[0]!.includes('_')).map((r) => [Object.keys(r.entra)[0]!, Object.keys(r.sale)[0]!]));
/** Barra de llenado. `alerta`: llenarse es un problema, porque detiene la producción. */
const medidor = (nombre: string, n: number, maximo: number, alerta = true, unidad = '') => {
  const parte = Math.min(100, Math.round(n / maximo * 100));
  const nivel = !alerta ? 'entra' : parte >= 95 ? 'lleno' : parte >= 70 ? 'casi' : '';
  return `${fila(nombre, `${numero(n)} de ${numero(maximo)}${unidad}`)}<div class="medidor ${nivel}"><i style="width:${parte}%"></i></div>`;
};

function crear<K extends keyof HTMLElementTagNameMap>(etiqueta: K, clase = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (html) e.innerHTML = html; // Solo recibe texto fijo del código.
  return e;
}

/** «al Cauca», «a la Sierra Nevada». */
const aDonde = (n: Nivel) => n.donde.replace('en el', 'al').replace('en la', 'a la');
/** «del Cauca», «de la Sierra Nevada». */
const deDonde = (n: Nivel) => n.donde.replace('en el', 'del').replace('en la', 'de la');

export class Interfaz {
  private readonly botones = new Map<Herramienta, HTMLButtonElement>();
  private readonly velocidades = new Map<number, HTMLButtonElement>();
  private readonly aviso = crear('div', 'aviso');
  private readonly info = crear('section', 'info panel');
  private readonly metas: HTMLLIElement[] = [];
  private readonly pasos: Meta[];
  /** Los que se enseñan al empezar la historia, antes de las metas de la finca. */
  readonly primeros: readonly Meta[];
  private logradas: boolean[] = [];
  private readonly seguir = crear('button', 'seguir', 'Ver las otras fincas');
  private readonly fin = crear('p', 'fin', '¡Ya vendes café de exportación! Ahora busca el cuello de botella.');
  private readonly rendimiento = crear('div', 'rendimiento panel');
  private readonly mini = crear('canvas');
  private readonly fondoMini = document.createElement('canvas');
  private readonly acciones = crear('div', 'acciones');
  private readonly contador = crear('ul', 'contador');
  private readonly cifras = new Map<TipoBase, { fila: HTMLLIElement; nuevo: HTMLElement; pin: HTMLButtonElement; ritmo: HTMLElement; paga: HTMLElement; precio: number; activo: number; desde: number }>();
  private readonly pestanas = new Map<Pestana, HTMLButtonElement>();
  private readonly botonDeshacer = crear('button', 'icono', trazos('M8 5L4 9l4 4M4 9h10a5 5 0 010 10H9'));
  private readonly botonRehacer = crear('button', 'icono', trazos('M16 5l4 4-4 4M20 9H10a5 5 0 000 10h5'));
  private grupo: Pestana = 'campo';
  private huecos: HTMLElement[] = [];
  private readonly tienda = crear('section', 'tienda panel');
  private readonly arbol = crear('div', 'arbol');
  private readonly nodos = new Map<IdMejora, HTMLButtonElement>();
  private readonly ramas = new Map<IdMejora, SVGPathElement[]>();
  private readonly detalle = crear('div', 'detalle');
  private readonly botonMonedas = crear('button', 'monedas panel');
  private readonly saldo = crear('strong', '', '0');
  /** Lo que acaba de entrar, junto al saldo: así no tapa los avisos. */
  private readonly entra = crear('b', 'entra');
  private readonly lugar = crear('p');
  private readonly tituloTienda = crear('h2');
  private panel: Panel = 'arbol';
  /** Mapa, guía, controles y ajustes: lo del juego, aparte de las mejoras. */
  private readonly juego = crear('nav', 'juego panel');
  private readonly deJuego = new Map<string, HTMLButtonElement>();
  /** La guía del café, encima del juego. */
  private readonly marcoGuia = crear('div', 'marco-guia');
  private readonly casa: CasaAbierta;
  private readonly panelViajes = crear('div', 'viajes');
  private readonly panelAjustes = crear('div', 'viajes ajustes');
  private readonly panelControles = crear('div', 'controles');
  /** Lo que frena la finca, con un toque para ir hasta allá. */
  private readonly avisos: Avisos;
  private readonly mayordomo = crear('section', 'mayordomo panel');
  private readonly botonAvisos = crear('button', '');
  private readonly listaAvisos = crear('div', 'lista-avisos');
  private avisosDe = '';
  private revisado = 0;
  /** Campo que se siembra gratis para empezar. */
  private primero: Campo | undefined;
  private brillo = 0;
  /** Cartel para presentar una finca o celebrar que se completó. */
  private readonly cartel = crear('div', 'cartel');
  /** La que se está mirando en el árbol. */
  private ofrecida: Mejora | undefined;
  private monedas = 0;
  /** Mejoras que ya se reflejaron en el menú. */
  private compradas = -1;
  private textoInfo = '';
  private infoDesde = 0;
  /** Se acaba de tocar algo en el mapa. */
  tocado() { this.infoDesde = performance.now(); }
  private readonly barra = crear('nav', 'barra panel');
  private readonly piezas = crear('div', 'piezas');
  private readonly marcoMini = crear('div', 'minimapa panel');
  private panelMetas!: HTMLElement;
  private finDesde: number | null = null;
  private completo = false;
  private readonly paso = crear('span', 'paso');
  /** Iconos que muestran la dirección actual, con el ángulo acumulado para girar siempre por el lado corto. */
  private readonly rumbos = new Map<Dirigible, { icono: HTMLCanvasElement; dir: Dir; angulo: number }>();
  private readonly nombres = new Map<Herramienta, HTMLElement>();
  /** Brazo que se acomodará según lo que tenga al lado. */
  private adivina: Herramienta = null;
  private readonly ficha = crear('div');
  private readonly selector = crear('div', 'selector');
  private readonly opciones = new Map<Filtro | null, HTMLButtonElement>();
  private readonly variedades = new Map<Variedad, HTMLButtonElement>();
  private readonly filaVariedades = crear('div', 'variedades');
  private readonly familias = new Map<Familia, HTMLButtonElement>();
  private readonly filaFamilias = crear('div', 'familias');
  private familia: Familia = 'lavado';
  /** El nombre de lo escogido: el dibujo solo no siempre se reconoce. */
  private readonly elegido = crear('p', 'elegido');
  /** Variedad cuyos productos se ven en el selector. */
  private variedad: Variedad = 'castillo';
  private giro!: HTMLButtonElement;
  private piezaAbierta: Entidad | null = null;
  /** Lo que pasa por la pieza abierta, con su nombre: casi siempre se escoge de ahí. */
  private readonly rapidos = crear('div', 'rapidos');
  private readonly verResto = crear('button', 'resto', 'Ver los demás productos');
  private productos = new Set<TipoObjeto>();
  private readonly botonFumigar = crear('button', 'fumigar', `Fumigar por ${ROYA.fumigar} monedas`);
  /** Cultivos de un campo o compradores de un despacho. */
  private readonly opcionesPieza = crear('div', 'opciones-pieza');
  private opcionesDe = '';
  private readonly mejorasPieza = crear('div', 'mejoras-pieza');
  /** Pieza y niveles que muestran los botones: solo se rehacen si cambian. */
  private mejorasDe = '';
  /** Precio de poner otra, sobre cada pieza disponible. */
  private readonly costos = new Map<TipoEdificio, HTMLElement>();
  private escogio = false;
  private tactil = false;
  private avisoDesde = 0;
  private urgente: { texto: string; hasta: number; bueno: boolean } | null = null;
  /** Se llama cuando cambia lo que los menús le tapan al mapa por cada lado. */
  alCambiarBarra: (abajo: number, arriba: number, izquierda: number, derecha: number) => void = () => {};

  constructor(raiz: HTMLElement, atlas: Atlas, private readonly mundo: Mundo, private readonly camara: Camara, private readonly accionesFinca: Acciones, private readonly partida: IdPartida, medir: boolean) {
    const { region } = mundo.mapa, acciones = accionesFinca;
    this.monedas = mundo.monedas; // Lo que ya se tenía no es una ganancia.
    this.avisos = new Avisos(mundo); this.tips = new Tips(mundo);
    this.primero = mundo.campos.find((c) => !mundo.costoSiembra(c, 'castillo'));
    const { nivel } = mundo, pasos = METAS.map((m) => (m.campos && this.primero ? { ...m, texto: `Toca ${this.primero.nombre}, la tierra arada que brilla, y siémbrala de Castillo: es gratis` } : m)).filter((m) => m.campos === undefined || m.campos === mundo.mapa.campos.length > 0);
    this.primeros = nivel && nivel === NIVELES[0] ? pasos.slice(0, PASOS_HISTORIA) : [];
    this.pasos = nivel ? [...this.primeros, ...nivel.metas.map((meta): Meta => ({ texto: meta.texto, lista: (m) => meta.lleva(m) >= meta.total, meta, piezas: meta.piezas, ...(meta.clave === 'siembra' && { campos: true }) }))] : pasos;
    this.logradas = this.pasos.map(() => false);
    const titulo = crear('header', 'titulo panel', `<h1>Tintorio <small>v${version}</small></h1>`);
    this.lugar.textContent = REGIONES[region].nombre; titulo.append(conLapiz(this.lugar, () => mundo.nombre, (n) => { acciones.bautizar(n); this.actualizar(); }));
    const cuentas = crear('section', 'cuentas panel');
    this.contador.append(crear('li', 'cabecera', '<span></span><em>Por minuto</em><em>Te paga</em><i></i>'));
    const plegar = crear('button', 'plegar', '×'); plegar.setAttribute('aria-label', 'Cerrar el detalle');
    plegar.onclick = (e) => { e.stopPropagation(); this.plegarCuentas(); };
    document.getElementById('mundo')?.addEventListener('pointerdown', () => this.plegarCuentas());
    for (const t of ['cereza', 'baba', 'babaHoney', 'fermentada', 'humedo', 'seco', 'verde', 'verdeHoney', 'verdeNatural', 'verdeBio', 'verdeCofer', 'selHoney', 'selNatural', 'selBio', 'excelso', 'supremo', 'pasilla', 'corriente', 'cajaCorriente', 'tostado', 'tostHoney', 'tostNatural', 'tostBio', 'tostCofer', ...EN_BOLSA, 'abono', 'abonoPremium'] as const) {
      const fila = crear('li'), nuevo = crear('mark', '', 'Nuevo'), ritmo = crear('strong'), paga = crear('b'), pin = crear('button', 'pin', trazos('M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5', 2));
      // En la lista lo que distingue a una bolsa es el tamaño: va corto para que no se corte.
      const nombre = crear('span'); nombre.append(crear('i', '', NOMBRE_OBJETO[t].replace(/^Café (tostado|corriente) (?=en kilo|de 250)/, (_, q: string) => `${q[0]!.toUpperCase()}${q.slice(1)} `)), nuevo); nombre.title = NOMBRE_OBJETO[t];
      fila.append(atlas.icono(t, 48), nombre, ritmo, paga, pin);
      pin.onclick = (e) => { e.stopPropagation(); this.fijar(t); pin.blur(); };
      // El primer clic abre la lista; ya abierta, cada fila dice cuánto va y quién compra.
      fila.onclick = (e) => { if (cuentas.classList.contains('abierta')) { e.stopPropagation(); this.verCompradores(t, fila); } };
      this.cifras.set(t, { fila, nuevo, pin, ritmo, paga, precio: 0, activo: -Infinity, desde: -1 });
      this.contador.append(fila);
    }
    cuentas.setAttribute('aria-label', 'Café producido');
    cuentas.append(plegar, this.contador, this.verTodo); this.cuentas = cuentas;

    this.botonMonedas.append(atlas.icono('moneda', 56), this.saldo, crear('span', '', 'Mejoras'), this.entra);
    this.entra.setAttribute('aria-hidden', 'true');
    this.botonMonedas.setAttribute('aria-expanded', 'false');
    this.botonMonedas.onclick = () => { this.alternarPanel('arbol'); this.botonMonedas.blur(); };
    const cerrar = crear('button', 'cerrar', '×');
    cerrar.setAttribute('aria-label', 'Cerrar');
    cerrar.onclick = () => this.abrirTienda(false);
    const cabeza = crear('div', 'cabeza');
    cabeza.append(this.tituloTienda, cerrar);
    // El toque que la abrió desde la casa no debe comprar nada.
    this.tienda.addEventListener('click', (e) => { if (performance.now() - this.infoDesde < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
    this.tienda.append(cabeza, this.panelViajes, this.panelAjustes, this.panelControles, this.arbol, this.detalle);
    this.tienda.hidden = true;
    this.comprar = (id) => { if (!acciones.comprar(id)) return; this.actualizar(); const c = claseDe(id); if (c && this.ofrecida?.id === id) this.verMejora(this.ofrecida); if (c && tocaInvitar(c)) this.invitarAClase(c); };
    this.dibujo = (t) => {
      if (t !== 'puente') return simple(t);
      const c = atlas.icono('banda-recta-6', 64); c.getContext('2d')!.drawImage(atlas.icono('tapa-puente', 64), 0, 0); return c;
    };
    const simple = (t: string) => t in DISENOS ? figura(t as TipoEdificio, 0, 64) : atlas.icono({ subterraneo: 'tapa-entra', puente: 'tapa-puente', garrucha: 'tapa-garrucha-entra', divisor: 'tapa-divisor', filtro: 'tapa-filtro', lote: 'lote-3', loteCaturra: 'loteCaturra-3', loteSl28: 'loteSl28-3', loteGeisha: 'loteGeisha-3', largo: 'largo-base', gancho: 'gancho-base' }[t as string] ?? t, 64);
    this.grano = (t) => atlas.icono(t, 64);
    document.getElementById('mundo')?.addEventListener('pointerdown', () => { this.abrirTienda(false); if (CELULAR.matches) this.abrirAvisos(false); });

    const metas = crear('section', 'metas panel', `<h2>${nivel ? `Metas: ${nivel.nombre}` : 'Primeros pasos'}</h2>`);
    const lista = crear('ol');
    for (const m of this.pasos) { const li = crear('li', '', `<span>${m.texto}</span>`); this.metas.push(li); lista.append(li); }
    this.fin.hidden = true;
    this.panelMetas = metas;
    metas.append(this.paso, lista, this.fin, this.seguir);
    this.seguir.hidden = true;
    this.seguir.onclick = (e) => { e.stopPropagation(); const n = NIVELES.find(enVenta); if (n) this.mirada = n.id; this.abrirPanel('viajes'); this.seguir.blur(); };
    this.cartel.hidden = true; raiz.append(this.cartel);
    // En el celular se tocan para plegar los pasos o ver todos los productos.
    metas.onclick = () => metas.classList.toggle('plegada');
    cuentas.onclick = () => { if (cuentas.classList.contains('abierta')) this.plegarCuentas(); else { cuentas.classList.add('abierta'); this.verTodo.setAttribute('aria-expanded', 'true'); } };

    const derecha = crear('div', 'derecha');
    const tiempo = crear('div', 'tiempo panel');
    // Solo entre las que tienen botón: en la pública no hay 10×.
    const siguiente = (v: number) => { const hay = [...this.velocidades.keys()].filter(Boolean); return hay[hay.indexOf(v) + 1] ?? hay[0]!; };
    for (const [v, texto] of [[0, 'Pausa'], [1, '1×'], [3, '3×'], [10, '10×']] as const) {
      if (v === 10 && PUBLICO) continue; // Es para probar: a esa velocidad se salta el juego.
      const b = crear('button', '', v ? texto : `${trazos('M8 5v14M16 5v14', 4)}<span>${texto}</span>`);
      b.setAttribute('aria-label', v ? `Velocidad ${texto}` : texto);
      b.onclick = () => {
        // En el celular se ve un solo botón de velocidad, que alterna. Pausa también reanuda.
        const activa = b.getAttribute('aria-pressed') === 'true';
        acciones.velocidad(activa && !v ? this.vigente : activa && CELULAR.matches ? siguiente(v) : v);
        b.blur();
      };
      this.velocidades.set(v, b); tiempo.append(b);
    }
    const verJuego = crear('button', 'ver-juego', trazos('M4 7h16M4 12h16M4 17h16', 2.6));
    verJuego.setAttribute('aria-label', 'Mapa, guía, controles y ajustes'); verJuego.setAttribute('aria-expanded', 'false');
    const plegarJuego = (si: boolean) => { this.juego.classList.toggle('abierto', si); verJuego.setAttribute('aria-expanded', String(si)); };
    verJuego.onclick = () => { plegarJuego(!this.juego.classList.contains('abierto')); verJuego.blur(); };
    tiempo.append(verJuego);
    document.getElementById('mundo')?.addEventListener('pointerdown', () => plegarJuego(false));
    this.juego.setAttribute('aria-label', 'El juego');
    for (const [id, nombre, dibujo, dice] of [
      ['mini', 'Minimapa', 'M4 4h16v16H4zM8.5 9.5h6v5h-6z', 'La finca completa, para saltar de un lado a otro'],
      ['viajes', 'Mapa', 'M9 4L3 7v13l6-3 6 3 6-3V4l-6 3-6-3zM9 4v13M15 7v13', 'El mapa de Colombia, con tus fincas'],
      ['guia', 'Guía', 'M12 6.5C10 5 7 4.5 3.5 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20', 'Las rutas del café y cada pieza'],
      ['controles', 'Controles', 'M9.200 9a2.900 2.900 0 115 2.100c-1.200 1-2.200 1.500-2.200 3M12 17.500v.3M12 2.800a9.200 9.200 0 100 18.400 9.200 9.200 0 000-18.400z', 'Cómo se juega (H)'],
      ['ajustes', 'Ajustes', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5', 'Sonido, copias y tu partida'],
    ] as const) {
      const b = crear('button', `j-${id}`, `${trazos(dibujo, 2)}<span>${nombre}</span>`); b.title = dice;
      b.onclick = () => {
        b.blur();
        if (id === 'mini') { b.setAttribute('aria-pressed', String(this.marcoMini.classList.toggle('abierto'))); return; }
        plegarJuego(false);
        if (id === 'guia') this.abrirGuia(); else this.alternarPanel(id);
      };
      this.deJuego.set(id, b); this.juego.append(b);
    }
    const { ancho, alto } = mundo.mapa;
    this.mini.width = this.fondoMini.width = ancho; this.mini.height = this.fondoMini.height = alto;
    this.mini.style.aspectRatio = `${ancho} / ${alto}`;
    this.mini.setAttribute('aria-label', 'Minimapa');
    const saltar = (e: PointerEvent) => {
      if (!(e.buttons & 1)) return;
      const r = this.mini.getBoundingClientRect();
      acciones.irA((e.clientX - r.left) / r.width * ancho, (e.clientY - r.top) / r.height * alto);
    };
    this.mini.onpointerdown = saltar; this.mini.onpointermove = saltar;
    this.marcoMini.append(this.mini);
    this.rendimiento.hidden = !medir;
    this.botonAvisos.setAttribute('aria-expanded', 'false');
    this.botonAvisos.onclick = () => { this.abrirAvisos(!this.mayordomo.classList.contains('abierto')); this.botonAvisos.blur(); };
    this.mayordomo.setAttribute('aria-label', 'Lo que frena la finca');
    this.mayordomo.hidden = true; this.mayordomo.append(this.botonAvisos, this.listaAvisos);
    derecha.append(tiempo, this.juego, this.marcoMini, this.mayordomo, this.rendimiento);

    const { barra, piezas } = this;
    barra.setAttribute('aria-label', 'Construir');
    const arriba = crear('div', 'pestanas');
    const tecla = (t: string, da: number) => { const b = crear('button', 'tecla', `<kbd>${t}</kbd>`); b.title = da < 0 ? 'Pestaña anterior' : 'Pestaña siguiente'; b.setAttribute('aria-label', b.title); b.onclick = () => { this.otroGrupo(da); b.blur(); }; return b; };
    arriba.append(tecla('Q', -1));
    for (const g of PESTANAS) {
      if (g !== 'planos' && !this.usa(g)) continue;
      const f = g === 'planos' ? null : GRUPOS[g], b = crear('button', g);
      b.append(f ? (g === 'mover' ? crear('i', 'enchufe', trazos('M9 3v4M15 3v4M7 7h10v3.5a5 5 0 01-10 0V7zM12 15.5V18a3 3 0 003 3h2', 2.4)) : atlas.icono(f.icono, 40)) : crear('i', 'lapiz', trazos('M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500', 2.200)), crear('span', '', f?.nombre ?? 'Planos'));
      b.onclick = () => { b.blur(); if (g !== 'planos' && this.porAprender(g)) return this.abrirTienda(true, MEJORAS.find((x) => GRUPOS[g].mejoras!.includes(x.id) && mundo.permite(x.id))); this.verGrupo(g); acciones.escoger(null); };
      this.pestanas.set(g, b); arriba.append(b);
    }
    arriba.append(tecla('E', 1));
    this.botonDeshacer.title = 'Deshacer (Cmd+Z)'; this.botonDeshacer.setAttribute('aria-label', 'Deshacer');
    this.botonRehacer.title = 'Rehacer (Cmd+Shift+Z)'; this.botonRehacer.setAttribute('aria-label', 'Rehacer');
    this.botonDeshacer.onclick = () => { acciones.deshacer(); this.botonDeshacer.blur(); };
    this.botonRehacer.onclick = () => { acciones.rehacer(); this.botonRehacer.blur(); };
    this.pestanas.get('planos')!.append(this.cuentaPlanos);
    this.botonDeshacer.classList.add('primero');
    // En el celular van sueltos sobre el mapa: así las pestañas caben todas.
    const historial = crear('div', 'historial'); historial.append(this.botonDeshacer, this.botonRehacer); arriba.append(historial);

    this.nace.hidden = true;
    this.escogerPieza = (t) => acciones.escoger(t);
    this.iconoNivel = (t, n) => {
      const s = n ? `-${n}` : '';
      if (t in DISENOS) return figura(t, n);
      if (t === 'casa' || t === 'bodega') return atlas.icono(t + s);
      if (t === 'muelle') { const c = crear('canvas'); c.width = c.height = 128; iconoDespacho(atlas, c.getContext('2d')!, { trato: n }, 128); return c; }
      if (t === 'banda') return atlas.icono(`banda${s}-recta-6`);
      const c = crear('canvas'), g = c.getContext('2d')!; c.width = c.height = 96;
      if (esTipoBrazo(t)) { g.drawImage(atlas.icono(`${t}-base${s}`, 64), 28, 16); g.translate(60, 48); g.rotate(Math.PI); g.drawImage(atlas.icono(`${t}-brazo${s}`, 58), -8, -28); }
      else g.drawImage(this.rumbos.get(t as Dirigible)!.icono, 0, 0);
      return c;
    };
    // Tocar por fuera la cierra.
    document.addEventListener('pointerdown', (e) => { if (this.naceDe && !this.nace.contains(e.target as Node)) this.cerrarNace(); }, { capture: true });
    const fila = crear('div', 'fila');
    const iconos: Partial<Record<TipoEdificio, string>> = { lote: 'lote-3' };
    const boton = (h: Exclude<Herramienta, null>, nombre: string, tecla: string) => {
      const b = crear('button', '', `<kbd>${tecla}</kbd>`);
      b.onclick = () => { if (h !== 'demoler' && !this.enPlano && !mundo.disponible(h)) this.ofrecer(h); else { this.abrirTienda(false); acciones.tocarPieza(h); } b.blur(); };
      this.botones.set(h, b);
      b.append(crear('span', '', nombre));
      return b;
    };
    for (const h of (Object.keys(EDIFICIOS) as TipoEdificio[]).filter((t) => mundo.existe(t) && this.enMenu(t))) {
      const f = EDIFICIOS[h], b = boton(h, f.corto ?? f.nombre, '');
      const icono = f.gira ? this.iconoConRumbo(atlas, h as Dirigible) : h in DISENOS ? figura(h) : atlas.icono(iconos[h] ?? h);
      this.nombres.set(h, b.lastElementChild as HTMLElement);
      const costo = crear('span', 'costo', '<b></b>');
      costo.prepend(CANDADO(), atlas.icono('moneda', 32));
      b.append(costo, crear('i', 'nv')); this.costos.set(h, costo); this.conSosten(b, h);
      if (f.gira) b.append(crear('span', 'giro', trazos('M19 12a7 7 0 11-2.2-5.1M19 3v5h-5', 3.2)));
      b.querySelector('kbd')!.after(icono);
      b.title = `${f.nombre}, ${f.lado}×${f.lado}. ${f.descripcion}${mundo.topePiezas && pistasDe(h).length ? ' Clic derecho: escoger su nivel.' : ''}`;
      piezas.append(b);
    }
    UTILES.forEach(({ id, nombre, dice, dibujo }, i) => {
      const b = crear('button', 'util', `<kbd${i > 8 ? ' hidden' : ''}>${i + 1}</kbd>${trazos(dibujo, 1.9)}<span>${nombre}</span>`);
      b.title = dice;
      if (id === 'todo') { this.costoPlanos.prepend(atlas.icono('moneda', 32)); b.append(this.costoPlanos); }
      // Con el ratón se explica de una; el letrero del navegador se demora.
      b.onpointerenter = (e) => { if (e.pointerType === 'mouse') this.explica = b.title; };
      b.onpointerleave = () => { this.explica = ''; };
      b.onclick = () => {
        this.abrirTienda(false);
        if (b.getAttribute('aria-disabled') === 'true') { this.destello(`${nombre}: no hay borradores. Lo que no alcances a pagar queda en azul`); b.blur(); return; }
        if (id === 'todo') acciones.comprarPlanos(); else if (id === 'dibujar') acciones.plano(); else if (id === 'solo') acciones.alternarSolo(); else if (id === 'borrar') acciones.borrarPlano(); else acciones.usar(id);
        this.revisarPlano(); b.blur();
      };
      this.utiles.set(id, b); piezas.append(b);
    });
    const quitar = boton('demoler', 'Quitar', 'X');
    quitar.lastElementChild!.insertAdjacentHTML('beforebegin', '<svg viewBox="0 0 42 42" fill="none" stroke="#c8352b" stroke-width="6" stroke-linecap="round"><path d="M11 11l20 20M31 11L11 31"/></svg>');
    fila.append(piezas, quitar);
    barra.append(arriba, fila);
    piezas.onscroll = () => this.verSiHayMas();
    // Con el ratón, la rueda desliza la fila.
    piezas.addEventListener('wheel', (e) => { if (!e.deltaX) piezas.scrollLeft += e.deltaY; }, { passive: true });
    const medirBarra = () => {
      const alto = innerHeight - barra.getBoundingClientRect().top;
      raiz.style.setProperty('--barra', `${Math.round(alto)}px`);
      // El mapa se corre lo que tapa cada menú y un poco más, para que la cerca se vea entera por los cuatro lados.
      const cel = CELULAR.matches, a = izquierda.getBoundingClientRect(), b = derecha.getBoundingClientRect();
      this.alCambiarBarra(alto + (cel ? 0 : 28), cel ? Math.min(a.height, innerHeight * 0.3) + 24 : 100, cel ? 28 : a.right + 28, cel ? 28 : innerWidth - b.left + 28);
      this.llenarHuecos();
      this.verSiHayMas();
    };
    addEventListener('resize', medirBarra);

    this.aviso.setAttribute('role', 'status');
    this.aviso.hidden = true;
    const soltar = crear('button', 'panel', `${trazos('M4 13l5 5L20 6', 3.4)}<span>Listo</span>`);
    soltar.onclick = () => acciones.escoger(null);
    this.acciones.append(soltar);
    this.acciones.hidden = true;
    const izquierda = crear('div', 'izquierda');
    const mira = new ResizeObserver(medirBarra); for (const x of [barra, izquierda, derecha]) mira.observe(x);
    izquierda.append(titulo, this.botonMonedas, cuentas, metas);
    this.marcoGuia.hidden = true;
    addEventListener('message', (e) => { if (e.origin !== location.origin) return; if (e.data === 'cerrar-guia') this.cerrarGuia(); else if (e.data === 'guia-suena' || e.data === 'guia-calla') apartarMusica(e.data === 'guia-suena'); });
    this.casa = new CasaAbierta(mundo, { cerrar: () => this.salirDeCasa(), bautizar: (n) => { acciones.bautizar(n); this.actualizar(); }, guardar: () => acciones.guardar(), moneda: () => atlas.icono('moneda', 40) });
    this.gano.hidden = true; this.gano.onclick = () => { this.gano.hidden = true; const t = this.tip; if (t) { this.tip = null; this.brillando = { t, hasta: performance.now() + 12000 }; if (t.pieza) this.verGrupo(this.pestanaDe(t.pieza)); this.accionesFinca.irA(t.x + t.lado / 2, t.y + t.alto / 2); this.accionesFinca.senalar(t); return; } this.casa.irAfuera(); this.abrirFinca(); };
    raiz.append(this.gano, this.casa.marco, this.marcoGuia, this.acciones, izquierda, this.tienda, derecha, barra, this.info, this.aviso, this.nace);
    this.info.hidden = true;
    this.info.onclick = () => acciones.cerrarInfo();
    // La ficha puede salir justo bajo el dedo: ese mismo toque no la cierra ni oprime sus botones.
    this.info.addEventListener('click', (e) => { if (performance.now() - this.infoDesde < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
    this.info.append(this.ficha, this.selector);
    this.selector.onclick = (e) => e.stopPropagation();
    const giro = this.giro = crear('button', 'girar', `${trazos('M19 12a7 7 0 11-2.2-5.1M19 3v5h-5')}<span>Girar</span>`);
    giro.onclick = () => { acciones.girar(); giro.blur(); };
    const productos = crear('div', 'productos');
    for (const v of Object.keys(VARIEDADES) as Variedad[]) {
      const b = crear('button', '', VARIEDADES[v].nombre);
      b.onclick = () => { this.verVariedad(v); b.blur(); };
      this.variedades.set(v, b); this.filaVariedades.append(b);
    }
    for (const f of Object.keys(FAMILIAS) as Familia[]) {
      const b = crear('button'); b.append(atlas.icono(FAMILIAS[f].icono, 40), crear('span', '', FAMILIAS[f].nombre));
      b.onclick = () => { this.familia = f; this.verVariedad(this.variedad); b.blur(); };
      this.familias.set(f, b); this.filaFamilias.append(b);
    }
    this.botonFumigar.onclick = (e) => { e.stopPropagation(); const antes = mundo.monedas; acciones.fumigar(); this.botonFumigar.blur(); if (mundo.monedas < antes) this.destello('Fumigado, pero la roya vuelve en unos minutos. Con abono en las matas no vuelve', true); };
    this.botonFumigar.hidden = true;
    this.mejorasPieza.onclick = (e) => e.stopPropagation();
    this.mejorar = (p, todas) => acciones.mejorar(p, todas);
    this.sembrar = (v) => acciones.sembrar(v);
    this.arrancar = () => acciones.arrancar();
    this.venderA = (c) => acciones.venderA(c);
    this.priorizar = (por) => acciones.priorizar(por);
    this.apartarPor = (por) => acciones.apartarPor(por);
    this.doblar = (por) => acciones.doblar(por);
    this.soloExceso = (si) => acciones.soloExceso(si);
    this.pedir = (q) => acciones.pedir(q);
    this.recibir = (r, vs) => acciones.recibir(r, vs);
    this.opcionesPieza.onclick = (e) => e.stopPropagation();
    this.botonCopiar.onclick = (e) => { e.stopPropagation(); acciones.copiar(); this.botonCopiar.blur(); };
    this.botonCopiar.hidden = this.botonMover.hidden = true;
    this.botonMover.onclick = (e) => { e.stopPropagation(); acciones.mover(); this.botonMover.blur(); };
    const pieza = crear('div', 'con-pieza'); pieza.append(this.botonGirar, this.botonInvertir, this.botonMover, this.botonCopiar, this.botonVaciar);
    this.botonVaciar.title = 'Bota lo que lleva encima, sin quitar la pieza';
    this.botonVaciar.onclick = (e) => { e.stopPropagation(); acciones.vaciar(false); this.botonVaciar.blur(); };
    this.botonVaciarLinea.onclick = (e) => { e.stopPropagation(); acciones.vaciar(true); this.botonVaciarLinea.blur(); };
    this.botonVaciar.hidden = this.botonVaciarLinea.hidden = true;
    this.botonInvertir.hidden = true; this.botonInvertir.title = 'El café va en el otro sentido';
    this.botonInvertir.onclick = (e) => { e.stopPropagation(); acciones.invertir(); this.botonInvertir.blur(); };
    this.botonGirar.onclick = (e) => { e.stopPropagation(); acciones.girar(); this.botonGirar.blur(); };
    this.botonCifras.onclick = (e) => { e.stopPropagation(); this.info.classList.toggle('completa'); this.decirCifras(); this.botonCifras.blur(); };
    this.info.append(this.botonFumigar, this.opcionesPieza, this.mejorasPieza, pieza, this.botonVaciarLinea, this.botonCifras);
    this.decirCifras();
    for (const t of [null, 'todo_castillo', 'todo_caturra', 'todo_sl28', 'todo_geisha', ...Object.keys(NOMBRE_OBJETO)] as (Filtro | null)[]) {
      const b = crear('button', '', t ? '' : 'Todo');
      if (t) b.append(atlas.icono(t, 56));
      b.title = t ? nombreFiltro(t).replace(/^t/, 'T') : 'Cualquier producto';
      b.setAttribute('aria-label', b.title);
      b.onclick = () => { acciones.filtrar(t); b.blur(); };
      this.opciones.set(t, b); productos.append(b);
    }
    this.verResto.onclick = (e) => { e.stopPropagation(); this.selector.classList.remove('corto'); this.verResto.blur(); };
    this.selector.append(this.rapidos, this.verResto, this.elegido, this.filaVariedades, this.filaFamilias, productos, giro);
    raiz.addEventListener('contextmenu', (e) => e.preventDefault());
    this.verGrupo('campo');
    this.pintarFondoMini();
  }

  /** El dibujo de una pieza en un nivel, para el menú. */
  private iconoNivel: (t: TipoEdificio, n: number) => HTMLCanvasElement = () => crear('canvas');
  private readonly nace = crear('section', 'nace panel');
  private naceDe: TipoEdificio | null = null;
  private sostuvo = false;
  /** Clic derecho, o dejar el dedo encima: con qué nivel sale esa pieza del menú. */
  private conSosten(b: HTMLButtonElement, t: TipoEdificio) {
    let reloj = 0, x = 0, y = 0;
    const soltar = () => { clearTimeout(reloj); reloj = 0; };
    b.addEventListener('contextmenu', (e) => { e.preventDefault(); soltar(); if (this.naceDe !== t && this.abrirNace(t) && (e as PointerEvent).pointerType !== 'mouse') this.sostuvo = true; });
    b.addEventListener('pointerdown', (e) => { this.sostuvo = false; soltar(); if (e.button) return; x = e.clientX; y = e.clientY; reloj = window.setTimeout(() => { reloj = 0; if (this.abrirNace(t)) { this.sostuvo = true; navigator.vibrate?.(12); } }, 420); });
    b.addEventListener('pointermove', (e) => { if (reloj && Math.hypot(e.clientX - x, e.clientY - y) > 8) soltar(); });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave'] as const) b.addEventListener(k, soltar);
    b.addEventListener('click', (e) => { if (this.sostuvo) { this.sostuvo = false; e.stopImmediatePropagation(); b.blur(); } }, { capture: true });
  }
  private cerrarNace() { this.nace.hidden = true; if (this.naceDe) this.botones.get(this.naceDe)!.removeAttribute('aria-expanded'); this.naceDe = null; }
  private abrirNace(t: TipoEdificio): boolean {
    const m = this.mundo, b = this.botones.get(t)!;
    // Donde nada se mejora, o si falta aprenderla, ni se menciona.
    if (!m.topePiezas || (!this.enPlano && !m.disponible(t))) return false;
    if (!pistasDe(t).length) { this.destello(`${EDIFICIOS[t].nombre} no tiene niveles`); return true; }
    this.cerrarNace(); this.naceDe = t; b.setAttribute('aria-expanded', 'true');
    const lista = crear('div', 'niveles'), va = Math.min(m.nace[t] ?? 0, m.topePiezas);
    for (let n = 0; n <= m.topePiezas; n++) {
      const o = crear('button'), precio = m.precioMenu(t, todoEn(t, n)), cuesta = crear('small', 'precio', precio ? numero(precio) : 'Gratis');
      if (precio) cuesta.prepend(this.grano('moneda' as TipoObjeto));
      o.append(this.iconoNivel(t, n), crear('strong', '', `Nivel ${n + 1}`), crear('span', '', ETAPAS[t]?.[n] ?? (t === 'recibo' ? `${PISTAS.puestos.valores[n]} puestos` : esTramo(t) ? `${mueve(t as TipoBanda, n)}/min` : verNivel(t, pistasDe(t)[0]!, n))), cuesta);
      o.setAttribute('aria-pressed', String(n === va));
      o.onclick = () => { if (n) m.nace[t] = n; else delete m.nace[t]; this.cerrarNace(); this.revisarCostos(); this.abrirTienda(false); this.escogerPieza(t); };
      lista.append(o);
    }
    this.nace.setAttribute('aria-label', `Nivel de ${EDIFICIOS[t].nombre}`);
    this.nace.replaceChildren(crear('h3', '', `${EDIFICIOS[t].nombre}: poner en`), lista);
    this.nace.hidden = false;
    const r = b.getBoundingClientRect(), w = this.nace.offsetWidth, barra = this.barra.getBoundingClientRect();
    this.nace.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
    this.nace.style.bottom = `${innerHeight - barra.top + 8}px`;
    return true;
  }
  private escogerPieza: (t: TipoEdificio) => void = () => {};

  /** Las variedades no son piezas del menú: se escogen al tocar el cultivo. */
  private enMenu(t: TipoEdificio) { return !(t in SIEMBRA) || (t === 'lote' && !this.mundo.campos.length); }

  /** Solo salen las pestañas de lo que se aprende en esta finca. */
  private usa(g: Grupo) { const { mejoras } = GRUPOS[g]; return !mejoras || mejoras.some((x) => this.mundo.permite(x)); }
  /** Todavía sin desbloquear: queda en gris y lleva al árbol. */
  private porAprender(g: Pestana) { return g !== 'planos' && !this.enPlano && !!GRUPOS[g].mejoras && !GRUPOS[g].mejoras!.some((x) => this.mundo.mejoras.has(x)); }
  /** Las cadenas de la pestaña: cada una con sus pasos y flechas, y las alternativas con «o». */
  private pasosDe(g: Pestana) { return g === 'planos' ? [] : pasosDe(g, { camas: this.mundo.mejoras.has('camas') }); }
  private piezasDe(g: Pestana) { return this.pasosDe(g).flatMap((p) => p.piezas).filter((t) => this.botones.has(t)); }
  /** Dónde mostrar una pieza: aquí mismo si está; si no, en la primera pestaña abierta que la tenga. */
  private pestanaDe(t: TipoEdificio): Pestana { return this.piezasDe(this.grupo).includes(t) ? this.grupo : ORDEN.find((g) => this.pestanas.has(g) && !this.porAprender(g) && GRUPOS[g].piezas.includes(t)) ?? grupoDe(t); }

  private verGrupo(g: Pestana) {
    this.grupo = g;
    for (const [k, b] of this.pestanas) b.setAttribute('aria-pressed', String(k === g));
    for (const o of this.piezas.querySelectorAll(':scope > .o')) o.remove();
    const mostradas = new Set(this.piezasDe(g));
    for (const [t, b] of this.botones) if (t && t !== 'demoler') b.hidden = !mostradas.has(t);
    const pasos = this.pasosDe(g), orden: HTMLElement[] = [];
    const visibles = pasos.map((p) => p.piezas.filter((t) => this.botones.has(t)));
    let n = 0;
    for (let i = 0; i < pasos.length; i++) {
      const lista = visibles[i]!; if (!lista.length) continue;
      const hayDespues = visibles.slice(i + 1).some((v) => v.length);
      lista.forEach((t, j) => {
        const b = this.botones.get(t)!, k = b.querySelector('kbd')!;
        k.textContent = n < 9 ? String(n + 1) : ''; k.hidden = n > 8; n++;
        b.classList.toggle('sigue', pasos[i]!.une !== false && hayDespues && j === lista.length - 1);
        orden.push(b);
        if (j < lista.length - 1) orden.push(crear('span', 'o', 'o'));
      });
    }
    for (const b of this.utiles.values()) b.hidden = g !== 'planos';
    this.piezas.append(...orden, ...this.huecos);
    this.piezas.dataset.grupo = g;
    this.llenarHuecos();
    this.piezas.scrollLeft = 0;
    this.verSiHayMas();
  }

  private comprar: (id: IdMejora) => void;
  private mejorar: (p: Pista, todas: boolean) => void;
  private sembrar: (v: Variedad) => void;
  private arrancar: () => void;
  private venderA: (c: IdComprador) => void;
  private priorizar: (por: Giro | null) => void;
  private apartarPor: (por: Giro) => void;
  private doblar: (por: Giro) => void;
  private soloExceso: (si: boolean) => void;
  private pedir: (que: Insumo | null) => void;
  private recibir: (r: Recibo, vs: Variedad[] | null) => void;
  private dibujo: (t: TipoEdificio) => HTMLCanvasElement;
  private grano: (t: TipoObjeto) => HTMLCanvasElement;

  /** Explica cómo abrir una pieza bloqueada. */
  ofrecer(t: TipoEdificio) { this.abrirTienda(true, MEJORAS.find((x) => x.abre.includes(t))); }

  /** Hace saltar una mejora en el árbol, para encontrarla de una. */
  private senalar(x: Mejora) {
    this.nodos.get(x.id)!.animate([{ transform: 'none' }, { transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 480, iterations: 3, easing: 'ease-in-out' });
  }

  /** Lo próximo por desbloquear para cumplir las metas, empezando por la de ahora. */
  private paraLaMeta(): Mejora | undefined {
    const m = this.mundo, libres = new Set(m.ofertas().map((o) => o.id));
    const falta = (id: IdMejora): Mejora | undefined => {
      const x = MEJORAS.find((o) => o.id === id);
      if (!x || m.mejoras.has(id)) return undefined;
      if (libres.has(id)) return x;
      for (const p of requisitos(x)) { const y = falta(p); if (y) return y; }
      return undefined;
    };
    for (const [i, p] of this.pasos.entries()) {
      if (this.logradas[i] || !p.meta?.pide) continue;
      const x = falta(p.meta.pide);
      if (x) return x;
    }
    return undefined;
  }

  /** Abre el árbol o cierra lo que haya abierto. Con `solo`, el árbol se abre en esa mejora. */
  private abrirTienda(si: boolean, solo?: Mejora) {
    if (si) return this.abrirPanel('arbol', solo);
    if (this.tienda.hidden) return;
    this.tienda.hidden = true; this.marcarPanel();
  }
  private alternarPanel(cual: Panel) { if (!this.tienda.hidden && this.panel === cual) this.abrirTienda(false); else this.abrirPanel(cual); }
  private marcarPanel() {
    const abierto = this.tienda.hidden ? null : this.panel;
    this.botonMonedas.setAttribute('aria-expanded', String(abierto === 'arbol'));
    for (const [id, b] of this.deJuego) if (id !== 'mini') b.setAttribute('aria-pressed', String(id === abierto));
  }
  private abrirPanel(cual: Panel, solo?: Mejora) {
    this.panel = cual; this.tienda.hidden = false; this.tienda.dataset.panel = cual; this.tituloTienda.textContent = TITULOS[cual];
    this.arbol.hidden = this.detalle.hidden = cual !== 'arbol'; this.panelViajes.hidden = cual !== 'viajes'; this.panelAjustes.hidden = cual !== 'ajustes'; this.panelControles.hidden = cual !== 'controles';
    this.marcarPanel();
    if (CELULAR.matches) { this.accionesFinca.cerrarInfo(); this.abrirAvisos(false); } // No caben las dos.
    if (cual === 'viajes') this.enViajes(); else if (cual === 'ajustes') this.enAjustes(); else if (cual === 'controles') this.enControles();
    this.tienda.scrollTop = 0;
    if (cual !== 'arbol') return;
    if (this.arbol.dataset.lado !== String(ARBOL_PARADO())) this.crearArbol();
    // Si no se pide una, la que piden las metas; si no, la primera que ya alcanza o la próxima por comprar.
    const libres = this.mundo.ofertas();
    this.verMejora(solo ?? this.paraLaMeta() ?? libres.find((o) => o.precio <= this.mundo.monedas) ?? libres[0]);
    this.irAMejora();
    if (solo) this.senalar(solo);
  }
  /** Solo lo del aparato que se está usando: teclas y ratón, o dedos. */
  private enControles() {
    const p = this.panelControles, grupos = this.tactil || (CELULAR.matches && matchMedia('(pointer: coarse)').matches) ? CON_DEDOS : conTeclado(MAC);
    p.classList.toggle('dedos', grupos === CON_DEDOS);
    p.replaceChildren(...grupos.map(({ titulo, filas }, i) => {
      const s = crear('section', i ? '' : 'primero'), l = crear('dl'); s.append(crear('h3', '', titulo), l);
      for (const [teclas, hace] of filas) {
        if (/su nivel/.test(hace) && !this.mundo.topePiezas) continue;
        const t = crear('dt');
        for (const x of teclas.split(' ')) { const suelta = /^“(.+)”$/.exec(x); t.append(suelta ? crear('small', '', suelta[1]!) : crear('kbd', '', x.replace('-', ' '))); }
        l.append(t, crear('dd', '', hace));
      }
      return s;
    }));
  }
  private irAMejora() { if (this.ofrecida) this.nodos.get(this.ofrecida.id)!.scrollIntoView({ block: 'center' }); }

  /** Desde la casa cafetera. */
  abrirFinca() {
    this.abrirTienda(false); this.casa.abrir(); this.tocado();
    for (const e of this.casa.marco.parentElement!.children) if (e !== this.casa.marco) (e as HTMLElement).inert = true;
  }
  private salirDeCasa() {
    this.casa.cerrar();
    for (const e of this.casa.marco.parentElement!.children) (e as HTMLElement).inert = false;
  }
  /** Adentro de la casa la finca sigue trabajando, pero las teclas no construyen. */
  get enCasa() { return this.casa.abierta; }

  /** La guía muestra solo lo que ya se puede usar en esta finca. */
  private abrirGuia() {
    this.abrirTienda(false);
    const f = crear('iframe'); f.title = 'Guía del café'; f.src = `guia.html?finca=${this.mundo.nivel?.id ?? 'sierra'}`;
    f.onload = () => f.contentWindow?.focus();
    this.marcoGuia.replaceChildren(f); this.marcoGuia.hidden = false;
    for (const e of this.marcoGuia.parentElement!.children) if (e !== this.marcoGuia) (e as HTMLElement).inert = true;
  }
  private cerrarGuia() {
    apartarMusica(false);
    this.marcoGuia.hidden = true; this.marcoGuia.replaceChildren();
    for (const e of this.marcoGuia.parentElement!.children) (e as HTMLElement).inert = false;
  }

  /** Lo que se sabe de una finca sin abrirla: lo guardado y lo que habrá hecho sola. */
  private deLejos(clave: string) { try { const g = localStorage.getItem(clave); return g ? resumen(g) : null; } catch { return null; } }
  private mirada: IdNivel | null = null;

  /** El mapa de Colombia con las fincas de la historia. */
  private enViajes() {
    this.accionesFinca.guardar();
    const listas = pasados(), aqui = this.partida, orden = NIVELES.map((n) => n.id), abiertas = new Set(NIVELES.filter(abierta).map((n) => n.id)), reloj = leerReloj();
    const actual = PARTIDAS.find((p) => p.id === aqui)!.nivel?.id ?? null;
    const vende = NIVELES.find(enVenta);
    this.mirada ??= actual ?? orden[0]!;
    const mapa = crear('div', 'colombia', dibujarColombia(orden, abiertas, actual)), carta = crear('div', 'carta');
    const ver = (id: IdNivel) => {
      this.mirada = id;
      for (const b of mapa.querySelectorAll<HTMLElement>('[data-id]')) b.setAttribute('aria-pressed', String(b.dataset.id === id));
      const n = NIVELES.find((x) => x.id === id)!, p = PARTIDAS.find((x) => x.nivel === n)!, abre = abiertas.has(id), estoy = p.id === aqui, g = estoy ? null : this.deLejos(p.clave), antes = NIVELES[NIVELES.indexOf(n) - 1];
      const campos = `${CUANTOS[camposDe(p.region)] ?? camposDe(p.region)} cafetales`, sola = g ? Math.floor(atraso(reloj, g.reloj) / 1200) : 0;
      const falta = n.vale - this.mundo.monedas, venta = n === vende, puede = venta && !!this.mundo.nivel && falta <= 0;
      const dice = venta ? `En venta por ${numero(n.vale)} monedas. ${!this.mundo.nivel ? 'Se compra desde una finca de la historia.' : falta > 0 ? `Te faltan ${numero(falta)} en esta finca.` : n.cuento}` : !abre ? `Se puede comprar al completar ${antes!.nombre}.` : estoy ? `${campos}. ${this.mundo.gana() ? `Entran unas ${numero(this.mundo.gana())} monedas por minuto.` : 'Todavía no vende.'}` : g ? `${PRUEBAS ? '' : `${numero(g.monedas)} monedas. `}${g.gana ? `${sola ? `Lleva ${sola} min trabajando sola, a` : 'Trabaja sola y gana'} unas ${numero(g.gana)} por minuto.` : 'No estaba vendiendo cuando te fuiste.'}` : n.cuento;
      const b = crear('button', '', estoy ? 'Estás aquí' : venta ? `Comprar · ${numero(n.vale)}` : !abre ? 'Cerrada' : g ? `Ir ${aDonde(n)}` : 'Empezar aquí');
      b.disabled = estoy || (!abre && !puede); b.onclick = () => (venta ? this.comprarFinca(n) : this.accionesFinca.viajar(p.id));
      const t = crear('div'); t.append(crear('strong', '', `${n.nombre}${listas.has(id) ? ' ✓' : ''}`), crear('small', '', dice));
      carta.replaceChildren(t, b);
    };
    for (const n of NIVELES) {
      const l = LETREROS[n.id], b = crear('button', `letrero al-${l.lado}`), abre = abiertas.has(n.id);
      b.append(crear('b', '', String(NIVELES.indexOf(n) + 1)), crear('span', '', n.nombre.replace('Valle del Cauca', 'Valle').replace('Sierra Nevada', 'Sierra')));
      b.style.top = `${l.y / ALTO * 100}%`; b.dataset.id = n.id; b.classList.toggle('cerrada', !abre); b.classList.toggle('aqui', n.id === actual);
      b.setAttribute('aria-label', `${n.nombre}${abre ? '' : ', cerrada'}`);
      b.onclick = () => ver(n.id);
      mapa.append(b);
    }
    mapa.style.aspectRatio = `${ANCHO} / ${ALTO}`;
    this.panelViajes.replaceChildren(mapa, carta);
    ver(this.mirada);
    this.panelViajes.append(crear('p', '', 'Mientras juegas en una finca de la historia, las otras siguen trabajando, hasta una hora. Cada una tiene su propia plata.'));
    this.panelViajes.append(this.mapasLibres());
    this.tienda.scrollTop = 0;
  }

  /** Los mapas que salen de una semilla: los que ya hay y el botón para armar otro. */
  private mapasLibres(): HTMLElement {
    const caja = crear('section', 'libres'), hay = PARTIDAS.filter((p) => p.libre).map((p) => ({ p, g: this.deLejos(p.clave) })), puestos = PARTIDAS.filter((p) => p.libre !== undefined).length;
    caja.append(crear('h3', '', `Mis mapas libres${hay.length ? ` (${hay.length} de ${puestos})` : ''}`));
    // El abierto va primero; los demás, del más reciente al más viejo.
    hay.sort((a, b) => +(b.p.id === this.partida) - +(a.p.id === this.partida) || (b.g?.fecha ?? 0) - (a.g?.fecha ?? 0));
    if (!libreAbierto()) {
      const listas = pasados(), van = crear('div', 'faltan');
      for (const n of NIVELES) van.append(crear('span', listas.has(n.id) ? 'lista' : '', `${listas.has(n.id) ? '✓ ' : ''}${n.nombre}`));
      caja.append(crear('p', '', `Completa las cuatro fincas y arma tu propio mapa. Llevas ${listas.size} de ${NIVELES.length}.`), van);
    } else if (hay.length < puestos) {
      const b = crear('button'), t = crear('span'); t.append(crear('strong', '', 'Crear mapa libre'), crear('small', '', 'Escoge región, tamaño, tecnología y semilla')); b.append(t); b.onclick = () => this.armarLibre(); caja.append(b);
    } else caja.append(crear('p', '', `Caben ${puestos}. Borra uno para crear otro.`));
    for (const { p, g } of hay) {
      const l = p.libre!, aqui = p.id === this.partida, fila = crear('div', `libre${aqui ? ' aqui' : ''}`), t = crear('div'), h = crear('strong'), pie = crear('div', 'botones');
      h.textContent = aqui ? this.mundo.nombre : g?.nombre || 'Mapa libre';
      t.append(h, crear('small', '', `${nombreRegion(l)}, ${TAMANOS_LIBRES[l.tamano].nombre.toLowerCase()} · ${l.infinito ? 'Plata sin fin' : `${numero(aqui ? this.mundo.monedas : g?.monedas ?? 0)} monedas`} · ${g?.minutos ?? 0} min jugados`), crear('small', '', `${codigoDe(l)} · ${aqui ? 'Abierto, se guarda solo' : `Guardado ${hace(g?.fecha)}`}`));
      const boton = (texto: string, hacer: () => void, clase = 'otro') => { const b = crear('button', clase, texto); b.onclick = hacer; pie.append(b); };
      if (aqui) {
        boton('Guardar', () => this.destello(this.accionesFinca.guardar() ? 'Guardado' : 'No se pudo guardar: tu navegador no tiene espacio', true), '');
        boton('Cerrar', () => { if (!this.accionesFinca.cerrarLibre()) this.destello('No se pudo guardar, así que no se cerró', true); });
      } else boton('Abrir', () => this.accionesFinca.viajar(p.id), '');
      if (hay.length < puestos && libreAbierto()) boton('Copia', () => { const n = this.accionesFinca.copiarLibre(p.id); this.enViajes(); this.destello(n ? `Copia guardada: ${n}` : 'No se pudo guardar la copia', true); });
      boton('Compartir', () => void this.compartir(l));
      if (!aqui) boton('Borrar', () => this.mostrarCartel(`¿Borrar ${h.textContent}?`, 'Se pierde lo que construiste ahí. El mapa lo puedes volver a crear con la misma semilla.', [], [['No, dejarla', () => {}], ['Borrar', () => { this.accionesFinca.borrarLibre(p.id); this.enViajes(); }]], 0), 'borrar');
      fila.append(t, pie); caja.append(fila);
    }
    return caja;
  }
  private armarLibre() { this.panelViajes.replaceChildren(pantallaLibre((l) => this.accionesFinca.crearLibre(l), () => this.enViajes())); this.tienda.scrollTop = 0; }
  private async compartir(l: MapaLibre) {
    const enlace = enlaceDe(l), texto = `Juega mi mapa de Tintorio: ${senasDe(l)}`;
    if (this.tactil && navigator.share) { try { await navigator.share({ title: 'Tintorio', text: texto, url: enlace }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(enlace); this.destello('Enlace copiado: pégalo donde quieras', true); }
    catch { this.mostrarCartel('Comparte este mapa', 'Copia este enlace, o dicta el código: quien lo abra juega el mismo mapa.', [enlace, codigoDe(l)], [['Listo', () => {}]]); }
  }
  /** Alguien abrió un enlace con un mapa. */
  invitar(l: MapaLibre, no: () => void) {
    const { datos } = this.accionesFinca, primera = this.mundo.tick < 1200 && !!this.mundo.nivel, ya = PARTIDAS.some((p) => p.libre && codigoDe(p.libre) === codigoDe(l));
    if (!ya && !libreAbierto()) return this.mostrarCartel('Te compartieron un mapa', `${senasDe(l)}. Los mapas libres se abren al completar las cuatro fincas.`, [`Llevas ${pasados().size} de ${NIVELES.length}`, 'Guarda el enlace: el mapa te espera'], [[primera ? 'Empezar por la historia' : 'Seguir en mi finca', no]]);
    this.mostrarCartel(ya ? 'Ya tienes este mapa' : 'Te compartieron un mapa', `${senasDe(l)}. Semilla ${l.semilla}.`, primera && !ya ? ['Si es tu primera vez, empieza por la historia: ahí se aprende a jugar. El mapa te espera en el mismo enlace'] : ya ? [] : ['Tus otras fincas no cambian'], [
      [ya ? 'Seguir en ese mapa' : 'Jugar este mapa', () => { datos.aceptar(); const falla = this.accionesFinca.crearLibre(l); if (falla) this.mostrarCartel('No se pudo crear', falla, [], [['Ver mis mapas', () => this.abrirPanel('viajes')], ['Seguir en mi finca', no]]); }],
      [primera ? 'Empezar por la historia' : 'Ahora no', no],
    ]);
    this.notaTerminos('Al jugar', () => this.invitar(l, no));
  }

  /** Ajustes: lo de todos los días queda arriba; Aprender, Pruebas y lo peligroso se pliegan. */
  private enAjustes() {
    const boton = (padre: HTMLElement, nombre: string, dice: string, hacer: () => void, clase = '', icono?: HTMLElement) => {
      const b = crear('button', clase), t = crear('span', 'aj-texto');
      if (icono) { const caja = crear('span', 'aj-icono'); caja.append(icono); b.append(caja); }
      t.append(crear('strong', '', nombre), ...(dice ? [crear('small', '', dice)] : [])); b.append(t);
      b.onclick = () => { b.blur(); hacer(); }; padre.append(b); return b;
    };
    const seccion = (clase: string, titulo: string) => {
      const s = crear('section', `aj-seccion ${clase}`); s.append(crear('h3', '', titulo)); this.panelAjustes.append(s); return s;
    };
    const plegable = (clase: string, titulo: string, dice: string) => {
      const d = crear('details', `aj-plegable ${clase}`), s = crear('summary'), t = crear('span');
      t.append(crear('strong', '', titulo), crear('small', '', dice)); s.append(t); d.append(s); this.panelAjustes.append(d); return d;
    };
    this.panelAjustes.replaceChildren();

    const sonido = seccion('aj-sonido', 'Sonido');
    for (const [que, nombre] of [['musica', 'Música'], ['efectos', 'Sonidos']] as const) {
      const l = crear('label', 'volumen'), b = crear('input'), n = crear('output'); b.type = 'range'; b.min = '0'; b.max = '100'; b.step = '5'; b.value = String(Math.round(volumenDe(que) * 100));
      const dice = () => { n.textContent = +b.value ? `${b.value} %` : 'Apagado'; }; dice();
      b.oninput = () => { ponerVolumen(que, +b.value / 100); dice(); }; if (que === 'efectos') b.onchange = () => sonar('venta');
      l.append(crear('strong', '', nombre), b, n); sonido.append(l);
    }
    const cancion = crear('button', 'cancion'), pone = () => { const c = suena(); cancion.replaceChildren(crear('span', '', `♪ ${c.nombre}`), crear('small', '', 'Otra canción')); };
    pone(); cancion.onclick = () => { otraCancion(); pone(); cancion.blur(); }; sonido.append(cancion);

    const avisos = seccion('aj-avisos', 'Avisos');
    for (const [v, nombre, dice] of [['nequi', 'Aviso de Nequi', 'Cuando bates tu récord de venta'], ['rappi', 'Moto de Rappi', 'Pasa por un café y deja monedas']] as const) {
      const b = crear('button', 'interruptor'), t = crear('span'); t.append(crear('strong', '', nombre), crear('small', '', dice)); b.append(t, crear('i'));
      b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(recibe(v)));
      b.onclick = () => { const si = !recibe(v); recibir(v, si); b.setAttribute('aria-checked', String(si)); b.blur(); }; avisos.append(b);
    }

    const copias = seccion('aj-copias', 'Tus fincas'), par = crear('div', 'aj-doble'); copias.append(par);
    boton(par, 'Guardar copia', '', () => {
      this.accionesFinca.guardar();
      const a = crear('a'), hoy = new Date(), dia = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
      a.href = URL.createObjectURL(new Blob([crearRespaldo(localStorage, hoy)], { type: 'application/json' }));
      a.download = `tintorio-${dia}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    });
    const archivo = crear('input'); archivo.type = 'file'; archivo.accept = '.json,application/json'; archivo.hidden = true;
    archivo.onchange = async () => { const f = archivo.files?.[0]; archivo.value = ''; if (f) this.confirmarCopia(await f.text().catch(() => '')); };
    copias.append(archivo);
    boton(par, 'Traer copia', '', () => archivo.click());
    const antes = loDeAntes(localStorage);
    if (antes) boton(par, 'Volver a lo de antes', '', () => this.confirmarCopia(antes), 'aj-ancho');
    copias.append(crear('p', 'aj-nota', 'Viven solo en este navegador. Guarda una copia de vez en cuando.'));

    const ayuda = seccion('aj-ayuda', 'Ayuda');
    const bicho = crear('span', 'aj-svg'); bicho.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8.5 14.5L4.5 13M8 19H3.5M8.5 23.5L4.5 25.5M23.5 14.5L27.5 13M24 19h4.5M23.5 23.5L27.5 25.5" stroke="#33241a" stroke-width="1.7" stroke-linecap="round" fill="none"/><ellipse cx="16" cy="18.5" rx="9" ry="11" fill="#c8402c" stroke="#33241a" stroke-width="2"/><path d="M16 9.5c-3.5 3-3.5 5.3 0 9s3.5 6 0 9" stroke="#33241a" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="16" cy="6.5" r="3.8" fill="#33241a"/><path d="M14 3.8L11.5 1.2M18 3.8l2.5-2.6" stroke="#33241a" stroke-width="1.7" stroke-linecap="round"/></svg>';
    boton(ayuda, 'Reportar un bug o sugerencia', 'Sin cuenta de GitHub. Cuéntanos qué pasó o qué se te ocurre.', () => this.reportar(), 'aj-reportar', bicho);

    const clases = IDS_CLASE.filter((id) => this.mundo.mejoras.has(id));
    const aprender = plegable('aj-aprender', 'Aprender', `La escuelita${clases.length ? ` y ${clases.length} clase${clases.length === 1 ? '' : 's'}` : ''}`), listaAprender = crear('div', 'aj-lista'); aprender.append(listaAprender);
    const cara = (gesto: Parameters<typeof retrato>[0]) => { const s = crear('span', 'aj-svg'); s.innerHTML = retrato(gesto); return s; };
    const ICONO_CLASE: Record<IdClase, TipoObjeto> = { honey: 'secoHoney', natural: 'secoNatural', bio: 'secoBio', cofer: 'secoCofer' };
    const DICE_CLASE: Record<IdClase, string> = { honey: 'Sin tanque ni lavadora', natural: 'Cereza entera, sin lavar', bio: 'Sin oxígeno, en camas', cofer: 'Con fruta de la Tienda' };
    const TONO_CLASE: Record<IdClase, string> = { honey: '#e3a521', natural: '#a94a30', bio: '#7b4d8f', cofer: '#c46a2c' };
    boton(listaAprender, 'La escuelita', 'Lo básico en tres minutos', () => this.accionesFinca.escuela(), 'aj-escuela', cara('saluda'));
    for (const id of clases) {
      const b = boton(listaAprender, `Cómo se hace el ${CLASES[id].nombre.toLowerCase()}`, DICE_CLASE[id], () => this.accionesFinca.clase(id), `aj-clase aj-clase-${id}`, this.grano(ICONO_CLASE[id]));
      b.style.setProperty('--tono', TONO_CLASE[id]);
    }
    if (this.mundo.nivel) boton(listaAprender, 'Volver a oír al abuelo', 'Lo que te ha contado, y cómo te llama', () => { const listas = pasados(); this.leer(NIVELES.filter((n) => abierta(n)).flatMap((n) => [...HISTORIA[n.id].llega, ...(listas.has(n.id) ? [HISTORIA[n.id].logra] : [])].map((carta) => ({ finca: n.id, carta }))), () => {}); }, 'aj-abuelo', cara('tinto'));
    if (this.mundo.nivel) boton(listaAprender, 'Ver la presentación', 'Lo que se aprende en esta finca', () => this.presentar('Seguir'), 'aj-presentacion', this.dibujo('casa'));

    if (!PUBLICO) {
      const pruebas = plegable('aj-pruebas', 'Pruebas', 'Modo de pruebas y finca de muestra'), listaPruebas = crear('div', 'aj-lista'); pruebas.append(listaPruebas);
      if (!PRUEBAS) boton(listaPruebas, 'Entrar al modo de pruebas', 'Plata sin fin y todo abierto. Tu historia no cambia', () => this.accionesFinca.probar(true));
      else {
        if (this.mundo.nivel) boton(listaPruebas, 'Ver esta finca ya armada', 'La cambia por una de muestra', () => this.mostrarCartel('¿Cambiar por la finca de muestra?', 'Se quita lo que tengas construido en esta finca de pruebas. Las demás no cambian.', [], [['No, dejar la mía', () => {}], ['Ver la de muestra', () => this.accionesFinca.armar()]], 0));
        boton(listaPruebas, 'Salir del modo de pruebas', 'Vuelves a tu historia, tal como estaba', () => this.accionesFinca.probar(false));
      }
    }

    const borrar = plegable('aj-borrar', 'Empezar de cero', 'Borrar una finca o todas'), listaBorrar = crear('div', 'aj-lista'); borrar.append(listaBorrar);
    boton(listaBorrar, 'Borrar esta finca', 'Las demás no cambian', () => this.mostrarCartel(`¿Borrar ${this.mundo.nombre}?`, 'Se pierde todo lo construido y las monedas de esta finca. No se puede deshacer.', [], [['No, seguir jugando', () => {}], ['Borrar y empezar', () => this.accionesFinca.reiniciar()]], 0), 'borrar');
    boton(listaBorrar, 'Borrar todas las fincas', PRUEBAS ? 'Solo las del modo de pruebas' : 'La historia empieza otra vez en el Valle', () => this.mostrarCartel('¿Borrar todas las fincas?', 'Se pierde todo lo construido, las monedas y el avance. No se puede deshacer.', [], [['No, seguir jugando', () => {}], ['Borrar todo', () => this.accionesFinca.borrarTodo()]], 0), 'borrar');

    const pie = crear('footer'); pie.append(crear('span', '', `Tintorio, versión ${version}`));
    if (PUBLICO) { const t = crear('button', 'texto', 'Términos y datos'); t.onclick = () => { t.blur(); this.verTerminos(); }; pie.append(t); }
    this.panelAjustes.append(pie);
  }

  /** Dice qué trae la copia antes de reemplazar lo que hay. */
  private confirmarCopia(texto: string) {
    const r = leerRespaldo(texto);
    if (!r) return this.mostrarCartel('Ese archivo no sirve', 'No es una copia de Tintorio o está dañada. Tus fincas siguen igual.', [], [['Entendido', () => {}]]);
    const nombre = (id: IdPartida) => { const p = PARTIDAS.find((x) => x.id === id)!; return p.nivel ? p.nivel.nombre : p.libre !== undefined ? 'Mapa libre' : `${REGIONES[p.region].nombre}, juego libre`; };
    this.mostrarCartel('¿Traer estas fincas?', 'Reemplazan todas las que tienes ahora, y lo que no venga en la copia se quita. Después puedes volver a lo de antes desde Ajustes.', r.fincas.map((f) => `${nombre(f.id)}: ${f.nombre}, ${numero(f.monedas)} monedas`), [
      ['No, dejar las mías', () => {}],
      ['Traerlas', () => {
        this.accionesFinca.guardar();
        if (traerRespaldo(localStorage, texto)) this.accionesFinca.reabrir();
        else this.mostrarCartel('No se pudo traer la copia', 'El navegador no tiene espacio. Tus fincas siguen igual.', [], [['Entendido', () => {}]]);
      }],
    ], 0);
  }

  /** Con un cartel abierto el juego espera. */
  get enCartel() { return !this.cartel.hidden || !this.marcoGuia.hidden; }
  private alSalir = 0;
  /** `Esc`: cierra el cartel o el panel abierto. Devuelve false si no había ninguno. */
  alternarMejoras() { this.alternarPanel('arbol'); }
  alternarControles() { this.alternarPanel('controles'); }

  cerrarPanel(): boolean {
    if (this.naceDe) { this.cerrarNace(); return true; }
    if (!this.marcoGuia.hidden) { this.cerrarGuia(); return true; }
    if (this.casa.abierta && !this.enCartel) { this.salirDeCasa(); return true; }
    if (this.enCartel) { this.cartel.querySelectorAll<HTMLButtonElement>('.pie button')[this.alSalir]?.click(); return true; }
    if (!this.tienda.hidden) { this.abrirTienda(false); return true; }
    if (this.cuentas.classList.contains('abierta')) { this.plegarCuentas(); return true; }
    if (this.mayordomo.classList.contains('abierto')) { this.abrirAvisos(false); return true; }
    return false;
  }

  /** `salir` es el botón que oprime `Esc`; si no se dice, el último. */
  private mostrarCartel(titulo: string, texto: string, lista: string[], botones: [string, () => void][], salir = botones.length - 1, abuelo: { finca: IdNivel; gesto: Cara; extra?: HTMLElement; /** Su grabación. */ voz?: string } | null = null) {
    this.alSalir = salir; callarAbuelo();
    const caja = crear('section', 'panel'), ul = crear('ul'), pie = crear('div', 'pie');
    caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', titulo);
    for (const t of lista) { const li = crear('li'); li.textContent = t; ul.append(li); }
    for (const [t, hacer] of botones) { const b = crear('button', '', t); b.onclick = () => { this.cartel.hidden = true; this.detras(false); callarAbuelo(); hacer(); }; pie.append(b); }
    if (abuelo) { caja.classList.add('del-abuelo'); caja.append(crear('div', '', escena(abuelo.finca, abuelo.gesto))); if (abuelo.voz && hayVoz(abuelo.voz) && volumenDe('efectos')) caja.append(this.botonVoz(abuelo.voz)); }
    // Aquí llegan nombres escritos por quien juega o traídos en una copia: van como texto, nunca como HTML.
    const h = crear('h2'), q = crear('p'); h.textContent = titulo; q.textContent = texto;
    caja.append(h, q, ...(abuelo?.extra ? [abuelo.extra] : []), ul, pie);
    caja.setAttribute('aria-modal', 'true');
    this.cartel.replaceChildren(caja); this.cartel.hidden = false;
    this.detras(true);
    pie.querySelector('button')!.focus();
  }
  /** El abuelo lee su carta. El botón lo calla y así se queda en las siguientes, hasta que se le vuelva a pedir. */
  private botonVoz(id: string) {
    const b = crear('button', 'voz'), pinta = () => { const si = hablando(); b.classList.toggle('habla', si); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${si ? '<path class="onda" d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.6a7.6 7.6 0 0 1 0 10.8"/>' : ''}</svg>`; b.append(crear('span', '', si ? 'Callar' : 'Oír')); b.setAttribute('aria-label', si ? 'Callar al abuelo' : 'Oír al abuelo'); };
    b.type = 'button';
    b.onclick = () => { if (hablando()) { if (recienDespierto()) return; this.sinVoz = true; callarAbuelo(); return; } this.sinVoz = false; despertar(); hablar(id, pinta); };
    if (!this.sinVoz) hablar(id, pinta); pinta(); return b;
  }
  private sinVoz = false;
  /** Lo que queda detrás del cartel no se puede enfocar ni oprimir. */
  private detras(si: boolean) { for (const e of this.cartel.parentElement!.children) if (e !== this.cartel) (e as HTMLElement).inert = si; }

  /** La partida guardada no abrió. `apartar` la deja a un lado y vuelve a guardar; es null si no se pudo ni leer. */
  avisarMudanza() { this.mostrarCartel('La casa principal tiene patio', 'Ahora puedes entrar y ver tus mejoras, y arreglarla por fuera. Lo que construiste sigue en su sitio; si algo quedaba donde va el patio, te lo devolvimos en monedas.', [], [['Entrar a la casa', () => this.abrirFinca()], ['Seguir en la finca', () => {}]]); }
  avisarDanada(apartar: (() => boolean) | null, seguir: () => void) {
    if (!apartar) return this.mostrarCartel('No se puede guardar', 'El navegador no deja leer las partidas guardadas. Puedes jugar, pero lo que hagas se pierde al salir.', [], [['Jugar sin guardar', seguir]]);
    this.mostrarCartel('No se pudo abrir tu partida', 'No la borramos: sigue en este navegador. Puedes empezar esta finca de nuevo, y la dañada queda aparte, o jugar sin guardar y dejarla donde está.', ['Las otras fincas no cambian'], [
      ['Empezar de nuevo', () => { if (apartar()) seguir(); else this.mostrarCartel('No se pudo apartar la partida', 'El navegador no tiene espacio. La partida dañada sigue ahí, pero lo que hagas ahora no se guarda.', [], [['Jugar sin guardar', seguir]]); }],
      ['Jugar sin guardar', seguir],
    ]);
  }

  /** El abuelo cuenta una carta tras otra. `Saltar` va directo a lo que sigue. */
  private leer(cartas: readonly { finca: IdNivel; carta: Carta }[], luego: () => void, i = 0) {
    const c = cartas[i];
    if (!c) return luego();
    const { nombre } = historia(), seguir = () => this.leer(cartas, luego, i + 1);
    let extra: HTMLElement | undefined, anotar = () => {};
    if (c.carta.pregunta) {
      const campo = crear('label', 'nombre-finca', '<span>Tu nombre o apodo</span>'), n = crear('input');
      n.maxLength = LARGO_PERSONA; n.autocomplete = 'off'; n.spellcheck = false; n.enterKeyHint = 'done'; n.value = nombre;
      anotar = () => anotarHistoria({ nombre: limpiarPersona(n.value) });
      n.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.cartel.querySelector<HTMLButtonElement>('.pie button')?.click(); } };
      campo.append(n); extra = campo;
    }
    this.mostrarCartel(conNombre(c.carta.titulo, nombre), conNombre(c.carta.texto, nombre), [], [['Seguir', () => { anotar(); seguir(); }], ...(cartas.length > 1 && i < cartas.length - 1 ? [['Saltar', () => { anotar(); luego(); }] as [string, () => void]] : [])], undefined, { finca: c.finca, gesto: c.carta.gesto, extra, voz: vozDe(c.finca, c.carta) });
  }
  /** Al llegar por primera vez a una finca de la historia. */
  estrenar() {
    const { id } = this.mundo.nivel!;
    if (id === 'valle' && vieneDeEscuela()) return this.presentar(); // La marca se borra al volver a abrir una finca ya empezada: así aguanta una recarga.
    // Sin dónde guardar no se puede ir y volver de la escuelita.
    this.leer(HISTORIA[id].llega.map((carta) => ({ finca: id, carta })), () => (id === 'valle' && !sinGuardado ? this.ofrecerEscuela() : this.presentar()));
  }
  /** Antes de la primera finca: a quien nunca ha jugado algo así se le enseña paso a paso. */
  /** Al desbloquear un café especial, el abuelo ofrece mostrar cómo se hace. */
  private invitarAClase(id: IdClase) {
    const c = CLASES[id], ruta = crear('div', 'ruta-clase');
    c.camino.forEach((t, i) => { if (i) ruta.append(crear('i', '', '›')); const d = crear('div'); d.append(this.dibujo(t), crear('span', '', EDIFICIOS[t].corto ?? EDIFICIOS[t].nombre)); ruta.append(d); });
    this.mostrarCartel(`¡Ya puedes hacer ${c.nombre.toLowerCase()}!`, c.invita, [], [['Sí, muéstrame', () => this.accionesFinca.clase(id)], ['Ahora no', () => this.destello('Cuando quieras, la clase está en Ajustes')]], 1, { finca: this.mundo.nivel?.id ?? 'huila', gesto: 'saluda', extra: ruta, voz: vozDeFrase(c.invita) });
  }
  private ofrecerEscuela() {
    const { datos } = this.accionesFinca;
    this.mostrarCartel('¿Te enseño a jugar?', 'Son tres minutos, paso a paso y sin afán: sembrar, lavar el café y venderlo.\n\nLo que armes queda en tu finca, así que ya vas adelantando.', [], [['Sí, enséñame', () => { datos.aceptar(); this.accionesFinca.escuela(); }], ['Ya sé jugar', () => { datos.aceptar(); this.presentar(); }]], 1, { finca: 'valle', gesto: 'saluda' });
    this.notaTerminos('Al seguir', () => this.ofrecerEscuela());
  }
  private notaTerminos(cuando: string, volver: () => void) {
    if (!this.accionesFinca.datos.falta) return;
    const nota = crear('p', 'terminos', `${cuando} aceptas los términos: recogemos datos anónimos de cómo juegas para mejorar el juego. `), ver = crear('button', '', 'Leer los términos');
    ver.onclick = () => this.verTerminos(volver); nota.append(ver);
    this.cartel.querySelector('.pie')!.before(nota);
  }
  presentar(boton = 'Empezar') {
    const n = this.mundo.nivel!, trae = n !== NIVELES[0];
    this.mostrarCartel(`${NIVELES.indexOf(n) + 1}. ${n.nombre}`, n.cuento, [`Arrancas con ${numero(n.monedas)} monedas`, ...(trae ? ['Ya sabes todo lo que aprendiste en las otras fincas'] : []), ...(n.adentro ? ['Aquí ya se mejoran las máquinas, y la casa por dentro'] : []), `Aquí aprendes: ${n.ensena.map((id) => (CORTO[id] ?? MEJORAS.find((x) => x.id === id)!.nombre).replace('Reactor', 'Biorreactor')).join(', ')}`], [[boton, () => this.accionesFinca.datos.aceptar()]]);
    this.notaTerminos(`Al oprimir «${boton}»`, () => this.presentar(boton));
  }
  /** Quien ya venía jugando los acepta aquí; quien llega nuevo, en «Empezar». */
  avisarTerminos() {
    const { datos } = this.accionesFinca;
    if (datos.falta) this.mostrarCartel('Antes de seguir', 'Al jugar aceptas los términos. Recogemos datos anónimos de cómo juegas para mejorar el juego.', [], [['Aceptar y jugar', () => datos.aceptar()], ['Leer los términos', () => this.verTerminos(() => this.avisarTerminos())]]);
  }
  private verTerminos(luego: () => void = () => {}) {
    this.mostrarCartel('Términos del juego', 'Tintorio es un juego gratis. Al jugar aceptas esto:', [
      'Qué recogemos: pasos y metas, tiempo de juego, qué construyes, vendes y mejoras, monedas, qué botones usas, tus opiniones sobre el juego y los errores',
      'También: cuántas veces vienes, desde qué sitio llegaste, versión, tamaño de pantalla y qué tan fluido va el juego',
      'Para qué: saber dónde la gente se enreda o se aburre, y mejorar el juego',
      'Qué no: tu nombre, el de tu finca, tu correo ni tu ubicación. No guardamos tu dirección de internet (IP)',
      'Este navegador se reconoce por un número al azar. «Borrar todas las fincas» también borra ese número de aquí',
      'Quién los guarda: PostHog, un servicio de estadísticas en Estados Unidos',
      'Es parte de jugar y no se puede apagar. Si no estás de acuerdo, no sigas jugando',
      'Tus fincas viven solo en tu navegador y se pueden perder. Guarda una copia desde Ajustes',
      'El juego se ofrece como está y puede cambiar. Si cambian estos términos, te los volvemos a mostrar',
      'Última actualización: 29 de diciembre de 2026',
    ], [['Volver', luego]]);
  }
  /** Formulario sencillo que abre un issue nuevo en GitHub con el texto y los datos del juego. */
  private reportar() {
    this.alSalir = 1; callarAbuelo();
    const caja = crear('section', 'panel reporte'), h = crear('h2', '', 'Reportar un bug o sugerencia');
    caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', 'Reportar un bug o sugerencia'); caja.setAttribute('aria-modal', 'true');
    const explica = crear('p', '', 'Cuenta qué pasó o qué se te ocurre. Lo envío a GitHub como un issue; no necesitas cuenta. El issue queda público: no pongas datos personales.');
    const tipos = crear('div', 'tipos'); tipos.setAttribute('role', 'group'); tipos.setAttribute('aria-label', 'Tipo de reporte');
    let tipo: TipoReporte = 'bug';
    const botonTipo = (cual: TipoReporte, nombre: string) => {
      const b = crear('button', '', nombre); b.type = 'button'; b.setAttribute('aria-pressed', String(cual === tipo));
      b.onclick = () => { tipo = cual; for (const x of tipos.children) x.setAttribute('aria-pressed', String(x === b)); };
      return b;
    };
    tipos.append(botonTipo('bug', 'Es un bug'), botonTipo('sugerencia', 'Es una sugerencia'));
    const campo = crear('label', 'campo-reporte'), texto = crear('textarea');
    texto.rows = 6; texto.maxLength = 2000; texto.placeholder = 'Si es un bug, cuéntame qué estabas haciendo y qué pasó. Si es una sugerencia, ¿qué te gustaría?';
    campo.append(crear('span', '', 'Cuéntame'), texto);
    const error = crear('p', 'error-reporte'); error.hidden = true;
    const pie = crear('div', 'pie'), enviar = crear('button', '', 'Enviar reporte'), cancelar = crear('button', '', 'Cancelar');
    let enviando = false;
    enviar.disabled = true;
    const cerrar = () => { this.cartel.hidden = true; this.detras(false); callarAbuelo(); };
    texto.oninput = () => { enviar.disabled = enviando || !texto.value.trim(); if (!error.hidden) { error.hidden = true; error.textContent = ''; } };
    enviar.onclick = async () => {
      if (enviando || !texto.value.trim()) return;
      enviando = true; enviar.disabled = true; enviar.textContent = 'Enviando…'; error.hidden = true;
      const lugar = this.mundo.nivel ? this.mundo.nivel.nombre : this.mundo.mapa.libre ? 'Mapa libre' : 'Juego libre';
      try {
        const r = await enviarReporte(tipo, texto.value, { lugar, pantalla: `${innerWidth} × ${innerHeight}`, tactil: matchMedia('(pointer: coarse)').matches });
        cerrar();
        this.mostrarCartel('¡Gracias!', `Tu reporte quedó como el issue #${r.numero} en GitHub.`, [], [['Ver en GitHub', () => window.open(r.url, '_blank', 'noopener,noreferrer')], ['Cerrar', () => {}]]);
      } catch (e) {
        enviando = false; enviar.disabled = false; enviar.textContent = 'Enviar reporte';
        error.textContent = e instanceof Error ? e.message : 'No se pudo enviar el reporte. Intenta otra vez.'; error.hidden = false;
      }
    };
    cancelar.onclick = cerrar;
    pie.append(enviar, cancelar); caja.append(h, explica, tipos, campo, error, pie);
    this.cartel.replaceChildren(caja); this.cartel.hidden = false; this.detras(true);
    texto.focus();
  }

  /** Lo más útil para mejorar: qué le pareció. Solo en la versión pública. */
  private opinar(luego: () => void) {
    if (!this.accionesFinca.datos.comparte) return luego();
    const di = (t: string, que: string): [string, () => void] => [t, () => { this.accionesFinca.opinar(que); luego(); }];
    this.mostrarCartel(`¿Qué tal estuvo ${this.mundo.nivel!.nombre}?`, 'Tu respuesta es anónima y nos ayuda a mejorar.', [], [di('Me encantó', 'encantó'), di('Estuvo bien', 'bien'), di('Me aburrió', 'aburrió'), ['Prefiero no decir', luego]]);
  }

  /** Lo que hizo la finca mientras se jugaba en otra. */
  contarAusencia(minutos: number, gano: number) { this.destello(gano > 0 ? `En ${minutos} min que no estuviste, la finca ganó ${numero(gano)} monedas` : `La finca trabajó ${minutos} min sin ti`, true); }

  private celebrar() {
    const n = this.mundo.nivel!, otra = siguienteNivel(n), { logra } = HISTORIA[n.id], { nombre } = historia(), abuelo = { finca: n.id, gesto: logra.gesto, voz: vozDe(n.id, logra) };
    const cuentas = [`Costales y cajas vendidos: ${numero(costalesVendidos(this.mundo))}`, `Trabajadores: ${numero([...this.mundo.recibos].reduce((a, r) => a + r.recolectores.length, 0))}`], titulo = conNombre(logra.titulo, nombre), texto = conNombre(logra.texto, nombre);
    if (!otra) return libreAbierto() ? this.mostrarCartel(titulo, texto, ['Completaste las cuatro fincas', '¡Se abrieron los mapas libres! Arma el tuyo como quieras', ...cuentas], [['Crear mi mapa libre', () => { this.abrirPanel('viajes'); this.armarLibre(); }], ['Seguir jugando', () => {}]], undefined, abuelo) : this.mostrarCartel(titulo, texto, cuentas, [['Seguir jugando', () => {}]], undefined, abuelo);
    if (abierta(otra)) return this.mostrarCartel(titulo, texto, cuentas, [[`Ir ${aDonde(otra)}`, () => this.accionesFinca.viajar(`historia-${otra.id}`)], ['Quedarme un rato', () => {}]], undefined, abuelo);
    const falta = otra.vale - this.mundo.monedas, lista = [...cuentas, `La finca ${deDonde(otra)} vale ${numero(otra.vale)} monedas${falta > 0 ? `. Te faltan ${numero(falta)}: cuando las juntes, cómprala desde las metas o el mapa` : ''}`, 'Esta queda tuya y sigue trabajando'];
    this.mostrarCartel(titulo, texto, lista, falta > 0 ? [['Seguir aquí', () => {}]] : [[`Comprarla por ${numero(otra.vale)}`, () => this.comprarFinca(otra)], ['Quedarme un rato', () => {}]], undefined, abuelo);
  }
  private comprarFinca(n: Nivel) { if (this.accionesFinca.comprarFinca(n)) this.accionesFinca.viajar(`historia-${n.id}`); else this.abrirPanel('viajes'); }

  private crearArbol() {
    // Lo que se aprende en otra finca no se muestra. En el computador va acostado, para que quepa sin deslizar.
    const parado = ARBOL_PARADO(), visibles = MEJORAS.filter((x) => this.mundo.permite(x.id));
    this.arbol.dataset.lado = String(parado); this.arbol.replaceChildren(); this.nodos.clear(); this.ramas.clear();
    const ramas = 5, pasos = Math.max(...visibles.map((x) => ARBOL[x.id][1])) + 1, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', parado ? `0 0 ${ramas * 100} ${pasos * 100}` : `0 0 ${pasos * 100} ${ramas * 100}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    const raiz = crear('div', 'raiz'), sitio = (rama: number, paso: number) => (parado ? `${paso + 1} / ${rama + 1}` : `${rama + 1} / ${paso + 1}`);
    raiz.append(this.dibujo('casa'), crear('span', '', 'Tu finca'));
    raiz.style.gridArea = sitio(2, 0);
    this.arbol.append(svg, raiz);
    this.arbol.style.setProperty('--pasos', String(pasos)); this.tienda.style.setProperty('--pasos', String(pasos));
    for (const x of visibles) {
      const [c, f] = ARBOL[x.id], padres = requisitos(x), lineas: SVGPathElement[] = [];
      for (const p of (padres.length ? padres : [null])) {
        const [pc, pf] = p ? ARBOL[p] : [2, 0];
        const linea = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        // De la mitad de una casilla a la mitad de la otra, con el quiebre en el borde: los botones tapan las puntas.
        const [r0, p0, r1, p1] = [pc * 100 + 50, pf * 100 + 50, c * 100 + 50, f * 100 + 50], medio = f * 100;
        linea.setAttribute('d', parado ? `M${r0} ${p0}V${medio}H${r1}V${p1}` : `M${p0} ${r0}H${medio}V${r1}H${p1}`);
        svg.append(linea); lineas.push(linea);
      }
      this.ramas.set(x.id, lineas);
      const b = crear('button', 'nodo'), t = x.abre[0];
      b.append(t && !(t in SIEMBRA) ? this.dibujo(t) : this.grano(x.id === 'caturra' || x.id === 'sl28' || x.id === 'geisha' ? `mata-${x.id}-maduro` as TipoObjeto : x.id === 'honey' ? 'secoHoney' : 'secoNatural'), crear('span', '', CORTO[x.id] ?? x.nombre), crear('small'));
      b.style.gridArea = sitio(c, f); b.classList.toggle('largo', (CORTO[x.id] ?? x.nombre).length > 10);
      b.dataset.id = x.id;
      b.onclick = () => { this.verMejora(x); b.blur(); };
      this.nodos.set(x.id, b); this.arbol.append(b);
    }
  }

  /** Muestra abajo qué hace una mejora y el botón para comprarla. */
  private verMejora(x: Mejora | undefined) {
    this.ofrecida = x;
    const boton = crear('button', 'comprar');
    this.detalle.replaceChildren(...(x ? [crear('strong', '', x.nombre), crear('p', '', x.efecto), boton] : [crear('p', '', this.mundo.nivel && siguienteNivel(this.mundo.nivel) ? `Ya sabes todo lo de aquí. Lo demás se aprende ${siguienteNivel(this.mundo.nivel)!.donde}.` : 'Ya tienes todas las mejoras.')]));
    if (x) boton.onclick = () => this.comprar(x.id);
    const c = x && claseDe(x.id); if (c && this.mundo.mejoras.has(c)) { const b = crear('button', 'ver-clase', 'Ver cómo se hace'); b.onclick = () => this.accionesFinca.clase(c); this.detalle.append(b); }
    this.revisarPrecios();
  }

  /** Rehace el menú y la tienda cuando cambia lo que se tiene. */
  private revisarMejoras() {
    const m = this.mundo;
    if (m.monedas !== this.monedas) {
      if (m.monedas > this.monedas && !m.sinFondo) { this.entra.textContent = `+${numero(m.monedas - this.monedas)}`; this.entra.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none', offset: 0.12 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], 1500); this.saldo.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], 260); }
      this.monedas = m.monedas;
    }
    this.saldo.textContent = m.sinFondo ? 'Sin fin' : numero(m.monedas);
    this.revisarPlano();
    const sigue = this.paraLaMeta();
    this.botonMonedas.classList.toggle('alcanza', (sigue ? [sigue] : m.ofertas()).some((o) => o.precio <= m.monedas));
    if (this.compradas !== m.mejoras.size) {
      const ultima = this.compradas >= 0 ? MEJORAS.find((x) => x.id === [...m.mejoras].at(-1)) : undefined;
      this.compradas = m.mejoras.size;
      for (const [g, b] of this.pestanas) b.classList.toggle('cerrada', this.porAprender(g));
      if (ultima) {
        const g = ORDEN.find((x) => this.usa(x) && GRUPOS[x].mejoras?.includes(ultima.id)), foco = ultima.abre[0];
        this.verGrupo(g ?? (foco ? this.pestanaDe(foco) : this.grupo));
      } else this.verGrupo(this.grupo);
      if (ultima) { this.destello(`Ya tienes: ${ultima.abre.filter((t) => m.existe(t) && !(t in SIEMBRA)).map((t) => EDIFICIOS[t].nombre).join(', ') || ultima.nombre}`, true); if (!this.tienda.hidden) this.nodos.get(ultima.id)?.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], 320); }
      for (const t of this.costos.keys()) this.botones.get(t)!.classList.toggle('cerrada', !m.disponible(t));
      const productos = new Set<TipoObjeto>(['cereza', 'cereza_caturra', 'cereza_sl28', 'cereza_geisha']);
      for (const t of Object.keys(RECETAS) as (keyof typeof RECETAS)[]) if (m.disponible(t)) for (const r of RECETAS[t]) if (!m.sabe(r)) continue; else if (Object.keys(r.entra).every((x) => productos.has(x as TipoObjeto)) || !esEmpaque(t)) for (const x of Object.keys(r.sale)) productos.add(x as TipoObjeto);
      if (m.disponible('tienda') && m.permite('geisha')) productos.add('fertilizante');
      // Solo se ofrecen las variedades compradas.
      const tiene = (v: Variedad | null | undefined) => !v || !VARIEDADES[v].mejora || m.mejoras.has(VARIEDADES[v].mejora);
      this.productos = new Set([...productos].filter((t) => tiene(VARIEDAD_DE[t])));
      for (const v of FINAS) if (tiene(v)) this.productos.add(`cereza_${v}`);
      for (const [v, b] of this.variedades) b.hidden = !tiene(v);
      this.filaVariedades.hidden = !FINAS.some(tiene);
      this.verVariedad(this.variedad);
    }
    if (!this.tienda.hidden) this.revisarPrecios();
  }

  /** Pone al día el precio de cada pieza del menú. */
  private revisarCostos() {
    const m = this.mundo;
    for (const [t, c] of this.costos) {
      // Bloqueada, solo un candado: con el precio de construir o el de desbloquear encima se confundían. En el plano sí cuenta el de construir.
      const cerrada = !this.enPlano && !m.disponible(t), n = m.precioMenu(t), nv = cerrada ? 0 : Math.min(m.nace[t] ?? 0, m.topePiezas), b = this.botones.get(t)!, texto = cerrada ? '' : n ? numero(n) : Number.isFinite(m.porRegalar(t)) ? `${m.porRegalar(t)}× gratis` : 'Gratis';
      if (b.dataset.nv !== String(nv)) {
        // El menú muestra la pieza como va a quedar.
        const antes = b.dataset.nv; b.dataset.nv = String(nv); b.querySelector('.nv')!.textContent = nv ? `Nv ${nv + 1}` : '';
        if ((nv || antes) && !EDIFICIOS[t].gira) b.querySelector('canvas')!.replaceWith(this.iconoNivel(t, nv));
      }
      c.classList.toggle('bloqueado', cerrada);
      if (c.lastElementChild!.textContent !== texto) c.lastElementChild!.textContent = texto;
      c.classList.toggle('regalo', !n && !cerrada); c.classList.toggle('caro', n > m.monedas && m.disponible(t));
    }
  }

  /** La Tienda más cercana a una pieza. */
  tiendaDe({ x, y }: { x: number; y: number }) { return [...this.mundo.tiendas].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null; }
  /** Cultivos para escoger en un campo, o a quién venderle en un despacho. */
  private mostrarOpciones(e: Entidad | null, campo: Campo | null) {
    const m = this.mundo, lote = esLote(e) ? e : null, cultivo = lote ?? (e ? null : campo), muelle = e?.tipo === 'muelle' ? e : null, cofer = e?.tipo === 'cofermentador' ? e : null, tienda = e?.tipo === 'tienda' ? e : cofer ? this.tiendaDe(cofer) : null;
    const recibo = e?.tipo === 'recibo' ? e : null, cerca = recibo ? variedadesCerca(m, recibo) : [], filtraRecibo = !!recibo && cerca.length > 1;
    this.opcionesPieza.hidden = !cultivo && !muelle && !tienda && !esBrazo(e) && !filtraRecibo;
    if (e && esBanda(e) && (e.tipo === 'divisor' || e.tipo === 'filtro')) {
      // Se escoge entre las salidas que tiene puestas. En un filtro, además, por cuál de las tres va el producto.
      const filtra = e.tipo === 'filtro', aparta = e.aparta ?? 0, rumbo = (g: Giro) => ['la derecha', 'abajo', 'la izquierda', 'arriba'][girar(e.dir, g)]!;
      const hay = ([0, 1, 3] as Giro[]).filter((g) => (!filtra || g !== aparta) && (e.primero === g || e.salidas.some((s) => s.dir === girar(e.dir, g))));
      const reparte = hay.length > 1 && (!filtra || !!e.filtro);
      this.opcionesPieza.hidden = !filtra && !reparte;
      const cual = `p${e.id} ${e.primero ?? ''} ${aparta} ${e.dir} ${hay.join()} ${reparte}`;
      if (cual === this.opcionesDe) return;
      this.opcionesDe = cual;
      const flecha = (g: Giro) => { const b = crear('button', 'rumbo', trazos('M4 12h15M13 6l6 6-6 6', 3)); b.style.setProperty('--gira', `${girar(e.dir, g) * 90}deg`); return b; };
      const salida = crear('div', 'cuantas');
      if (filtra) {
        salida.append(crear('h3', '', 'Lo escogido sale'));
        for (const g of [3, 0, 1] as Giro[]) {
          const b = flecha(g); b.title = `Lo escogido sale hacia ${rumbo(g)}`; b.setAttribute('aria-label', b.title);
          b.setAttribute('aria-pressed', String(aparta === g)); b.onclick = () => { this.apartarPor(g); b.blur(); }; salida.append(b);
        }
      }
      const fila = crear('div', 'cuantas'); fila.append(crear('h3', '', filtra ? 'Lo demás, primero' : 'Primero'));
      for (const g of [null, ...hay]) {
        const b = g === null ? crear('button', '', 'Parejo') : flecha(g), a = g === null ? '' : rumbo(g);
        b.title = g === null ? 'Reparte por igual' : `Llena primero hacia ${a}; lo que no quepa va por las otras`; b.setAttribute('aria-label', g === null ? 'Parejo' : `Primero hacia ${a}`);
        b.setAttribute('aria-pressed', String((filtra && e.primero === aparta ? null : e.primero ?? null) === g)); b.onclick = () => { this.priorizar(g); b.blur(); }; fila.append(b);
      }
      this.opcionesPieza.replaceChildren(...(filtra ? [salida] : []), ...(reparte ? [fila] : []));
      return;
    }
    if (esBrazo(e)) {
      const dobla = e.dobla ?? 0, cual = `b${e.id} ${!!e.exceso} ${dobla} ${e.dir}`;
      if (cual === this.opcionesDe) return;
      this.opcionesDe = cual;
      const fila = crear('div', 'cuantas'); fila.append(crear('h3', '', 'Saca'));
      for (const [si, dice, ayuda] of [[false, 'Siempre', 'Apenas haya algo que llevar'], [true, 'Solo lo que sobre', 'Espera a que se llene de donde toma']] as const) { const b = crear('button', '', dice); b.title = ayuda; b.setAttribute('aria-pressed', String(!!e.exceso === si)); b.onclick = () => { this.soloExceso(si); b.blur(); }; fila.append(b); }
      const sale = crear('div', 'cuantas'); sale.append(crear('h3', '', 'Entrega'));
      for (const g of [3, 0, 1] as Giro[]) {
        const b = crear('button', 'rumbo', trazos(g ? 'M4 18h9V6M8 11l5-5 5 5' : 'M4 12h15M13 6l6 6-6 6', 3)), por = ['la derecha', 'abajo', 'la izquierda', 'arriba'][girar(e.dir, g)]!;
        // La esquina está dibujada subiendo: hacia el otro lado, en espejo.
        b.style.setProperty('--gira', `${e.dir * 90}deg`); if (g === 1) b.style.setProperty('--espejo', '-1');
        b.title = g ? `Dobla y entrega hacia ${por}` : `Entrega derecho, hacia ${por}`; b.setAttribute('aria-label', b.title);
        b.setAttribute('aria-pressed', String(dobla === g)); b.onclick = () => { this.doblar(g); b.blur(); }; sale.append(b);
      }
      this.opcionesPieza.replaceChildren(sale, fila);
      return;
    }
    if (recibo && filtraRecibo) {
      // Solo aparece cuando hay más de una variedad cerca. Escoger una o varias; «Todas» limpia el filtro.
      const sel = (recibo.recibe ?? []).filter((v) => cerca.includes(v));
      const activa = sel.length === 0 || sel.length >= cerca.length ? null : sel;
      const cual = `r${recibo.id} ${cerca.join()} ${sel.join()}`;
      if (cual === this.opcionesDe) return;
      this.opcionesDe = cual;
      const boton = (nombre: string, v: Variedad | null, puesta: boolean) => {
        const b = crear('button');
        if (v) { const punto = crear('i', 'punto'); punto.style.background = COLOR_CEREZA[v]; b.append(punto); }
        b.append(crear('span', '', nombre)); b.setAttribute('aria-pressed', String(puesta));
        b.onclick = () => {
          let vs: Variedad[] | null;
          if (!v) vs = null;
          else { const antes = activa ?? [], luego = antes.includes(v) ? antes.filter((x) => x !== v) : [...antes, v]; vs = !luego.length || luego.length >= cerca.length ? null : luego; }
          this.recibir(recibo, vs); b.blur();
        };
        return b;
      };
      const chips = crear('div', 'cerezas');
      chips.append(boton('Todas', null, !activa), ...cerca.map((v) => boton(VARIEDADES[v].nombre, v, !!activa?.includes(v))));
      this.opcionesPieza.replaceChildren(crear('h3', '', 'Qué cereza recibe'), chips);
      return;
    }
    if (!cultivo && !muelle && !tienda) { this.opcionesDe = ''; return; }
    const actual = lote ? SIEMBRA[lote.tipo] : cultivo ? (cultivo as Campo).variedad : null, fama = m.fama();
    const cual = tienda ? `t${tienda.id} ${tienda.pide} ${tienda.nivel.ritmo} ${!!cofer}` : muelle ? `v${muelle.id} ${muelle.comprador} ${Math.min(fama, 99)} ${this.vendibles().map((t) => `${t}${this.atienden().map((c) => m.precioDeVenta(c, t))}`).join()}` : `c${cultivo!.tipo}${cultivo!.id} ${actual} ${cultivo!.pagado} ${m.mejoras.size} ${m.campos.some((c) => c.variedad)}`;
    if (cual !== this.opcionesDe) {
      this.opcionesDe = cual;
      const fila = (dibujo: HTMLCanvasElement | null, nombre: string, dice: string, lado: string, puesta: boolean, precio: number, hacer: () => void) => {
        const b = crear('button'), textos = crear('span');
        textos.append(crear('strong', '', nombre), crear('small', '', dice));
        if (dibujo) b.append(dibujo);
        b.append(textos, crear('span', 'precio', lado));
        b.setAttribute('aria-pressed', String(puesta)); b.dataset.precio = String(precio);
        b.onclick = () => { hacer(); b.blur(); };
        return b;
      };
      const falta = (t: Insumo) => this.destello(`${NOMBRE_OBJETO[t]}: sube la Tienda a ${CADENAS[INSUMOS[t].nivel]!.nombre}, nivel ${INSUMOS[t].nivel + 1}`);
      if (cofer && tienda) this.opcionesPieza.replaceChildren(crear('h3', '', 'Fermentar con'), ...(['naranja', 'maracuya', 'lulo'] as const).map((t) => fila(this.grano(t), NOMBRE_OBJETO[t], INSUMOS[t].dice, tienda.pide === t ? '✓' : surte(tienda, t) ? `${INSUMOS[t].precio}/kg` : CADENAS[INSUMOS[t].nivel]!.nombre, tienda.pide === t, -Infinity, () => (surte(tienda, t) ? this.pedir(t) : falta(t)))), crear('p', 'pie', 'Cambia lo que pide la Tienda más cercana. La fruta que ya llegó se gasta primero.'));
      else if (tienda) {
        const que = crear('div', 'pedidos');
        for (const t of [...(Object.keys(INSUMOS) as Insumo[]).filter((x) => x !== 'fertilizante' || m.permite('geisha')), null]) {
          const b = crear('button');
          if (t) b.append(this.grano(t), crear('strong', '', NOMBRE_OBJETO[t]), crear('small', '', surte(tienda, t) ? `${INSUMOS[t].precio}/kg` : CADENAS[INSUMOS[t].nivel]!.nombre)); else b.append(crear('strong', '', 'Cerrar'), crear('small', '', 'No pide nada'));
          b.setAttribute('aria-pressed', String(tienda.pide === t)); b.classList.toggle('falta', !!t && !surte(tienda, t)); if (!t) b.classList.add('cierra'); b.onclick = () => { if (!t || surte(tienda, t)) this.pedir(t); else falta(t); b.blur(); }; que.append(b);
        }
        this.opcionesPieza.replaceChildren(crear('h3', '', `Qué traer de ${cadenaDe(tienda).nombre}`), que, crear('p', 'pie', tienda.pide ? INSUMOS[tienda.pide].dice : 'Está cerrada. Lo que ya trajo se queda.'));
      }
      else if (muelle) this.opcionesPieza.replaceChildren(...this.tablaPrecios(muelle.comprador));
      else {
        const lotes = Object.keys(SIEMBRA) as TipoLote[];
        const botones = (Object.keys(VARIEDADES) as Variedad[]).filter((v) => !VARIEDADES[v].mejora || m.permite(VARIEDADES[v].mejora)).map((v) => {
          const f = VARIEDADES[v], tiene = !f.mejora || m.mejoras.has(f.mejora), costo = (lote ? COSTO[lotes.find((t) => SIEMBRA[t] === v)!] : m.costoSiembra(campo!, v)) - cultivo!.pagado;
          const da = lote ? 60 * TPS / LOTE.ticksPorKilo * f.rinde * m.rinde() : daria(campo!, v, m);
          const b = fila(this.grano(`mata-${v}-maduro` as TipoObjeto), f.nombre, `${decimal(da)} kg/min · el costal de cereza a ${numero(PRECIO[deVariedad('costalCereza', v) as TipoCostal])} · ${f.roya ? 'le da roya' : 'sin roya'}${PIDE[v] ? ` · ${PIDE[v]}` : ''}`, v === actual ? '✓' : !tiene ? 'Ver en Mejoras' : costo > 0 ? numero(costo) : costo ? `+${numero(-costo)}` : 'Gratis', v === actual, v === actual || !tiene ? -Infinity : costo,
            () => { if (v === actual) return; if (tiene) this.sembrar(v); else this.abrirTienda(true, MEJORAS.find((x) => x.id === f.mejora)); });
          b.classList.toggle('cerrada', !tiene);
          return b;
        });
        const pie = crear('div', 'pie');
        if (actual) {
          if (!lote) { const r = crear('button', '', 'Reiniciar cultivo'); r.title = 'Matas nuevas y sin roya: vuelven a crecer desde cero'; r.onclick = () => { this.sembrar(actual); r.blur(); }; pie.append(r); }
          const q = crear('button', '', `Arrancar${cultivo!.pagado ? ` · +${numero(cultivo!.pagado)}` : ''}`); q.onclick = () => { this.arrancar(); q.blur(); }; pie.append(q);
        }
        this.opcionesPieza.replaceChildren(crear('h3', '', actual ? 'Cambiar cultivo' : 'Escoge qué sembrar'), ...botones, pie);
      }
    }
    for (const b of this.opcionesPieza.querySelectorAll<HTMLButtonElement>('[data-precio]')) b.disabled = Number(b.dataset.precio) > m.monedas;
  }

  /** Botones para mejorar la pieza abierta. */
  /** Se mejoran de una vez todas las del mismo tipo que van en el mismo nivel. */
  private enTodas = false;
  /** Las bandas se mejoran por líneas, salvo que se pida una sola. */
  private enLinea = true;
  private mostrarMejoras(e: Entidad | null) {
    // Donde no se mejora ninguna pieza, ni se menciona.
    const pistas = e && this.mundo.topePiezas ? pistasDe(e.tipo) : [];
    this.mejorasPieza.hidden = !pistas.length;
    if (!e || !pistas.length) { this.mejorasDe = ''; return; }
    const banda = esBanda(e), hermanas = this.mundo.hermanas(e).length, todas = (banda ? this.enLinea : this.enTodas) && hermanas > 1, van = (p: Pista) => this.mundo.suben(e, p, todas).length;
    const cual = `${e.id} ${todas} ${hermanas > 1} ${pistas.map((p) => `${e.nivel[p] ?? 0}x${van(p)}`).join()}`;
    if (cual !== this.mejorasDe) {
      this.mejorasDe = cual;
      const titulo = crear('div', 'cuantas');
      titulo.append(crear('h3', '', 'Mejorar'));
      if (hermanas > 1) for (const [si, dice] of [[false, e.tipo === 'garrucha' ? 'Este cable' : 'Esta'], [true, banda ? 'Toda la línea' : 'Las iguales']] as const) {
        const b = crear('button', '', dice);
        b.setAttribute('aria-pressed', String(todas === si));
        b.onclick = () => { if (banda) this.enLinea = si; else this.enTodas = si; this.mostrarMejoras(e); b.blur(); };
        titulo.append(b);
      }
      this.mejorasPieza.replaceChildren(titulo, ...pistas.map((p) => {
        const { nombre: suele } = PISTAS[p], n = e.nivel[p] ?? 0, topada = this.mundo.piezaTopada(e, p), nombre = ETAPAS[e.tipo] ? `${ETAPAS[e.tipo]![n]}${n < 2 && !topada ? ` → ${ETAPAS[e.tipo]![n + 1]![e.tipo === 'tienda' || e.tipo === 'muelle' ? 'toString' : 'toLowerCase']()}` : ''}` : suele, ve = (k: number) => (p === 'paso' ? `${mueve(e.tipo as TipoBanda | TipoBrazo, k)}/min` : verNivel(e.tipo, p, k)), uno = this.mundo.precioMejora(e, p), precio = uno === null ? null : this.mundo.suben(e, p, todas).reduce((a, o) => a + this.mundo.precioMejora(o, p)!, 0), b = crear('button');
        b.append(crear('span', '', todas && uno !== null ? `${nombre} en ${van(p)}` : nombre), crear('strong', '', precio === null ? ve(n) : `${ve(n)} → ${ve(n + 1)}`), crear('span', 'precio', topada ? `Sigue ${NIVELES.find((x) => x.piezas > n)!.donde}` : precio === null ? 'Al máximo' : numero(precio)));
        if (precio !== null) b.lastElementChild!.prepend(this.grano('moneda' as TipoObjeto));
        b.dataset.precio = precio === null ? 'Infinity' : String(precio);
        b.onclick = () => {
          // Después de mejorar en grupo, vuelve a «Esta» para que el siguiente toque no mejore todas sin querer.
          if (todas) { if (banda) this.enLinea = false; else this.enTodas = false; }
          this.mejorar(p, todas); b.blur();
        };
        return b;
      }));
    }
    for (const b of this.mejorasPieza.querySelectorAll<HTMLButtonElement>('[data-precio]')) b.disabled = Number(b.dataset.precio) > this.mundo.monedas;
  }

  private get paraGirar() { return this.tactil ? 'Toca otra vez' : 'Doble clic'; }

  /** Por qué no se puede comprar todavía, o null si se puede. */
  private motivo(x: Mejora): string | null {
    const m = this.mundo, faltan = requisitos(x).filter((p) => !m.mejoras.has(p));
    if (faltan.length) return `${numero(x.precio)} monedas. Primero: ${faltan.map((p) => MEJORAS.find((o) => o.id === p)!.nombre).join(' y ')}`;
    return x.precio > m.monedas ? `${numero(x.precio)} monedas, te faltan ${numero(x.precio - m.monedas)}${this.enCuanto(x.precio - m.monedas)}` : null;
  }

  /** Cuánto se demora en entrar esa plata al ritmo de ahora. */
  private enCuanto(faltan: number) {
    const n = this.mundo.demora(faltan);
    return n === null || n > 120 ? '' : n < 1 ? ' (menos de 1 min)' : ` (unos ${Math.round(n)} min)`;
  }

  private revisarPrecios() {
    const m = this.mundo;
    // Lo que falta comprar para llegar a la que se está mirando.
    const camino = new Set<IdMejora>();
    const agrega = (id: IdMejora) => {
      if (camino.has(id)) return;
      const x = MEJORAS.find((o) => o.id === id);
      if (!x || m.mejoras.has(id)) return;
      camino.add(id);
      for (const p of requisitos(x)) agrega(p);
    };
    if (this.ofrecida && !m.mejoras.has(this.ofrecida.id)) agrega(this.ofrecida.id);
    for (const x of MEJORAS) {
      if (!this.nodos.has(x.id)) continue;
      const tiene = m.mejoras.has(x.id), abierta = requisitos(x).every((p) => m.mejoras.has(p)), b = this.nodos.get(x.id)!;
      const estado = tiene ? 'tiene' : !abierta ? 'lejos' : x.precio <= m.monedas ? 'alcanza' : 'falta';
      if (b.dataset.estado !== estado) { b.dataset.estado = estado; b.lastElementChild!.textContent = tiene ? '✓' : numero(x.precio); b.setAttribute('aria-label', `${x.nombre}, ${tiene ? 'ya la tienes' : `${numero(x.precio)} monedas`}`); for (const rama of this.ramas.get(x.id) ?? []) rama.setAttribute('class', tiene ? 'tiene' : abierta ? 'abierta' : ''); }
      b.setAttribute('aria-pressed', String(x === this.ofrecida));
      b.classList.toggle('camino', camino.has(x.id));
      for (const rama of this.ramas.get(x.id) ?? []) if (rama.classList.contains('camino') !== camino.has(x.id)) { rama.classList.toggle('camino', camino.has(x.id)); if (camino.has(x.id)) rama.parentNode!.append(rama); } // Encima de las demás.
    }
    const x = this.ofrecida, b = this.detalle.querySelector('button');
    if (!x || !b) return;
    const tiene = m.mejoras.has(x.id), no = tiene ? 'Ya la tienes' : this.motivo(x), texto = no ?? `Desbloquear por ${numero(x.precio)}`;
    b.disabled = no !== null;
    if (b.textContent !== texto) b.textContent = texto;
  }

  private verVariedad(v: Variedad) {
    this.variedad = v;
    for (const [k, b] of this.variedades) b.setAttribute('aria-pressed', String(k === v));
    const sale = (t: TipoObjeto) => this.productos.has(t) && [null, v].includes(VARIEDAD_DE[t]), hay = new Set([...this.productos].filter(sale).map(familiaDe));
    if (!hay.has(this.familia)) this.familia = 'lavado';
    for (const [f, b] of this.familias) { b.hidden = !hay.has(f); b.setAttribute('aria-pressed', String(f === this.familia)); }
    this.filaFamilias.hidden = hay.size < 2;
    for (const [f, b] of this.opciones) {
      const todo = f && deTodo(f);
      b.hidden = !!f && (todo ? this.filaVariedades.hidden || todo !== v : !sale(f as TipoObjeto) || familiaDe(f as TipoObjeto) !== this.familia);
    }
  }

  private readonly botonCifras = crear('button', 'cifras');
  private decirCifras() { const t = this.info.classList.contains('completa') ? 'Ver menos' : 'Ver las cifras'; if (this.botonCifras.textContent !== t) this.botonCifras.textContent = t; }
  /** Lo que ocupa la ficha abierta, para que no tape la pieza. */
  marcoInfo() { return this.info.hidden ? null : this.info.getBoundingClientRect(); }

  private abrirAvisos(si: boolean) { this.mayordomo.classList.toggle('abierto', si); this.botonAvisos.setAttribute('aria-expanded', String(si)); }
  /** Una vez por segundo reúne lo que frena la finca. */
  private revisarAvisos() {
    const ahora = performance.now();
    if (ahora - this.revisado < 1000) return;
    this.revisado = ahora;
    this.revisarTips();
    const lista = this.avisos.revisar(), cual = JSON.stringify(lista);
    if (cual === this.avisosDe) return;
    this.avisosDe = cual;
    this.mayordomo.hidden = !lista.length;
    if (!lista.length) this.abrirAvisos(false);
    this.botonAvisos.innerHTML = `${trazos('M12 4L2.5 20h19zM12 10v4M12 17v.5', 2.4)}<b>${lista.length}</b><span>${lista.length === 1 ? 'cosa frena' : 'cosas frenan'} la finca</span>`;
    this.botonAvisos.setAttribute('aria-label', `${lista.length} ${lista.length === 1 ? 'cosa frena' : 'cosas frenan'} la finca`);
    this.listaAvisos.replaceChildren(...lista.map((a) => {
      const b = crear('button', '', a.texto); // Los nombres de los campos son fijos.
      b.onclick = () => { b.blur(); if (CELULAR.matches) this.abrirAvisos(false); this.accionesFinca.irA(a.x + a.lado / 2, a.y + a.alto / 2); this.accionesFinca.senalar(a); };
      return b;
    }));
  }

  /** Resalta en el menú la pieza del paso actual, y hace brillar el campo que se siembra primero. */
  /** Lo que dice la meta cuando lo suyo ya está puesto y solo falta que llegue café. */
  private mientras = '';
  /** Lo que sigue en la primera línea y dónde va. */
  iman: Sugerencia | null = null;
  private traido = '';
  /** Si lo que toca hacer queda fuera de la vista, el mapa va hasta allá una sola vez: después manda quien juega. */
  private traerA(x: number, y: number, w: number, h: number) {
    const k = `${x},${y},${w}`, c = this.camara;
    if (k === this.traido) return;
    this.traido = k;
    const a = c.aMundo(c.margenIzquierda, c.margenArriba), b = c.aMundo(c.ancho - c.margenDerecha, c.alto - c.margenAbajo);
    const falta = (desde: number, largo: number, p: number, q: number) => (largo + 1 > q - p ? desde + largo / 2 - (p + q) / 2 : Math.min(0, desde - 0.5 - p) + Math.max(0, desde + largo + 0.5 - q));
    const dx = falta(x, w, a.x, b.x), dy = falta(y, h, a.y, b.y), t0 = performance.now();
    let hecho = 0;
    if (dx || dy) requestAnimationFrame(function va(t) { const u = Math.max(0, Math.min(1, (t - t0) / 450)), n = u * u * (3 - 2 * u); c.mover(dx * (n - hecho), dy * (n - hecho)); hecho = n; if (u < 1) requestAnimationFrame(va); });
  }
  private guiarPaso(paso: Meta | undefined) {
    // En la primera finca se dice también dónde va cada pieza de la primera línea, y no se espera a que madure el café para seguir.
    const m = this.mundo, va = paso?.piezas?.find((t) => t !== 'brazo' && t !== 'ensacadora'), enLinea = !!paso?.meta && !!va && ['despulpadora', 'tanque', 'lavadora', 'muelle'].includes(va) && !m.vendido.costalHumedo;
    const deAbono = m.mejoras.has('abono') && (paso?.meta?.clave === 'abona' ? 2 : paso?.meta?.pide === 'abono' ? 1 : 0), abona = deAbono ? loDelAbono(m, deAbono === 2) : null;
    const sigue = abona ? abona : !this.primeros.length || !va ? null : enLinea ? loQueSigue(m, 'muelle') : va === 'recibo' || va === 'casa' ? loQueSigue(m, va) : null;
    const { nombre } = EDIFICIOS[sigue?.tipo ?? 'recibo'];
    this.mientras = !this.primeros.length || !enLinea || loQueSigue(m, va!) ? '' : !sigue ? 'Todo listo. Ahora espera: el café va pasando de una máquina a la otra' : sigue.tipo === 'brazo' ? '¡Bien! Ahora pon un brazo donde brilla, para que pase el café' : `¡Bien! Mientras llega el café, pon ${nombre === 'Despacho' ? 'el Despacho' : `lo que sigue: ${nombre.toLowerCase()}`}, donde brilla`;
    if (deAbono) this.mientras = !abona ? (m.maquinas.size && [...m.maquinas].some((e) => e.tipo === 'compostera') ? 'Todo listo. Ahora espera: la pulpa se está volviendo abono' : '') : abona.tipo !== 'brazo' ? '' : deAbono === 1 ? '¡Bien! Ahora un brazo que le pase la pulpa a la compostera' : '';
    const pide = paso?.meta?.pide, hay = (t: 'puente' | 'garrucha') => [...m.bandas].some((b) => b.tipo === t && (b.boca === null || !!b.par));
    if (pide === 'puente' && hay('puente')) this.mientras = 'El puente ya está. Ahora pásale café: llévaselo con una banda';
    if (pide === 'garrucha' && hay('garrucha')) this.mientras = m.campos.some((c) => c.x > 66 && c.variedad) ? 'El cable ya está. Ahora mándale café: un brazo o una banda lo monta en la torre de entrada' : 'El cable ya está. Ahora siembra un cafetal al otro lado y manda su café';
    if (pide === 'honey' && m.mejoras.has('honey') && !m.totalDe(m.producido, 'secoHoney')) this.mientras = 'Tip: arma el honey en una línea nueva, con su propio Recibo. Así no le quitas café a la que ya vende';
    this.iman = sigue;
    if (sigue?.sitio && !this.enCartel) this.traerA(sigue.sitio.x, sigue.sitio.y, sigue.sitio.lado, sigue.sitio.lado);
    else if (paso?.campos && this.primero && !this.enCartel) this.traerA(this.primero.x, this.primero.y, this.primero.w, this.primero.h);
    if (sigue?.sitio && !this.enCartel && performance.now() - this.brillo > 1400) { this.brillo = performance.now(); this.accionesFinca.senalar({ ...sigue.sitio, alto: sigue.sitio.lado }); }
    const tip = this.brillando && performance.now() < this.brillando.hasta ? this.brillando.t : this.gano.hidden ? null : this.tip;
    if (tip && !this.enCartel && performance.now() - this.brillo > 1400) { this.brillo = performance.now(); this.accionesFinca.senalar(tip); }
    const falta = tip?.pieza ?? sigue?.tipo ?? paso?.piezas?.find((t, i, l) => (!paso.meta && i === l.length - 1) || ![...this.mundo.entidades.values()].some((e) => e.tipo === t));
    for (const [h, b] of this.botones) b.classList.toggle('sugerida', h === falta);
    for (const [g, b] of this.pestanas) b.classList.toggle('sugerida', !!falta && g !== this.grupo && this.pestanaDe(falta) === g);
    const ahora = performance.now(), c = this.primero;
    if (paso?.campos && c && !c.variedad && !this.enCartel && ahora - this.brillo > 1400) { this.brillo = ahora; this.accionesFinca.senalar({ x: c.x, y: c.y, lado: c.w, alto: c.h }); }
    const casa = paso?.meta?.casa && this.mundo.mapa.adornos.find((a) => a.tipo === 'casa');
    if (casa && !this.enCartel && !this.casa.abierta && ahora - this.brillo > 1400) { this.brillo = ahora; this.accionesFinca.senalar({ x: casa.x, y: casa.y, lado: casa.w, alto: casa.h }); }
  }

  /** Completa la fila con puestos vacíos, para que el menú se vea igual en todas las pestañas. */
  private llenarHuecos() {
    const p = this.piezas, puestas = [...p.children].filter((e): e is HTMLElement => e instanceof HTMLElement && !e.hidden && !e.classList.contains('hueco'));
    const ancho = puestas.find((e) => e.tagName === 'BUTTON')?.offsetWidth;
    if (!ancho) return;
    const paso = ancho + (parseFloat(getComputedStyle(p).columnGap) || 0);
    const usado = puestas.reduce((n, e) => n + e.offsetWidth, 0) + (paso - ancho) * Math.max(0, puestas.length - 1);
    const faltan = Math.max(0, Math.floor((p.clientWidth - usado + 1) / paso));
    if (this.huecos.length === faltan) return;
    for (const h of this.huecos) h.remove();
    this.huecos = Array.from({ length: faltan }, () => crear('div', 'hueco'));
    p.append(...this.huecos);
  }

  /** Difumina el lado por el que la fila de piezas sigue. */
  private verSiHayMas() {
    const p = this.piezas, falta = p.scrollWidth - p.clientWidth - p.scrollLeft;
    p.classList.toggle('mas-izquierda', p.scrollLeft > 4);
    p.classList.toggle('mas-derecha', falta > 4);
  }

  /** Las piezas con dirección se dibujan mirando a la derecha y se giran con la dirección actual. */
  private iconoConRumbo(atlas: Atlas, tipo: Dirigible) {
    const icono = crear('canvas'), g = icono.getContext('2d')!;
    icono.width = icono.height = 96;
    const flecha = atlas.icono('flecha', 64), f = flecha.getContext('2d')!;
    f.globalCompositeOperation = 'multiply'; f.fillStyle = '#ffc83d'; f.fillRect(0, 0, 64, 64);
    f.globalCompositeOperation = 'destination-in'; f.drawImage(atlas.icono('flecha', 64), 0, 0);
    if (tipo === 'subterraneo') {
      // Las dos bocas, con el tramo enterrado en medio.
      g.fillStyle = 'rgba(51,36,26,.28)'; for (const x of [38, 49]) g.fillRect(x, 40, 6, 16);
      g.save(); g.beginPath(); g.rect(0, 0, 36, 96); g.rect(60, 0, 36, 96); g.clip();
      for (const [boca, x] of [['tapa-entra', -20], ['tapa-sale', 60]] as const) { g.drawImage(atlas.icono('banda-recta-6', 56), x, 20); g.drawImage(atlas.icono(boca, 56), x, 20); }
      g.restore();
      g.drawImage(flecha, 0, 0, 64, 64, 26, 26, 44, 44);
    } else if (tipo === 'garrucha') {
      // Dos torres, el cable y la canasta que va colgando.
      for (const [boca, x] of [['entra', -4], ['sale', 52]] as const) g.drawImage(atlas.icono(`tapa-garrucha-${boca}`, 48), x, 38);
      g.strokeStyle = '#25211f'; g.lineWidth = 4; g.beginPath(); g.moveTo(22, 46); g.lineTo(72, 46); g.stroke();
      g.drawImage(atlas.icono('canasta', 40), 27, 42); g.drawImage(flecha, 0, 0, 64, 64, 28, 4, 40, 40);
    } else if (tipo === 'puente') {
      g.fillStyle = '#4a94a0'; g.beginPath(); g.roundRect(0, 26, 96, 44, 6); g.fill();
      g.drawImage(atlas.icono('banda-recta-6', 76), 10, 10); g.drawImage(atlas.icono('tapa-puente', 76), 10, 10); g.drawImage(flecha, 16, 16);
    } else if (tipo === 'divisor' || tipo === 'filtro') {
      g.drawImage(atlas.icono(`tapa-${tipo}`), 0, 0);
      if (tipo === 'filtro') g.drawImage(atlas.icono('cereza', 44), 26, 25);
    } else if (tipo === 'banda') {
      g.drawImage(atlas.icono(`${tipo}-recta-6`), 0, 0);
      g.drawImage(flecha, 16, 16);
    } else if (tipo === 'muelle') {
      iconoDespacho(atlas, g, {}, icono.width);
    } else {
      // Como en la finca: la pinza está donde toma y la flecha, donde suelta.
      g.drawImage(atlas.icono(`${tipo}-base`, esLargo(tipo) ? 50 : 64), esLargo(tipo) ? 28 : 14, esLargo(tipo) ? 19 : 12);
      g.save(); g.translate(esLargo(tipo) ? 53 : 46, 44); g.rotate(Math.PI);
      if (esLargo(tipo)) g.drawImage(atlas.icono(`${tipo}-brazo`, 58), -5, -28); else g.drawImage(atlas.icono(`${tipo}-brazo`, 58), -8, -28);
      g.restore();
      if (esGancho(tipo)) { const l = esLargo(tipo), k = l ? 50 : 64; g.drawImage(atlas.icono('aro-gancho', k), l ? 28 : 14, l ? 19 : 12); g.drawImage(atlas.icono('cereza', l ? 22 : 28), l ? 42 : 32, l ? 33 : 30); }
      g.drawImage(flecha, 0, 0, 64, 64, 46, 17, 54, 54);
    }
    this.rumbos.set(tipo, { icono, dir: 0, angulo: 0 });
    return icono;
  }

  /** `adivina`: el brazo se acomodará según lo que tenga al lado. */
  mostrarDir(dirs: Record<Dirigible, Dir>, adivina: Herramienta) {
    for (const [tipo, dir] of Object.entries(dirs) as [Dirigible, Dir][]) {
      const r = this.rumbos.get(tipo);
      if (!r || r.dir === dir) continue; // Las de otras fincas no están en el menú.
      const paso = (dir - r.dir + 4) % 4;
      r.angulo += (paso === 3 ? -1 : paso) * 90;
      r.dir = dir;
      r.icono.style.transform = `rotate(${r.angulo}deg)`;
      if (this.botones.get(tipo)!.getAttribute('aria-pressed') !== 'true') continue;
      this.escogio = true;
      if (!adivina) this.avisoDesde = performance.now();
    }
    if (adivina === this.adivina) return;
    this.adivina = adivina;
    for (const t of ['brazo', 'largo', 'gancho', 'ganchoLargo'] as const) if (this.nombres.has(t)) this.nombres.get(t)!.textContent = (EDIFICIOS[t].corto ?? EDIFICIOS[t].nombre) + (adivina === t ? ' · auto' : '');
  }

  sobreBarra(px: number, py: number) {
    const r = this.barra.getBoundingClientRect();
    return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
  }

  private enPlano = false;
  /** Lo que se tiene en la mano, si se copió con mejoras. */
  copiado = '';
  private explica = '';
  private readonly utiles = new Map<Util, HTMLButtonElement>();
  /** Cuántos borradores hay, en la pestaña, y lo que cuestan, sobre «Comprar todo». */
  private readonly cuentaPlanos = crear('i', 'cuenta');
  private readonly costoPlanos = crear('span', 'costo', '<b></b>');

  /** Usa una herramienta por su número, si la pestaña abierta es Planos. */
  usarUtil(n: number): boolean {
    if (this.grupo !== 'planos') return false;
    const b = this.utiles.get(UTILES[n - 1]?.id ?? 'todo');
    if (b && UTILES[n - 1]) b.click();
    return true;
  }

  marcarPlano(si: boolean) {
    this.enPlano = si;
    this.utiles.get('dibujar')!.setAttribute('aria-pressed', String(si));
    for (const [g, b] of this.pestanas) b.classList.toggle('cerrada', this.porAprender(g));
    document.body.classList.toggle('en-plano', si);
    this.revisarPlano();
  }

  /** Pone al día la pestaña Planos con lo que está por comprar. */
  private revisarPlano() {
    const { planos: p, monedas } = this.mundo, n = p.lista.length, costo = Math.max(0, p.costo()), alcanza = costo <= monedas;
    const poner = (e: HTMLElement, t: string) => { if (e.textContent !== t) e.textContent = t; };
    this.cuentaPlanos.hidden = this.costoPlanos.hidden = !n;
    poner(this.cuentaPlanos, String(n)); this.cuentaPlanos.classList.toggle('alcanza', alcanza);
    poner(this.costoPlanos.querySelector('b')!, numero(costo)); this.costoPlanos.classList.toggle('caro', !alcanza);
    for (const id of ['todo', 'comprar', 'borrar'] as const) this.utiles.get(id)!.setAttribute('aria-disabled', String(!n));
    this.utiles.get('todo')!.title = n ? `${n} ${n === 1 ? 'pieza' : 'piezas'} por ${numero(costo)} monedas${alcanza ? '' : `, te faltan ${numero(costo - monedas)}${this.enCuanto(costo - monedas)}`} (Enter)` : 'Compra de una vez todos los borradores que alcancen (Enter)';
    this.utiles.get('solo')!.setAttribute('aria-pressed', String(p.activo));
  }

  marcarGesto(g: Gesto | null, enMano = false) {
    for (const k of ['comprar', 'copiar', 'mover', 'cortar', 'subir', 'bajar'] as const) this.utiles.get(k)!.setAttribute('aria-pressed', String(k === g));
    // Con un pedazo en la mano, el mismo botón de Copiar o Cortar pasa a decir Pegar.
    for (const k of ['copiar', 'cortar'] as const) {
      const b = this.utiles.get(k)!, u = UTILES.find((x) => x.id === k)!, pegar = !!g && enMano && g === k;
      b.querySelector('span')!.textContent = pegar ? 'Pegar' : u.nombre;
      b.querySelector('svg path')!.setAttribute('d', pegar ? 'M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2M9 2h6v4H9z' : u.dibujo);
      b.title = pegar ? 'Toca el mapa donde quieras pegarlo' : u.dice;
    }
    if (!g) return;
    if (this.grupo !== 'planos') this.verGrupo('planos');
    this.acciones.hidden = false; this.avisoDesde = performance.now();
  }
  private readonly botonMover = crear('button', 'copiar', `${trazos('M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3', 2.2)}<span>Reubicar</span>`);
  private readonly botonInvertir = crear('button', 'copiar', `${trazos('M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4', 2.4)}<span>Invertir</span>`);
  private readonly botonGirar = crear('button', 'copiar', `${trazos('M19 12a7 7 0 11-2.2-5.1M19 3v5h-5', 2.4)}<span>Girar</span>`);
  private readonly botonVaciar = crear('button', 'copiar', `${trazos('M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13', 2.2)}<span>Vaciar</span>`);
  private readonly botonVaciarLinea = crear('button', 'copiar', 'Vaciar toda la línea');
  private readonly botonCopiar = crear('button', 'copiar', `${trazos('M9 9h11v11H9zM5 15H4V4h11v1')}<span>Copiar</span>`);

  /** `Q` y `E`: la pestaña anterior o la siguiente, sin parar en las cerradas. */
  otroGrupo(da: number) {
    const g = PESTANAS.filter((x) => this.pestanas.has(x) && !this.porAprender(x));
    this.accionesFinca.escoger(null); this.verGrupo(g[(g.indexOf(this.grupo) + da + g.length) % g.length]!);
  }

  porTecla(tecla: string): TipoEdificio | null {
    return /^[1-9]$/.test(tecla) ? this.piezasDe(this.grupo)[Number(tecla) - 1] ?? null : null;
  }

  usarTacto(si: boolean) {
    this.tactil = si;
    document.body.classList.toggle('tactil', si);
  }

  marcarHerramienta(h: Herramienta) {
    this.copiado = '';
    this.acciones.hidden = !h;
    this.avisoDesde = performance.now();
    this.escogio = false;
    this.urgente = null;
    document.body.classList.toggle('construyendo', !!h);
    if (h && h !== 'demoler' && !this.piezasDe(this.grupo).includes(h)) this.verGrupo(this.pestanaDe(h));
    for (const [k, b] of this.botones) b.setAttribute('aria-pressed', String(k === h));
    if (h) this.botones.get(h)!.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /** Última velocidad distinta de pausa. */
  private vigente = 1;

  marcarVelocidad(v: number) {
    if (v) this.vigente = v;
    for (const [k, b] of this.velocidades) {
      b.setAttribute('aria-pressed', String(k === v));
      b.classList.toggle('vigente', k === this.vigente);
    }
  }

  avisar(h: Herramienta, error: string | null, sugerencia: string | null) {
    const ahora = performance.now();
    if (this.urgente && ahora > this.urgente.hasta) { this.urgente = null; this.avisoDesde = 0; }
    const urgente = error ?? this.urgente?.texto;
    if (this.explica && !urgente) sugerencia = this.explica;
    if (!h && !urgente && !sugerencia) { this.aviso.hidden = true; return; }
    this.aviso.classList.toggle('error', !!error || (!!this.urgente && !this.urgente.bueno));
    const texto = (this.urgente && !this.urgente.bueno ? urgente : null) ?? sugerencia ?? urgente ?? this.ayudaDe(h);
    if (this.aviso.textContent !== texto) { this.aviso.textContent = texto; if (this.avisoDesde) this.avisoDesde = ahora; }
    this.aviso.hidden = this.tactil && !urgente && ahora - this.avisoDesde > TIEMPO_AYUDA;
  }

  /** Aviso corto que se quita solo. */
  /** Hay algo abierto o un mensaje por leer: lo que se asoma debe esperar. */
  get ocupada() { return !!this.urgente || [this.cartel, this.tienda, this.casa.marco].some((x) => x.getClientRects().length > 0); }
  destello(texto: string, bueno = false, dura = TIEMPO_DESTELLO) { this.urgente = { texto, hasta: performance.now() + dura, bueno }; }

  /** El costal en que se vende un producto, en la variedad que más se está sacando. */
  private costalDe(t: TipoBase): TipoCostal | null {
    const { producido } = this.mundo, empacado = esCostal(t);
    // Con el tostado ya en bolsa, el precio va en la fila de la bolsa y no en la del café suelto.
    if (!empacado && [...RECETAS.empacadora, ...RECETAS.dosificadora].some((r) => r.entra[t] && this.mundo.totalDe(producido, Object.keys(r.sale)[0] as TipoBase))) return null;
    const base = empacado ? t : EMPAQUE[t];
    if (!base) return null;
    const v = (Object.keys(VARIEDADES) as Variedad[]).reduce((a, b) => ((producido[deVariedad(t, b)] ?? 0) > (producido[deVariedad(t, a)] ?? 0) ? b : a));
    return deVariedad(base, v) as TipoCostal;
  }
  /** Lo que paga hoy por él el mejor de los despachos; sin despacho, la Federación. */
  private decirPaga(t: TipoBase, en: HTMLElement): number {
    const c = this.costalDe(t), m = this.mundo;
    // El mejor de los compradores que ya atiendes, con su nombre.
    const mio = c && (m.muelles.size ? [...m.muelles].map((d) => ({ quien: d.comprador, p: m.precioDeVenta(d.comprador, c) * valorDe(d, 'trato') })) : [{ quien: 'federacion' as IdComprador, p: m.precioDeVenta('federacion', c) }]).reduce((a, b) => (b.p > a.p ? b : a));
    const p = Math.round((mio ? mio.p : 0) * (1 + m.mejorEmpaque())), otro = c && !p && this.mejorPara(c), por = p ? mio!.quien : '';
    const cual = `${p}${por}${otro ?? ''}`;
    if (en.dataset.cual !== cual) {
      en.dataset.cual = cual; en.classList.toggle('no', !p);
      en.innerHTML = p ? `${numero(p)}${EMBLEMA[mio!.quien]}` : '–';
      en.title = p ? `Lo compra: ${COMPRADORES[mio!.quien].nombre}` : otro ? `Tu comprador no lo recibe; ${COMPRADORES[otro].nombre} sí` : c ? 'Nadie lo compra' : 'No se vende así: sigue procesándolo';
    }
    return p;
  }
  /** Lo que se puede vender hoy, lo mejor pago primero. */
  private vendibles() {
    const m = this.mundo, tope = (t: TipoCostal) => Math.max(0, ...this.atienden().map((c) => m.precioDeVenta(c, t)));
    return (Object.keys(PRECIO) as TipoCostal[]).filter((t) => t === 'costalCereza' || m.producido[t]).sort((a, b) => tope(b) - tope(a)).slice(0, 8);
  }
  private atienden() { return (Object.keys(COMPRADORES) as IdComprador[]).filter((c) => this.mundo.compra(c)); }
  /** Una columna por comprador y una fila por producto: se compara de un vistazo y se escoge tocando la columna. */
  private tablaPrecios(puesto: IdComprador): HTMLElement[] {
    const m = this.mundo, fama = m.fama(), quienes = this.atienden(), tabla = crear('div', 'precios'), pie = crear('p', 'dice');
    const cerrado = (c: IdComprador) => fama < COMPRADORES[c].pide, cuenta = (c: IdComprador) => (cerrado(c) ? `${COMPRADORES[c].nombre}: te compra cuando vendas ${COMPRADORES[c].pide} costales de café verde. Llevas ${fama}.` : COMPRADORES[c].dice);
    const suelto = () => { pie.textContent = cuenta(puesto); };
    const decir = (e: HTMLElement, texto: string) => { e.title = texto; e.onpointerenter = () => { pie.textContent = texto; }; e.onpointerleave = (o) => { if (o.pointerType === 'mouse') suelto(); }; };
    const local = crear('div', 'local', `<svg viewBox="0 0 260 190" aria-hidden="true">${LOCAL[puesto]}</svg>`);
    tabla.style.setProperty('--columnas', String(quienes.length));
    tabla.append(crear('span'), ...quienes.map((c) => {
      const b = crear('button', cerrado(c) ? 'cerrado' : '', `<i class="emblema">${EMBLEMA[c]}</i>`);
      b.append(crear('span', '', cerrado(c) ? `${fama} de ${COMPRADORES[c].pide}` : CORTO_COMPRADOR[c]));
      b.setAttribute('aria-label', `Venderle a ${COMPRADORES[c].nombre}`); b.setAttribute('aria-pressed', String(c === puesto)); b.setAttribute('aria-disabled', String(cerrado(c)));
      decir(b, cuenta(c)); b.onclick = () => { if (cerrado(c)) pie.textContent = cuenta(c); else this.venderA(c); b.blur(); };
      return b;
    }));
    for (const t of this.vendibles()) {
      const van = quienes.map((c) => m.precioDeVenta(c, t)), mejor = Math.max(...quienes.map((c, i) => (cerrado(c) ? 0 : van[i]!)));
      const de = Object.keys(RECETAS.ensacadora.find((r) => r.sale[t])?.entra ?? {})[0] as TipoObjeto | undefined, icono = crear('span', 'que');
      icono.append(this.grano(de ?? t)); icono.setAttribute('role', 'img'); icono.setAttribute('aria-label', NOMBRE_OBJETO[t]);
      const dice = `${NOMBRE_OBJETO[t]}, ${pesoDe(t)} kg. ${mejor ? `Lo paga mejor: ${quienes.filter((c, i) => !cerrado(c) && van[i] === mejor).map((c) => COMPRADORES[c].nombre).join(' y ')}.` : 'Por ahora nadie lo compra.'}`;
      decir(icono, dice); icono.onclick = () => { pie.textContent = dice; };
      tabla.append(icono, ...quienes.map((c, i) => {
        const x = crear('span', `${c === puesto ? 'suya' : ''}${van[i] && van[i] === mejor && !cerrado(c) ? ' mejor' : ''}${cerrado(c) || !van[i] ? ' no' : ''}`, van[i] ? numero(van[i]!) : '–');
        decir(x, dice); x.onclick = () => { if (cerrado(c)) pie.textContent = cuenta(c); else if (c !== puesto) this.venderA(c); };
        return x;
      }));
    }
    suelto();
    const junto = crear('div', 'compra'); junto.append(local, tabla, pie);
    return [crear('h3', '', 'A quién le vendes'), junto];
  }
  private mejorPara(c: TipoCostal) { return (Object.keys(COMPRADORES) as IdComprador[]).filter((x) => this.mundo.compra(x) && this.mundo.precioDeVenta(x, c)).sort((a, b) => this.mundo.precioDeVenta(b, c) - this.mundo.precioDeVenta(a, c))[0]; }
  private cuentas!: HTMLElement;
  private readonly compradores = crear('li', 'quien');
  private readonly verTodo = crear('button', 'ver-todo');
  private plegarCuentas() {
    if (!this.cuentas.classList.contains('abierta')) return;
    this.cuentas.classList.remove('abierta'); this.compradores.remove(); this.verTodo.setAttribute('aria-expanded', 'false');
    // Al cerrar la lista, lo nuevo ya se vio.
    for (const [t, c] of this.cifras) if (!c.fila.hidden) this.mundo.vistos.add(t);
    this.actualizar();
  }
  /** Los que se ven con la lista cerrada, sin contar los nuevos: los fijados o, si no se ha fijado nada, la cereza y los tres que mejor se pagan de lo que está saliendo. */
  private escogidos(): TipoBase[] {
    const m = this.mundo, hay = [...this.cifras].filter(([, c]) => !c.fila.hidden);
    if (m.fijados) return m.fijados.filter((t) => hay.some(([x]) => x === t));
    const vale = (c: { precio: number; activo: number }) => (m.tick - c.activo < 3 * MINUTO ? 1e6 : 0) * +(c.precio > 0) + c.precio;
    return ['cereza', ...hay.map(([t, c], i) => ({ t, v: vale(c) || i / 100 })).filter(({ t }) => t !== 'cereza').sort((a, b) => b.v - a.v).slice(0, 3).map(({ t }) => t)];
  }
  private fijar(t: TipoBase) {
    const van = this.escogidos();
    this.mundo.fijados = van.includes(t) ? van.filter((x) => x !== t) : [...van, t];
    this.actualizar();
  }
  /** Debajo del producto, lo que ofrece cada comprador. Otro toque lo quita. */
  private verCompradores(t: TipoBase, junto: HTMLElement) {
    if (junto.nextSibling === this.compradores) return this.compradores.remove();
    const c = this.costalDe(t), m = this.mundo;
    const pagan = (Object.keys(COMPRADORES) as IdComprador[]).filter((x) => c && m.compra(x) && m.precioDeVenta(x, c)).sort((a, b) => m.precioDeVenta(b, c!) - m.precioDeVenta(a, c!));
    const lleva = `<p>Llevas ${cantidad(t, m.totalDe(m.producido, t))}${esCostal(t) ? ` ${m.totalDe(m.producido, t) === 1 ? 'paca' : 'pacas'}, ${numero(m.totalDe(m.producido, t) * pesoDe(t))} kg` : ''} en total.</p>`;
    this.compradores.innerHTML = lleva + (!c ? '<p>Así no se vende: sigue procesándolo.</p>' : `<p>Cada ${envaseDe(c)}, sin mejoras de despacho ni empaque:</p>${pagan.map((x, i) => `<span${i ? '' : ' class="mejor"'}>${COMPRADORES[x].nombre}<b>${numero(m.precioDeVenta(x, c))}</b></span>`).join('')}`);
    this.compradores.onclick = (e) => { e.stopPropagation(); this.compradores.remove(); };
    junto.after(this.compradores);
  }

  private ayudaDe(h: Herramienta) {
    if (!h) return '';
    if (this.copiado) return this.copiado;
    const nv = h === 'demoler' ? 0 : Math.min(this.mundo.nace[h] ?? 0, this.mundo.topePiezas);
    if (nv && h !== 'demoler') { const n = this.mundo.precioMenu(h); return `${EDIFICIOS[h].nombre}, nivel ${nv + 1}: ${n ? `${n} ${n === 1 ? 'moneda' : 'monedas'}` : 'gratis'}${EDIFICIOS[h].traza ? ' por casilla' : ''}`; }
    if (h === 'demoler') return 'Toca o arrastra para quitar: te devuelve todo lo que costó';
    if (h === 'subterraneo') return 'Arrastra de la entrada a la salida: cruza hasta 5 casillas';
    if (h === 'garrucha') return `Arrastra de torre a torre: en diagonal arma la L, y si es largo pone torres. Torre ${COSTO.garrucha}, cable ${CABLE} por casilla`;
    if (h === 'puente') return 'Arrastra de orilla a orilla. También sale solo al trazar una banda sobre el agua';
    if (this.tactil && esTipoBrazo(h)) {
      return this.adivina ? `Se acomoda solo. Toca ${EDIFICIOS[h].corto ?? EDIFICIOS[h].nombre} otra vez para girarlo.` : `Suelta hacia ${HACIA[this.rumbos.get(h)!.dir]}`;
    }
    if (h === 'muelle' && this.escogio) return `El transporte sale hacia ${HACIA[this.rumbos.get(h)!.dir]}`;
    if (this.tactil && h === 'banda') return this.escogio ? `Va hacia ${HACIA[this.rumbos.get(h)!.dir]}` : 'Arrastra para trazar. Tócala otra vez en el menú para girarla.';
    return EDIFICIOS[h].traza ? `Arrastra para trazar. ${this.mundo.porRegalar(h) ? `Te quedan ${this.mundo.porRegalar(h)} gratis; después, ` : ''}${COSTO[h] === 1 ? '1 moneda' : `${COSTO[h]} monedas`} por casilla.` : EDIFICIOS[h].descripcion + (this.mundo.precioDe(h) ? ` Cuesta ${this.mundo.precioDe(h)}; al quitarla se devuelve.` : ' Esta es gratis.');
  }

  medir(texto: string) { this.rendimiento.textContent = texto; }

  /** Va en cada cuadro: si se demora, el toque siguiente cae en un botón todavía apagado. */
  marcarHistorial() {
    const h = this.mundo.historial;
    if (this.botonDeshacer.disabled === h.puedeDeshacer) this.botonDeshacer.disabled = !h.puedeDeshacer;
    if (this.botonRehacer.disabled === h.puedeRehacer) this.botonRehacer.disabled = !h.puedeRehacer;
  }

  private abren: Set<IdComprador> | null = null;
  /** Cuando un comprador nuevo se interesa en el café: un aviso grande, con su local. */
  private revisarCompradores() {
    const m = this.mundo, hoy = this.atienden().filter((c) => m.fama() >= COMPRADORES[c].pide);
    if (!this.abren) { this.abren = new Set(hoy); return; } // Los que ya compraban al abrir no se anuncian.
    if (hoy.length <= this.abren.size) return;
    if (this.enCartel || this.casa.abierta || !this.tienda.hidden || (!this.info.hidden && this.info.classList.contains('fija')) || this.naceDe) return; // Espera su turno.
    const c = hoy.find((x) => !this.abren!.has(x))!, muelle = [...m.muelles][0]; this.abren.add(c);
    sonar('logro');
    this.mostrarCartel(`${COMPRADORES[c].nombre.replace(/^Exportador$/, 'Un exportador')} quiere tu café`, `${COMPRADORES[c].dice}\n\nPara venderle, toca el Despacho y escógelo.`, [], muelle
      ? [['Ver el Despacho', () => { this.accionesFinca.irA(muelle.x + 1.5, muelle.y + 1.5); this.accionesFinca.senalar({ x: muelle.x, y: muelle.y, lado: 3, alto: 3 }); }], ['Después', () => {}]] : [['¡Qué bien!', () => {}]]);
    this.cartel.querySelector('section')!.prepend(crear('div', 'local grande', `<svg viewBox="0 0 260 190" aria-hidden="true">${LOCAL[c]}</svg>`));
  }
  private readonly gano = crear('button', 'gano panel');
  private hitos = -1;
  private readonly tips: Tips;
  /** El tip que se está viendo: su sitio y su pieza brillan mientras tanto. */
  private tip: Tip | null = null;
  /** Después de tocarlo sigue brillando un rato. */
  private brillando: { t: Tip; hasta: number } | null = null;
  /** Lo que el abuelo dice justo cuando algo se traba. No interrumpe otra tarjeta ni una ficha abierta. */
  private revisarTips() {
    if (this.tip && this.gano.hidden && !this.pendiente) this.tip = null;
    const t = this.tips.revisar();
    if (!t || this.tip || this.pendiente || !this.gano.hidden || this.enCartel || this.casa.abierta || !this.tienda.hidden || (!this.info.hidden && this.info.classList.contains('fija'))) return;
    this.tip = t; this.tips.dicho(t);
    this.gano.classList.add('dice');
    this.gano.innerHTML = `${retrato('saluda')}<span><strong>«${t.dice}»</strong><small>Toca y te muestro dónde</small></span>`;
    this.mostrarGano(15000);
  }
  private callar = 0;
  /** Avisa el orgullo que se acaba de ganar. Al tocarlo se entra a la casa a gastarlo. */
  private avisarOrgullo() {
    // Con una ficha o el árbol abiertos taparía los botones: espera a que se cierren.
    const ocupado = !this.tienda.hidden || (!this.info.hidden && this.info.classList.contains('fija'));
    if (ocupado) { if (!this.gano.hidden) { this.gano.hidden = true; clearTimeout(this.callar); this.pendiente = true; } return; }
    if (this.pendiente) { this.pendiente = false; this.mostrarGano(this.tip ? 15000 : 0); }
    if (this.tip && !this.gano.hidden) return; // El orgullo espera a que se lea el tip.
    const m = this.mundo, { hitos } = m.casa, antes = this.hitos;
    if (antes === hitos.length) return;
    this.hitos = hitos.length;
    if (antes < 0) return; // Lo que ya se tenía al abrir no se anuncia.
    const dice = m.logros.filter((h) => h.dice && hitos.indexOf(h.id) >= antes).at(-1)?.dice;
    const suma = m.logros.reduce((a, h) => a + (hitos.indexOf(h.id) >= antes ? h.vale : 0), 0);
    if (!suma || this.casa.abierta || (m.sinFondo && !dice)) return;
    const gana = m.sinFondo ? 'El abuelo' : `+${suma} de orgullo para arreglar la casa`;
    this.tip = null;
    if (dice && !this.sinVoz && !hablando() && hayVoz(vozDeFrase(dice))) hablar(vozDeFrase(dice), () => {});
    this.gano.classList.toggle('dice', !!dice);
    this.gano.innerHTML = dice ? `${retrato('orgullo')}<span><strong>«${dice}»</strong><small>${gana}</small></span>` : `${ORGULLO}<span><strong>+${suma} de orgullo</strong><small>Arregla la casa por fuera</small></span>`;
    this.mostrarGano();
  }
  private pendiente = false;
  private mostrarGano(dura = 0) { this.gano.hidden = false; clearTimeout(this.callar); this.callar = window.setTimeout(() => { this.gano.hidden = true; }, dura || (this.gano.classList.contains('dice') ? 9000 : 6000)); }

  actualizar() {
    this.casa.actualizar();
    this.revisarCompradores();
    this.avisarOrgullo();
    this.revisarMejoras();
    this.revisarCostos();
    if (this.lugar.dataset.nombre !== this.mundo.nombre) { this.lugar.dataset.nombre = this.mundo.nombre; this.lugar.textContent = `${this.mundo.nombre} · ${REGIONES[this.mundo.mapa.region].nombre}`; }
    let avanzado: TipoBase = 'baba';
    for (const [t, c] of this.cifras) {
      const total = this.mundo.totalDe(this.mundo.producido, t);
      if (total && t !== 'cereza' && t !== 'abono' && t !== 'abonoPremium') avanzado = t;
      c.fila.hidden = !total && t !== 'cereza';
      if (c.fila.hidden) continue;
      const van = this.mundo.porMinuto(t) * pesoDe(t), dice = `${numero(van)} kg`;
      if (c.ritmo.textContent !== dice) c.ritmo.textContent = dice;
      if (van) c.activo = this.mundo.tick;
      c.fila.classList.toggle('quieta', !van);
      c.precio = this.decirPaga(t, c.paga);
      // Lo nuevo se queda a la vista hasta que se abra la lista, o tres minutos.
      if (this.mundo.vistos.has(t)) c.desde = -1; else if (c.desde < 0) c.desde = this.mundo.tick; else if (this.mundo.tick - c.desde > 3 * MINUTO) this.mundo.vistos.add(t);
    }
    const cortos = this.escogidos(), nuevos = [...this.cifras].filter(([t, c]) => !c.fila.hidden && !this.mundo.vistos.has(t)).sort(([, a], [, b]) => b.desde - a.desde).map(([t]) => t), aLaVista = nuevos.slice(0, 2);
    // En el celular solo caben la cereza y el producto más avanzado, o los tres primeros que se fijen.
    const enCelular = this.mundo.fijados ? cortos.slice(0, 3) : ['cereza', avanzado];
    let hay = 0;
    for (const [t, c] of this.cifras) {
      const fijo = cortos.includes(t), nuevo = nuevos.includes(t);
      hay += +!c.fila.hidden;
      c.fila.classList.toggle('corta', fijo || aLaVista.includes(t)); c.fila.classList.toggle('clave', enCelular.includes(t) || nuevos[0] === t); c.fila.classList.toggle('nuevo', nuevo);
      c.nuevo.hidden = !nuevo;
      if (c.pin.getAttribute('aria-pressed') !== String(fijo)) { c.pin.setAttribute('aria-pressed', String(fijo)); c.pin.title = fijo ? 'Quitar de la lista corta' : 'Dejar siempre a la vista'; c.pin.setAttribute('aria-label', `${fijo ? 'Soltar' : 'Fijar'} ${NOMBRE_OBJETO[t]}`); }
    }
    const todo = `Ver todo (${hay})`;
    if (this.verTodo.textContent !== todo) this.verTodo.textContent = todo;
    this.verTodo.hidden = hay < 2;
    this.pasos.forEach((m, i) => { if (!this.logradas[i] && m.lista(this.mundo)) this.logradas[i] = true; });
    const actual = this.logradas.indexOf(false);
    this.guiarPaso(this.pasos[actual]);
    this.revisarAvisos();
    this.metas.forEach((li, i) => { li.className = this.logradas[i] ? 'lista' : i === actual ? 'actual' : i > actual && i < actual + 3 ? 'proxima' : ''; });
    this.pasos.forEach(({ texto, meta }, i) => {
      if (!meta) return;
      const t = `${i === actual && this.mientras ? this.mientras : texto} (${Math.min(meta.total, meta.lleva(this.mundo))} de ${meta.total})`, s = this.metas[i]!.firstElementChild!;
      if (s.textContent !== t) s.textContent = t;
    });
    if (this.mundo.nivel) {
      // En la historia el panel se queda: desde ahí se sigue a la otra finca.
      this.fin.hidden = this.seguir.hidden = actual !== -1;
      if (actual < 0) { const v = NIVELES.find(enVenta), t = v ? `Comprar la finca ${deDonde(v)}` : 'Ver las otras fincas'; if (this.seguir.textContent !== t) this.seguir.textContent = t; }
      if (actual < 0 && !this.completo) { this.completo = true; this.fin.textContent = '¡Finca completada!'; if (this.accionesFinca.completar()) this.opinar(() => this.celebrar()); }
      const paso = actual < 0 ? 'Finca completada' : `Meta ${actual + 1} de ${this.pasos.length}`;
      if (this.paso.textContent !== paso) this.paso.textContent = paso;
      return;
    }
    this.fin.hidden = actual !== -1;
    // Al terminar los pasos el panel felicita un momento y deja libre la finca.
    if (actual < 0) this.finDesde ??= performance.now();
    this.panelMetas.hidden = this.finDesde !== null && performance.now() - this.finDesde > 15_000;
    const paso = actual < 0 ? 'Pasos listos' : `Paso ${actual + 1} de ${this.pasos.length}`;
    if (this.paso.textContent !== paso) this.paso.textContent = paso;
  }

  /** Lo que puede llevar un gancho o un filtro según lo que tiene atrás; vacío si no se sabe. */
  private pasan(e: Entidad): (TipoObjeto | null)[] {
    if (e.tipo !== 'gancho' && e.tipo !== 'ganchoLargo' && e.tipo !== 'filtro') return [];
    const m = this.mundo, van = new Set<TipoObjeto>(), { origen, destino } = esBrazo(e) ? puntas(m, e) : { origen: e, destino: null };
    const de = (x: Entidad | Campo | null) => {
      if (!x || x.tipo === 'campo') return;
      if (esBanda(x)) for (const b of m.linea(x)) for (const o of b.objetos) van.add(o.tipo);
      else if (x.tipo === 'bodega') { const g = m.guarda(x); if (g) van.add(g); }
      else if (x.tipo === 'recibo' || x.tipo === 'tienda' || esMaquina(x)) {
        for (const [t, n] of Object.entries(x.salida) as [TipoObjeto, number][]) if (n) van.add(t);
        if (esMaquina(x) && !esEmpaque(x.tipo)) for (const t of Object.keys(x.receta.sale) as TipoObjeto[]) van.add(t);
      }
    };
    de(origen);
    // Sin café todavía, lo que recibe la máquina de adelante.
    if (!van.size && destino && destino.tipo !== 'campo' && esMaquina(destino) && !esEmpaque(destino.tipo)) for (const r of RECETAS[destino.tipo]) if (m.sabe(r)) for (const t of Object.keys(r.entra) as TipoObjeto[]) if (this.productos.has(t)) van.add(t);
    if (!van.size) return [];
    const f = e.filtro as TipoObjeto | null; if (f) van.add(f);
    return [null, ...[...van].slice(0, 7)];
  }

  /** Muestra el selector de producto si `fijo`: con el ratón, la ficha solo se alcanza cuando está quieta. */
  private mostrarSelector(e: Entidad | null, fijo: boolean, campo: Campo | null) {
    const conFiltro = fijo && (e?.tipo === 'gancho' || e?.tipo === 'ganchoLargo' || e?.tipo === 'filtro' || e?.tipo === 'bodega' || empaca(e)) ? e : null;
    this.selector.hidden = !conFiltro;
    this.giro.hidden = conFiltro?.tipo !== 'filtro';
    if (conFiltro !== this.piezaAbierta) {
      this.piezaAbierta = conFiltro;
      const f = empaca(conFiltro) ? this.mundo.empacaDe(conFiltro) : conFiltro?.filtro;
      if (f && !deTodo(f)) this.familia = familiaDe(f as TipoObjeto);
      if (f) this.verVariedad(deTodo(f) ?? VARIEDAD_DE[f as TipoObjeto] ?? this.variedad);
      // Se arma al abrir la ficha, para que no se mueva bajo el dedo.
      this.rapidos.replaceChildren(...(conFiltro ? this.pasan(conFiltro) : []).map((t) => {
        const b = crear('button', '', t ? nombreFiltro(t).replace(/^./, (l) => l.toUpperCase()) : 'Todo');
        if (t) b.prepend(this.grano(t));
        b.dataset.de = t ?? ''; b.onclick = () => { this.accionesFinca.filtrar(t); b.blur(); };
        return b;
      }));
      this.rapidos.hidden = this.verResto.hidden = !this.rapidos.childElementCount;
      this.selector.classList.toggle('corto', !this.rapidos.hidden);
    }
    for (const b of this.rapidos.children as Iterable<HTMLElement>) b.setAttribute('aria-pressed', String(b.dataset.de === (conFiltro?.filtro ?? '')));
    const cultivo = esLote(e) ? e : e ? null : campo, costo = campo && !e ? costoFumigar(campo) : ROYA.fumigar;
    const enfermo = fijo && !!cultivo && cultivo.roya > ROYA.ticks * 0.05;
    if (enfermo) this.botonFumigar.textContent = `Fumigar por ${costo} monedas`;
    this.botonFumigar.hidden = !enfermo;
    this.botonCopiar.hidden = !fijo || !e || esLote(e);
    this.botonMover.hidden = this.botonCopiar.hidden || (!!e && vaEnPar(e.tipo));
    const lleva = fijo && e && (esBanda(e) || esBrazo(e)) ? e : null;
    const bodega = fijo && e?.tipo === 'bodega' ? e : null;
    this.botonVaciar.hidden = !lleva && !bodega; this.botonVaciar.disabled = bodega ? !bodega.total && !bodega.filtro : !lleva || !this.mundo.lleva(lleva).length;
    this.botonVaciarLinea.hidden = !lleva || !esBanda(lleva) || this.mundo.linea(lleva).length < 2;
    // El filtro ya tiene su botón de girar en el selector.
    this.botonGirar.hidden = this.botonCopiar.hidden || !(esBanda(e) || esBrazo(e) || e?.tipo === 'muelle') || e.tipo === 'filtro';
    // En una garrucha o un puente, girar es a dónde entrega la punta, e invertir es el sentido de todo.
    const enPar = !!e && esBanda(e) && vaEnPar(e.tipo) && !!(e.par || e.otra);
    if (enPar && !this.mundo.entregaPorLado(e)) this.botonGirar.hidden = true;
    this.botonGirar.title = enPar ? 'Cambia hacia dónde entrega' : ''; this.botonInvertir.hidden = this.botonCopiar.hidden || !enPar;
    const fila = this.botonGirar.parentElement!; fila.classList.toggle('cuatro', [...fila.children].filter((b) => !(b as HTMLElement).hidden).length > 3);
    this.botonFumigar.disabled = this.mundo.monedas < costo;
    if (conFiltro) { const f = conFiltro.filtro, dice = f ? `Escogido: ${nombreFiltro(f).replace(/^./, (l) => l.toLowerCase())}` : 'Todavía no escoges nada'; if (this.elegido.textContent !== dice) this.elegido.textContent = dice; }
    if (conFiltro) for (const [t, b] of this.opciones) {
      b.setAttribute('aria-pressed', String(t === (conFiltro.filtro ?? null)));
      if (!t) { const uno = bodega || empaca(conFiltro), dice = uno ? 'Lo que llegue' : 'Todo'; if (b.textContent !== dice) { b.textContent = dice; b.title = uno ? 'Lo primero que llegue' : 'Cualquier producto'; b.setAttribute('aria-label', b.title); } }
      else b.classList.toggle('sobra', empaca(conFiltro) ? !(t in entradasDe(conFiltro.tipo)) : !!bodega && !!deTodo(t));
    }
  }

  describir(x: number, y: number, fijo: boolean) {
    const m = this.mundo.mapa;
    let html = '';
    const campo = this.mundo.campoEn(x, y);
    this.mostrarSelector(m.dentro(x, y) ? this.mundo.en(x, y) : null, fijo, campo);
    this.mostrarMejoras(fijo && m.dentro(x, y) ? this.mundo.en(x, y) : null);
    this.mostrarOpciones(fijo && m.dentro(x, y) ? this.mundo.en(x, y) : null, fijo ? campo : null);
    if (m.dentro(x, y)) {
      const e = this.mundo.en(x, y);
      const i = m.indice(x, y), f = franja(m.altura[i]!);
      const hayDe = (v: Partial<Record<TipoObjeto, number>>) => (Object.entries(v) as [TipoObjeto, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
      if (!e && campo) {
        const n = areaDe(campo), v = campo.variedad && VARIEDADES[campo.variedad], roya = campo.roya / ROYA.ticks, crece = campo.edad / MATA.crece;
        if (!v) html = `<h2>${campo.nombre}</h2><p>Zona de cultivo de ${campo.w}×${campo.h}: caben ${n} matas. ${f.nombre}.${fijo ? '' : ' Toca para sembrar.'}</p>`;
        else {
          const cerca = [...this.mundo.recibos].filter((r) => camposCerca(this.mundo, r).includes(campo)).reduce((a, r) => a + r.recolectores.length, 0), listas = maduras(campo);
          const abono = campo.efecto > 0 ? (campo.mejora > LOTE.mejoraAbono ? ', con abono premium' : ', abonado') : '';
          html = `<h2>${campo.nombre}</h2><p>${n} matas de ${v.nombre}${abono}. ${roya > 0.05 ? `Tiene roya: ${campo.efecto > 0 ? 'el abono la está curando.' : `${cura(campo.variedad!)}.`}` : crece < 1 ? 'Está creciendo.' : PIDE[campo.variedad!] && campo.efecto <= 0 && cerca ? `${PIDE[campo.variedad!]!.replace(/^./, (l) => l.toUpperCase())}.` : cerca ? (this.mundo.mejoras.has('abono') && campo.efecto <= 0 ? 'Con abono da mucho más: suéltaselo aquí con un brazo, la gente no lo carga.' : '') : 'Nadie lo cosecha: ponle un Recibo y una casa cerca.'}</p>${depositos(abonosDe(campo, campo.variedad!, abonoMaximo(campo), !!this.mundo.producido.abonoPremium), crece < 1 ? anillo(crece * 100, `${Math.floor(crece * 100)} %`, 'creciendo') : (() => { const da = rindeCampo(campo, this.mundo), p = Math.round(da / (daria(campo, campo.variedad!, this.mundo) * LOTE.mejoraPremium) * 100); return anillo(p, `${p} %`, `rendimiento<br>${decimal(da)} kg/min`); })(), [deProducto(deVariedad('cereza', campo.variedad!), listas, n, { nombre: 'Matas maduras', unidad: '', alerta: true })], ['Recibe', 'Da'])}<dl>${fila('Vale en cereza', `${decimal(rindeCampo(campo, this.mundo) / 40 * PRECIO[deVariedad('costalCereza', campo.variedad!) as TipoCostal])} monedas/min`)}${fila('Cogido con este cultivo', `${numero(campo.cogido)} kg`)}${fila('Recolectores cerca', `${cerca} · pide ${Math.max(1, Math.ceil(rindeCampo(campo, this.mundo) / RECOLECTOR.rinde))}`)}${v.roya ? medidor('Roya', roya * 100, 100, true, ' %') : ''}</dl>`;
        }
      } else if (!e && m.zona[i]! > 100) html = `<h2>${NOMBRE_ADORNO[m.adornos[m.zona[i]! - 101]!.tipo]}</h2><p>${m.adornos[m.zona[i]! - 101]!.tipo === 'casa' ? (Object.entries(this.mundo.casa.cosas) as [IdPuesto, { guardada?: true }][]).some(([id, q]) => responde(id) && !q.guardada) ? 'Toca la casa para entrar, o un adorno para ver qué hace.' : 'Toca para entrar a la casa.' : m.adornos[m.zona[i]! - 101]!.tipo === 'pozo' ? 'Tanques y canales de lavado a 7 casillas o menos trabajan un 50 % más rápido.' : CUENTO_ADORNO[m.adornos[m.zona[i]! - 101]!.tipo] ?? 'Parte de la finca.'}</p>`;
      else if (!e) {
        const suelo = m.suelo[i];
        const nombre = m.arbol[i] ? ['', 'Árbol de sombra', 'Palma', 'Guadual', 'Eucalipto', 'Yarumo blanco', 'Frailejón'][m.arbol[i]!]! : suelo === Suelo.Agua ? AGUA[m.region] : suelo === Suelo.Barranco ? 'Barranco' : suelo === Suelo.Cana ? 'Cañaduzal' : suelo === Suelo.Camino ? 'Camino' : 'Potrero';
        html = `<h2>${nombre}</h2><p>${suelo === Suelo.Agua ? 'Solo se cruza con un puente o por encima.' : suelo === Suelo.Camino ? 'La banda lo cruza a ras, y por su puente también pasa. Lo demás no va encima.' : suelo === Suelo.Barranco ? (this.mundo.permite('garrucha') ? 'Solo lo cruza la garrucha.' : 'Aquí no se construye.') : f.nombre}</p>`;
      } else {
        // El nivel es el que se ve en el dibujo. En el Valle todavía no se mejora nada, así que no se nombra.
        const sube = this.mundo.topePiezas ? pistasDe(e.tipo) : [], nivel = !sube.length ? 0 : 1 + (e.tipo === 'recibo' ? nivelCara(e.tipo, e.nivel) : e.nivel[sube[0]!] ?? 0);
        const nombre = `${EDIFICIOS[e.tipo].nombre}${nivel ? ` <small class="nivel">Nivel ${nivel}</small>` : ''}`;
        if (esLote(e)) {
          const v = VARIEDADES[SIEMBRA[e.tipo]], roya = e.roya / ROYA.ticks;
          const abono = e.efecto > 0 ? (e.mejora > LOTE.mejoraAbono ? ', con abono premium' : ', abonado') : '';
          html = `<h2>${nombre}</h2><p>${f.nombre}${abono}${[...this.mundo.recibos].some((r) => lotesCerca(this.mundo, r).includes(e)) ? '' : '. Nadie lo cosecha: ponle un Recibo cerca'}${roya > 0.05 ? `. Tiene roya: ${e.efecto > 0 ? 'el abono la está curando' : cura(SIEMBRA[e.tipo])}` : ''}</p>${depositos(abonosDe(e, SIEMBRA[e.tipo], LOTE.abonoMaximo, !!this.mundo.producido.abonoPremium), anillo(vigor(e) * 100, decimal(60 * TPS / e.ticksPorKilo * vigor(e)), 'kg por minuto'), [deProducto(deVariedad('cereza', SIEMBRA[e.tipo]), e.kilos, LOTE.maximo, { alerta: true })], ['Recibe', 'Da'])}<dl>${v.roya ? medidor('Roya', roya * 100, 100, true, ' %') : ''}${fila('Cogido con este cultivo', `${numero(e.cogido)} kg`)}</dl>`;
        }
        else if (e.tipo === 'bodega') html = `<h2>${nombre}</h2><p>${(() => { const hay = this.mundo.guarda(e), f = e.filtro; return hay && f && hay !== f ? `Todavía tiene ${NOMBRE_OBJETO[hay].toLowerCase()}: cuando salga, o al vaciarla, guarda ${nombreFiltro(f)}.` : hay ? `Guarda solo ${NOMBRE_OBJETO[hay].toLowerCase()}.` : f ? `Vacía. Apartada para ${nombreFiltro(f)}.` : 'Vacía. Se queda con lo primero que llegue.'; })()}${fijo ? '' : ' Toca para escoger qué guarda.'}</p>${(() => { const cupo = valorDe(e, 'cupo'), hay = hayDe(e.contenido), f = e.filtro && !(e.filtro in NOMBRE_OBJETO) ? null : e.filtro as TipoObjeto | null; return `<div class="ancho">${depositos([], `<div class="llega"><small>Entra</small><b>${e.historial.reduce((a, b) => a + b, 0)}</b><small>kg/min</small></div>`, hay.length ? hay.slice(0, 3).map(([t, n]) => deProducto(t, n, cupo, { alerta: true, lleno: e.total >= cupo * 0.95 })) : [{ ...(f && { icono: `o:${f}` }), nombre: 'Vacía', n: 0, maximo: cupo, unidad: ' kg' }], ['', 'Guarda'])}</div>`; })()}`;
        else if (e.tipo === 'tienda') {
          const cuesta = e.pide ? pagoPedido(e.pide) : 0;
          html = `<h2>${nombre}</h2><p>${e.viaje && e.trae ? `Vienen ${TIENDA.trae} kg de ${NOMBRE_OBJETO[e.trae].toLowerCase()} en ${Math.ceil(e.viaje / TPS)} s` : !e.pide ? 'Está cerrada' : (e.salida[e.pide] ?? 0) + TIENDA.trae > TIENDA.cupo ? 'Está surtida: pide más cuando se gaste' : this.mundo.monedas >= cuesta ? 'Pide apenas siga el juego' : 'No alcanza la plata para el pedido'}.${fijo ? '' : ' Toca para escoger qué traer.'}</p>${(() => { const viene = e.viaje ? e.trae : e.pide, hay = hayDe(e.salida); if (e.pide && !hay.some(([t]) => t === e.pide)) hay.push([e.pide, 0]); return depositos(viene ? [{ icono: `o:${viene}`, nombre: `${TIENDA.trae} kg`, n: e.viaje ? 1 - e.viaje / ticksPedido(e) : 0, maximo: 1, dice: e.viaje ? `${Math.ceil(e.viaje / TPS)} s` : 'En espera' }] : [], e.pide ? `<div class="llega">${hueco('o:moneda')}<b>${cuesta}</b><small>cada pedido</small></div>` : '', hay.map(([t, n]) => deProducto(t, n, TIENDA.cupo)), ['Viene', 'Hay']); })()}`;
        }
        else if (esBrazo(e)) html = `<h2>${nombre}</h2><p>${e.fase === 'tomar' ? (esLote(this.mundo.en(e.x - DX[e.dir] * BRAZO[e.tipo].alcance, e.y - DY[e.dir] * BRAZO[e.tipo].alcance)) ? 'El café se coge a mano: pon un Recibo y saca la cereza de ahí' : sinPuntas(this.mundo, e) || (e.exceso ? 'Espera a que se llene de donde toma, y lleva lo que sobre' : 'Espera algo que sirva')) : e.fase === 'soltar' ? 'Espera espacio' : 'Trabajando'}. ${e.filtro ? `Lleva solo: ${nombreFiltro(e.filtro)}.` : ''}${!esGancho(e.tipo) ? ` ${this.paraGirar} para girarlo.` : fijo ? '' : ' Toca para escoger qué lleva.'}</p>${(() => { const { origen, destino } = puntas(this.mundo, e), cara = (o: typeof origen | typeof destino) => !o ? null : o.tipo === 'campo' ? 'o:mata-joven' : deEdificio(o.tipo, 'nivel' in o ? Object.values(o.nivel)[0] ?? 0 : 0); return pasaDe(cara(origen), e.mano && `o:${e.mano}`, cara(destino)); })()}`;
        else if (e.tipo === 'filtro') {
          const va = ['la derecha', 'abajo', 'la izquierda', 'arriba'], por = girar(e.dir, e.aparta ?? 0), hay = e.salidas.some((s) => s.dir === por), otras = e.salidas.filter((s) => s.dir !== por);
          html = `<h2>${nombre}</h2><p>${!e.filtro ? 'Escoge qué producto separa; por ahora reparte igual.' : `${nombreFiltro(e.filtro).replace(/^./, (l) => l.toUpperCase())} sale hacia ${va[por]}. ${!hay ? 'Ponle ahí una banda, o se tapa.' : !otras.length ? 'Ponle otra banda para sacar lo demás, o se tapa.' : otras.length > 1 && e.primero != null && girar(e.dir, e.primero) !== por ? `Lo demás, primero hacia ${va[girar(e.dir, e.primero)]}.` : otras.length > 1 ? 'Lo demás, por las otras.' : `Lo demás, hacia ${va[otras[0]!.dir]}.`}`}${fijo ? '' : ' Toca para cambiarlo.'}</p>`;
        }
        else if (e.tipo === 'divisor') html = `<h2>${nombre}</h2><p>${e.primero != null && e.salidas.length > 1 ? `Llena primero hacia ${['la derecha', 'abajo', 'la izquierda', 'arriba'][girar(e.dir, e.primero)]}; lo que no quepa va por ${e.salidas.length > 2 ? 'las otras' : 'la otra'}.` : `Reparte entre ${e.salidas.length} ${e.salidas.length === 1 ? 'salida' : 'salidas'}.`} ${this.paraGirar} para girarlo.</p>`;
        else if (e.tipo === 'subterraneo') html = `<h2>${nombre}</h2><p>${e.par ? `${e.boca === 'entra' ? 'Entrada' : 'Salida'} de un tramo de ${Math.max(Math.abs(e.par.x - e.x), Math.abs(e.par.y - e.y)) - 1} casillas.` : `Le falta la otra boca, en línea y a ${alcanceDe(e.tipo, e.nivel)} casillas o menos.`}${(e.nivel.paso ?? 0) < Math.min(2, this.mundo.topePiezas) ? ' Mejorarla la hace más rápida y más larga.' : ''}</p>`;
        else if (e.tipo === 'garrucha') html = e.otra ? `<h2>${nombre}</h2><p>Torre de paso: recibe el cable y lo sigue ${Math.max(Math.abs(e.otra.x - e.x), Math.abs(e.otra.y - e.y))} casillas más. También le puedes arrimar café con una banda por detrás.</p>` : `<h2>${nombre}</h2><p>${e.par ? `${e.boca === 'entra' ? 'De aquí sale' : 'Aquí llega'} un cable de ${Math.max(Math.abs(e.par.x - e.x), Math.abs(e.par.y - e.y))} casillas. ${e.boca === 'entra' ? 'Tráele el café con una banda por detrás.' : 'Entrega a la banda o al brazo de ese lado: con Girar escoges cuál. O arrastra desde aquí otra garrucha para llevar el cable a otro lado.'}` : 'Le falta la otra torre, en línea y a 24 casillas o menos.'}</p>`;
        else if (esBanda(e)) html = `<h2>${nombre}</h2><p>${e.siguiente ? 'Conectada' : 'Final de la línea'}. ${this.paraGirar} para girarla.</p>`;
        else if (e.tipo === 'casa') { const r = this.mundo.reciboDe(e); html = `<h2>${nombre}</h2><p>${r ? (this.mundo.sinPuesto ? `Trabajan en el Recibo más cercano que tenga puesto. En la finca hay ${this.mundo.sinPuesto} sin puesto.` : 'Trabajan en el Recibo más cercano que tenga puesto.') : 'Todavía no tienen dónde pesar: pon un Recibo.'}</p>${hilera(`Viven aquí ${this.mundo.vivenEn(e)}`, Array.from({ length: this.mundo.vivenEn(e) }, (_, k) => `o:recolector-${k % 4}-0-0`), '')}`; }
        else if (e.tipo === 'muelle') html = `<h2>${nombre}</h2><p>${e.viaje ? `El ${transporteDe(e).nombre} vuelve en ${Math.ceil(e.viaje / TPS)} s` : COMPRADORES[e.comprador].completo ? `Espera por lo menos ${MUELLE.carga} costales` : `El ${transporteDe(e).nombre} está listo para cargar`}</p>${(() => { const carro = transporteDe(e), cupo = 2 * carro.carga, hay = hayDe(e.contenido), otros = hay.slice(2).reduce((a, [, n]) => a + n, 0), lleno = e.total >= cupo, va = Math.min(e.total, carro.carga); return depositos([...(hay.length ? hay.slice(0, 2).map(([t, n]) => deProducto(t, n, cupo, { alerta: true, lleno })) : [{ nombre: 'Costales', n: 0, maximo: cupo, falta: true }]), ...(otros ? [{ icono: `o:${hay[2]![0]}`, nombre: 'Los demás', n: otros, maximo: cupo, alerta: true, lleno }] : [])], anilloDe(e.uso.eficiencia, ''), [{ icono: deEdificio('muelle', e.nivel.trato ?? 0), nombre: carro.nombre.replace(/^./, (l) => l.toUpperCase()), n: e.viaje ? 1 - e.viaje / MUELLE.ticksViaje : va / carro.carga, maximo: 1, dice: e.viaje ? `Vuelve: ${Math.ceil(e.viaje / TPS)} s` : `${va}/${carro.carga}` }], ['En espera', 'Se va']); })()}${razon(e.uso.eficiencia, 'Espera costales', '', e.total >= transporteDe(e).carga ? `Al máximo y con costales en fila: ${(e.nivel.trato ?? 0) < this.mundo.topePiezas ? 'mejora el transporte' : 'pon otro Despacho'}.` : 'Al máximo: cada viaje sale lleno.')}`;
        else if (e.tipo === 'recibo') html = `<h2>${nombre}</h2><p>${e.estado === 'falta-insumo' ? 'Esperan que madure el café' : e.estado === 'sin-lotes' ? 'No hay campos sembrados cerca' : e.estado === 'trabajando' ? 'Cosechando a mano' : ESTADOS[e.estado]}${(() => { const l = camposAlOtroLado(this.mundo, e); return l.length ? `. A ${l.map((c) => c.nombre).join(' y ')} no pueden cruzar: pon otro Recibo de ese lado` : ''; })()}${(() => { const f = filtroRecibo(this.mundo, e); return f ? `. Corta solo ${[...f].map((v) => VARIEDADES[v].nombre).join(' y ')}` : ''; })()}</p>${(() => { const puestos = valorDe(e, 'puestos'), gente = e.recolectores.length, cupo = cupoRecibo(e), hay = hayDe(e.salida), lleno = suma(e.salida) >= cupo, en = e.recolectores.find((p) => p.lleva)?.lleva ?? 'cereza', coge = cosechaDe(this.mundo, e); return depositos([{ icono: 'o:recolector-0-0-0', nombre: 'Gente', n: gente, maximo: puestos, falta: !gente }, deProducto(en, e.recolectores.reduce((n, p) => n + p.carga, 0), Math.max(1, gente) * this.mundo.efecto('canastos'), { nombre: 'En canastos' })], anilloDe(e.uso.eficiencia, `${Math.round(coge * (e.uso.eficiencia?.trabaja ?? 0))} de ${Math.round(coge)} kg/min`), (hay.length ? hay : [['cereza', 0] as [TipoObjeto, number]]).map(([t, n]) => deProducto(t, n, cupo, { alerta: true, lleno })), ['Cosechan', 'Pesada']); })()}${razon(e.uso.eficiencia, 'No hay café maduro', 'El Recibo está lleno', 'Al máximo: para coger más, sube la rapidez o trae más gente.')}`;
        else if (esMaquina(e)) {
          const saca = empaca(e) ? this.mundo.empacaDe(e) : null, receta = (saca && RECETAS[e.tipo].find((r) => r.entra[saca as TipoObjeto])) || e.receta;
          const de = empaca(e) ? this.mundo.empacaDe(e) : null;
          // Una barra por producto: varias recetas piden la misma cereza.
          const entra: typeof e.entrada = !empaca(e) || saca ? { ...receta.entra } : {};
          for (const r of RECETAS[e.tipo]) for (const [t, n] of Object.entries(r.entra) as [TipoObjeto, number][]) if (e.entrada[t]) entra[t] = Math.max(entra[t] ?? 0, n);
          const llena = this.mundo.llenaDe(e), espera = e.estado === 'falta-insumo', sinFruta = e.tipo === 'cofermentador' && !this.mundo.frutaDe(e);
          const entran: Deposito[] = (Object.entries(entra) as [TipoObjeto, number][]).map(([t, n]) => { const falta = espera && t in receta.entra && (e.entrada[t] ?? 0) < receta.entra[t]!; return sinFruta && esFruta(t) ? { nombre: 'Fruta', n: 0, maximo: n * TANDAS.entrada, unidad: ' kg', falta: true } : deProducto(t, e.entrada[t] ?? 0, n * TANDAS.entrada, { falta }); });
          if (!entran.length) entran.push({ nombre: 'Lo que llegue', n: 0, maximo: 1, dice: 'Vacía', falta: true });
          // Sin bodega ni compostera los restos se botan solos: no se muestran como si estuvieran llenos.
          const salen: Deposito[] = (Object.entries(topesDe(e.tipo)) as [TipoObjeto, number][]).filter(([t]) => (t in receta.sale && (!empaca(e) || !!saca)) || e.salida[t]).sort(([a], [b]) => +SOBRAS.has(a) - +SOBRAS.has(b)).map(([t, tope]) => (this.mundo.seBota(t) ? { ...deProducto(t, 0, tope), dice: 'Se bota' } : deProducto(t, e.salida[t] ?? 0, tope, { alerta: true, lleno: t === llena })));
          const bota = salen.some((d) => d.dice === 'Se bota');
          const pide = espera && !(empaca(e) && !saca) ? (Object.keys(receta.entra) as TipoObjeto[]).find((t) => (e.entrada[t] ?? 0) < receta.entra[t]!) : null, que = pide ? NOMBRE_OBJETO[baseDe(pide)].toLowerCase() : 'café';
          if (!salen.length) salen.push({ nombre: 'Empacado', n: 0, maximo: 1, dice: '0' });
          const bueno = Object.keys(receta.sale)[0] as TipoObjeto, tope = receta.sale[bueno]! * 60 * TPS * valorDe(e, 'ritmo') * this.mundo.efecto('mecanico') * (this.mundo.conPozo(e) ? POZO.rinde : 1) / receta.ticks, hace = `${decimal(tope * (e.uso.eficiencia?.trabaja ?? 0))} de ${decimal(tope)}${esCostal(bueno) ? '' : ' kg'}/min`;
          html = `<h2>${nombre}</h2><p>${e.tipo === 'cofermentador' && this.mundo.frutaDe(e) ? `Con ${NOMBRE_OBJETO[this.mundo.frutaDe(e)!].toLowerCase()}. ` : ''}${!esEmpaque(e.tipo) ? '' : e.filtro ? `Empaca solo ${nombreFiltro(e.filtro).toLowerCase()}. ` : de ? `Está con ${nombreFiltro(de).toLowerCase()}: un producto a la vez. ` : 'Empaca lo primero que llegue. '}${e.estado === 'falta-insumo' && this.mundo.sinFruta(e) ? 'Le falta fruta: pídela en la Tienda y ponle un brazo' : llena ? `<strong class="mal">Parada: está llena de ${NOMBRE_OBJETO[baseDe(llena)].toLowerCase()}</strong>` : espera ? `Espera ${que}` : ESTADOS[e.estado]}${e.avance >= 0 ? `, ${Math.floor(e.avance / receta.ticks * 100)} %` : ''}${this.mundo.conPozo(e) ? '. Usa agua del pozo: va un 50 % más rápido' : ''}${e.tipo === 'escogida' || esEmpaque(e.tipo) ? `. ${e.tipo === 'escogida' ? 'Escogen' : e.tipo === 'ensacadora' ? 'Empaca en' : 'Versión:'} ${ETAPAS[e.tipo]![e.nivel.ritmo ?? 0]!.toLowerCase()}${esEmpaque(e.tipo) && empacadoDe(e) ? `: cada ${e.tipo === 'ensacadora' ? 'costal' : 'paca'} paga ${Math.round(empacadoDe(e) * 100)} % más` : ''}` : ''}</p>${depositos(entran, anilloDe(e.uso.eficiencia, hace), salen)}${razon(e.uso.eficiencia, e.tipo === 'cofermentador' && this.mundo.sinFruta(e) ? 'Le falta fruta de la Tienda' : `Le falta ${que}`, llena ? `Está llena de ${NOMBRE_OBJETO[baseDe(llena)].toLowerCase()}` : 'Está llena', 'Al máximo: para hacer más, mejórala o pon otra.')}${e.tipo === 'compostera' && ![...this.mundo.brazos].some((b) => this.mundo.puntas(b).origen === e) ? `<p class="razon"><b>Ponle un brazo para sacar el abono.</b> Va a las matas: la gente no lo carga. El que sobre, a la Ensacadora y al Despacho: ${PRECIO.bultoAbono} monedas por cada 40 kg.</p>` : ''}${bota ? '<p class="razon">Por ahora los restos se botan solos. Cuando desbloquees la Bodega o el Abono los guardas tú, y si se llenan, la máquina para.</p>' : ''}`;
        }
      }
    }
    const encima = html && m.dentro(x, y) ? this.mundo.en(x, y) : null;
    if (fijo && encima && esBanda(encima)) html += hilera('Lleva', [...new Set(this.mundo.lleva(encima))].map((t) => `o:${t}`), 'nada');
    const puesta = html && m.dentro(x, y) ? this.mundo.en(x, y) : null, vale = puesta ? this.mundo.vale(puesta) : campo?.pagado ?? 0;
    if (vale) html += `<p class="vale">Al quitarla recuperas ${numero(vale)} ${vale === 1 ? 'moneda' : 'monedas'}.</p>`.replace('quitarla', puesta ? 'quitarla' : 'arrancarlo');
    if (puesta && !fijo && pistasDe(puesta.tipo).length) html += '<p class="vale">Toca para mejorarla.</p>';
    this.info.classList.toggle('fija', fijo && !!html);
    // En el celular las cifras se piden: primero va lo que se puede hacer.
    this.botonCifras.hidden = !fijo || !html.includes('<dl>');
    if (html === this.textoInfo) return;
    this.textoInfo = html;
    this.info.hidden = !html;
    this.ficha.innerHTML = html;
    this.ponerDibujos();
  }

  /** Los lienzos se guardan y se vuelven a usar: la ficha se rehace varias veces por segundo. */
  private readonly dibujos = new Map<string, HTMLCanvasElement[]>();
  private ponerDibujos() {
    const van = new Map<string, number>();
    for (const h of this.ficha.querySelectorAll<HTMLElement>('[data-i]')) {
      const id = h.dataset.i!, k = van.get(id) ?? 0, hechos = this.dibujos.get(id) ?? []; van.set(id, k + 1); this.dibujos.set(id, hechos);
      const [clase, que, nivel] = id.split(':') as [string, string, string | undefined];
      h.append(hechos[k] ??= clase === 'e' ? this.iconoNivel(que as TipoEdificio, +(nivel ?? 0)) : this.grano(que as TipoObjeto));
    }
  }

  pintarFondoMini() {
    const { mapa } = this.mundo, g = this.fondoMini.getContext('2d')!;
    const img = g.createImageData(mapa.ancho, mapa.alto);
    for (let y = 0; y < mapa.alto; y++) for (let x = 0; x < mapa.ancho; x++) {
      const [r, v, a] = colorMinimapa(mapa, x, y);
      img.data.set([r, v, a, 255], (y * mapa.ancho + x) * 4);
    }
    g.putImageData(img, 0, 0);
  }

  pintarMinimapa() {
    const g = this.mini.getContext('2d')!, c = this.camara;
    g.drawImage(this.fondoMini, 0, 0);
    const colores: Partial<Record<TipoEdificio, string>> = { banda: '#1d3f39', puente: '#1d3f39', garrucha: '#c8352b', subterraneo: '#1d3f39', divisor: '#1d3f39', filtro: '#1d3f39', largo: '#1d5f8a', muelle: '#fff1c4', brazo: '#1d5f8a', lote: '#7a2318', loteCaturra: '#b9791a', loteSl28: '#6b2f7a', loteGeisha: '#a8326f', bodega: '#fff1c4', tienda: '#fff1c4' };
    for (const e of this.mundo.entidades.values()) {
      const l = EDIFICIOS[e.tipo].lado;
      g.fillStyle = colores[e.tipo] ?? '#f2b632'; g.fillRect(e.x, e.y, l, l);
    }
    const w = c.ancho / c.escala, h = c.alto / c.escala;
    g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.strokeRect(c.x - w / 2, c.y - h / 2, w, h);
  }
}
