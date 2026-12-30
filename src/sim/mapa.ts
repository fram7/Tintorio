import type { MapaLibre } from '../data/libre';
import { numeroDe, TAMANOS_LIBRES } from '../data/libre';
import { formaLibre, type Forma } from './libre';

export const enum Suelo { Pasto, Cana, Camino, Agua, Barranco }

/** `valle` es el mapa viejo, con lotes sueltos: solo queda en el juego libre. */
export type Region = 'vallecito' | 'cauca' | 'huila' | 'sierra' | 'valle';
/** `inicio` es donde empieza la partida: tierra plana junto al agua. */
export const REGIONES: Record<Region, { nombre: string; ancho: number; alto: number; inicio: { x: number; y: number } }> = {
  valle: { nombre: 'Valle del Cauca', ancho: 128, alto: 128, inicio: { x: 31, y: 64 } },
  vallecito: { nombre: 'Valle del Cauca', ancho: 64, alto: 64, inicio: { x: 38, y: 48 } },
  cauca: { nombre: 'Cauca', ancho: 128, alto: 96, inicio: { x: 40, y: 62 } },
  huila: { nombre: 'Huila', ancho: 96, alto: 160, inicio: { x: 40, y: 78 } },
  sierra: { nombre: 'Sierra Nevada', ancho: 128, alto: 128, inicio: { x: 58, y: 52 } },
};
export const INICIO = REGIONES.valle.inicio;

interface Zona { x: number; y: number; w: number; h: number }
/** Zona cultivable: cada casilla lleva una mata de café. */
export interface CampoMapa extends Zona { nombre: string }
export type TipoAdorno = 'casa' | 'platanera' | 'estanque' | 'huerta' | 'corral' | 'gallinero' | 'colmenas' | 'almacigo' | 'trapiche' | 'saman' | 'capilla' | 'crater' | 'estatuas' | 'pozo' | 'terrazas' | 'hacienda' | 'humilladero' | 'hipogeo' | 'tatacoa' | 'lavapatas' | 'quinta' | 'pueblito';
/** La vida de la finca, al lado de cada campo. No se construye encima. */
export interface Adorno extends Zona { tipo: TipoAdorno }
export const NOMBRE_ADORNO: Record<TipoAdorno, string> = {
  casa: 'Casa cafetera', platanera: 'Platanera', estanque: 'Estanque de tilapia', huerta: 'Huerta de maíz', corral: 'Potrero', gallinero: 'Gallinero', colmenas: 'Colmenas', almacigo: 'Almácigo de café',
  trapiche: 'Trapiche panelero', saman: 'Samán centenario', capilla: 'Capilla blanca', crater: 'Cráter del Puracé', estatuas: 'Estatuas de San Agustín', pozo: 'Pozo de agua', terrazas: 'Ciudad Perdida',
  hacienda: 'Hacienda El Paraíso', humilladero: 'Puente del Humilladero', hipogeo: 'Hipogeo de Tierradentro', tatacoa: 'Desierto de la Tatacoa', lavapatas: 'Fuente de Lavapatas', quinta: 'Quinta de San Pedro Alejandrino', pueblito: 'Pueblito Chairama',
};
/** Lo que se cuenta al tocar un sitio de la región. */
export const CUENTO_ADORNO: Partial<Record<TipoAdorno, string>> = {
  hacienda: 'En El Cerrito, Valle. Aquí ocurre «María», la novela de Jorge Isaacs.', trapiche: 'Aquí la caña se vuelve panela.', saman: 'Su sombra es el mejor sitio de la finca para un tinto.',
  crater: 'Un volcán activo de la cordillera Central, con nieve de vez en cuando.', humilladero: 'El puente de ladrillo de Popayán, de 1873.', capilla: 'Encalada, como las iglesias de Popayán.', hipogeo: 'Tumbas talladas y pintadas bajo tierra hace más de mil años.',
  estatuas: 'Las talló hace siglos un pueblo del que se sabe poco.', tatacoa: 'Tierra roja y gris, cactus y uno de los cielos más limpios del país.', lavapatas: 'Una fuente ceremonial tallada en la roca de una quebrada, en San Agustín.',
  terrazas: 'Teyuna, la ciudad de piedra que los tayronas levantaron en la montaña.', quinta: 'En Santa Marta. Aquí murió Simón Bolívar, en 1830.', pueblito: 'Un poblado tayrona entre el mar y la selva, en el Parque Tayrona.',
};
type DatosZona<T> = [T, number, number, number, number][];
// Cada finca trae cafetales más grandes que la anterior. El primero es siempre pequeño: es el regalado.
const CAMPOS_VALLECITO: DatosZona<string> = [['La Ceiba', 30, 41, 7, 4], ['El Samán', 29, 53, 8, 5]];
const ADORNOS_VALLECITO: DatosZona<TipoAdorno> = [['casa', 39, 39, 6, 5], ['gallinero', 39, 54, 3, 3], ['platanera', 30, 59, 4, 4], ['huerta', 36, 34, 4, 4], ['saman', 29, 29, 5, 5], ['trapiche', 39, 18, 5, 4]];
const CAMPOS_CAUCA: DatosZona<string> = [
  ['El Arrayán', 30, 54, 6, 5], ['La Cabuya', 25, 65, 11, 6], ['Los Cauchos', 38, 74, 10, 7], ['El Tablón', 74, 44, 11, 8], ['Alto de la Cruz', 73, 66, 10, 8], ['La Meseta', 104, 56, 11, 9],
];
const ADORNOS_CAUCA: DatosZona<TipoAdorno> = [
  ['casa', 39, 51, 6, 5], ['almacigo', 24, 57, 4, 3], ['platanera', 28, 73, 4, 4], ['gallinero', 52, 80, 3, 3], ['corral', 74, 58, 5, 4], ['colmenas', 80, 60, 3, 2], ['huerta', 104, 68, 4, 4],
  ['capilla', 40, 34, 4, 4], ['crater', 104, 10, 8, 8], ['pozo', 44, 66, 2, 2], ['pozo', 78, 53, 2, 2],
];
const CAMPOS_HUILA: DatosZona<string> = [
  ['El Plan', 34, 72, 6, 4], ['La Quebrada', 29, 79, 5, 7], ['El Guamal', 37, 87, 8, 7], ['La Vega', 25, 96, 15, 7], ['Casa Vieja', 31, 51, 11, 9], ['El Mirador', 10, 62, 11, 9],
  ['Los Naranjos', 74, 79, 13, 10], ['La Loma', 76, 61, 13, 10], ['El Alto', 76, 34, 11, 10], ['Filo Seco', 75, 103, 14, 11], ['El Cedral', 32, 122, 13, 9], ['La Cumbre', 10, 22, 10, 8],
];
const ADORNOS_HUILA: DatosZona<TipoAdorno> = [
  ['casa', 41, 69, 6, 5], ['almacigo', 35, 67, 4, 3], ['estanque', 24, 81, 4, 3], ['platanera', 32, 87, 4, 4], ['huerta', 41, 97, 4, 4], ['casa', 43, 54, 4, 3], ['corral', 36, 24, 5, 4],
  ['platanera', 88, 83, 4, 4], ['gallinero', 77, 72, 3, 3], ['colmenas', 88, 38, 3, 2], ['corral', 76, 115, 5, 4], ['almacigo', 46, 124, 4, 3], ['casa', 21, 24, 4, 3], ['estatuas', 40, 142, 5, 4],
  ['pozo', 49, 91, 2, 2], ['pozo', 72, 90, 2, 2], ['pozo', 47, 128, 2, 2],
];
const CAMPOS_SIERRA: DatosZona<string> = [
  ['La Tagua', 50, 46, 6, 5], ['El Caracolí', 64, 53, 8, 8], ['Bonda', 25, 41, 11, 12], ['El Campano', 94, 43, 14, 10], ['Minca', 51, 62, 10, 7],
  ['La Revuelta', 22, 61, 15, 10], ['Vista Nieve', 94, 61, 15, 10], ['El Dorado', 62, 75, 15, 11], ['Palmor', 25, 80, 14, 11], ['San Pedro', 100, 80, 14, 10],
  ['Cuchilla Alta', 47, 90, 13, 10], ['El Mamey', 112, 45, 12, 12], ['La Lengüeta', 8, 47, 13, 10], ['Pueblo Viejo', 64, 91, 12, 12],
];
const ADORNOS_SIERRA: DatosZona<TipoAdorno> = [
  ['casa', 53, 40, 6, 5], ['huerta', 49, 37, 4, 4], ['platanera', 64, 48, 4, 4], ['pozo', 62, 62, 2, 2], ['pozo', 30, 54, 2, 2], ['pozo', 102, 55, 2, 2], ['pozo', 62, 88, 2, 2],
  ['colmenas', 35, 72, 3, 2], ['almacigo', 94, 72, 4, 3], ['gallinero', 73, 59, 3, 3], ['casa', 94, 54, 4, 3], ['terrazas', 70, 104, 6, 6], ['platanera', 20, 40, 4, 4], ['corral', 110, 58, 5, 4],
];

const ZONAS: Partial<Record<Region, { campos: DatosZona<string>; adornos: DatosZona<TipoAdorno> }>> = {
  vallecito: { campos: CAMPOS_VALLECITO, adornos: ADORNOS_VALLECITO }, cauca: { campos: CAMPOS_CAUCA, adornos: ADORNOS_CAUCA }, huila: { campos: CAMPOS_HUILA, adornos: ADORNOS_HUILA },
  sierra: { campos: CAMPOS_SIERRA, adornos: ADORNOS_SIERRA },
};
export const camposDe = (r: Region) => ZONAS[r]?.campos.length ?? 0;
const SEMILLAS: Record<Region, number> = { valle: 7, huila: 7, vallecito: 11, cauca: 23, sierra: 31 };

/** Hash determinista a [0, 1). */
export function azar(x: number, y: number, semilla: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(semilla | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Ruido suave de valores en [0, 1). */
export function ruido(x: number, y: number, semilla: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = azar(xi, yi, semilla), b = azar(xi + 1, yi, semilla);
  const c = azar(xi, yi + 1, semilla), d = azar(xi + 1, yi + 1, semilla);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export class Mapa {
  readonly suelo: Uint8Array;
  readonly altura: Uint8Array;
  /** 0 = nada; 1 = árbol de sombra; 2 = palma; 3 = guadua; 4 = eucalipto; 5 = yarumo; 6 = frailejón. */
  readonly arbol: Uint8Array;

  readonly campos: CampoMapa[] = [];
  readonly adornos: Adorno[] = [];
  get pozos(): Adorno[] { return this.losPozos ??= this.adornos.filter((a) => a.tipo === 'pozo'); }
  private losPozos?: Adorno[];
  /** 0 = libre; 1 en adelante, el campo; 101 en adelante, el adorno. */
  readonly zona: Uint8Array;

  /** Solo en los mapas que salen de una semilla. */
  readonly forma: Forma | null;
  constructor(readonly ancho: number, readonly alto: number, readonly semilla: number, readonly region: Region = 'valle', readonly libre: MapaLibre | null = null) {
    const n = ancho * alto;
    this.forma = libre && formaLibre(libre);
    this.zona = new Uint8Array(n);
    const zonas = ZONAS[region];
    if (zonas) {
      this.campos = this.forma?.campos ?? zonas.campos.map(([nombre, x, y, w, h]) => ({ nombre, x, y, w, h }));
      this.adornos = this.forma?.adornos ?? zonas.adornos.map(([tipo, x, y, w, h]) => ({ tipo, x, y, w, h }));
      const marcar = (z: Zona, k: number) => { for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) this.zona[this.indice(x, y)] = k; };
      this.campos.forEach((z, i) => marcar(z, i + 1));
      this.adornos.forEach((z, i) => marcar(z, i + 101));
    }
    this.suelo = new Uint8Array(n);
    this.altura = new Uint8Array(n);
    this.arbol = new Uint8Array(n);
    this.generar();
  }

  static de(region: Region) { const { ancho, alto } = REGIONES[region]; return new Mapa(ancho, alto, SEMILLAS[region], region); }
  static libre(l: MapaLibre) { const { lado } = TAMANOS_LIBRES[l.tamano]; return new Mapa(lado, lado, numeroDe(l.semilla), l.region, l); }

  indice(x: number, y: number) { return y * this.ancho + x; }
  dentro(x: number, y: number) { return x >= 0 && y >= 0 && x < this.ancho && y < this.alto; }

  /** Ancho del Magdalena: al sur nace apretado entre peñas, y hacia el norte se abre. */
  private magdalena(y: number) { return y > 118 ? Math.max(0.75, 2 - (y - 118) * 0.09) : 2 + Math.min(1, (118 - y) / 110); }
  private readonly canones = [
    { eje: (y: number) => 66 + Math.sin(y * 0.07) * 1.8 + Math.sin(y * 0.19) * 0.6, desde: 0 },
    { eje: (y: number) => 93 + Math.sin(y * 0.06 + 2) * 2.4 + Math.sin(y * 0.17) * 0.8, desde: 26 },
  ];
  private readonly rios = [
    { eje: (y: number) => 42 + Math.sin(y * 0.08) * 2.4 + Math.sin(y * 0.21) * 0.7, nace: 108 },
    { eje: (y: number) => 86 + Math.sin(y * 0.07 + 2) * 2.6 + Math.sin(y * 0.19) * 0.8, nace: 114 },
  ];
  /** Distancia al eje del cañón más cercano; el segundo nace al pie del volcán. */
  private canon(x: number, y: number) { return Math.min(...this.canones.map((c) => (y >= c.desde ? Math.abs(x - c.eje(y)) : Math.hypot(x - c.eje(c.desde), y - c.desde)))); }

  /** Distancia a la orilla del agua, en casillas. Negativa dentro. */
  orilla(x: number, y: number): number {
    if (this.forma) return this.forma.orilla(x, y);
    const s = this.semilla;
    if (this.region === 'huila') {
      const eje = 64 + Math.sin(y * 0.05) * 2.6 + Math.sin(y * 0.13 + 1) * 1.1;
      return Math.abs(x - eje) - this.magdalena(y) - ruido(y * 0.2, 0, s + 1) * 0.5;
    }
    if (this.region === 'cauca') {
      const rio = Math.abs(x - 13 - Math.sin(y * 0.07) * 3.5 - Math.sin(y * 0.17 + 2) * 1.3) - (1.3 + ruido(y * 0.12, 0, s + 1) * 0.9);
      return Math.min(rio, this.canon(x, y) - 0.9 - ruido(y * 0.15, 3, s + 1) * 0.5);
    }
    if (this.region === 'vallecito') {
      // El río Cauca, ancho y lento, y una madrevieja: la curva que dejó cuando cambió de cauce.
      const rio = Math.abs(x - 8.5 - Math.sin(y * 0.09) * 3 - Math.sin(y * 0.21 + 2) * 1) - (3.1 + ruido(y * 0.12, 0, s + 1) * 1.2);
      const dx = x - 19, dy = y - 11, vieja = dx < -1 ? Math.min(Math.hypot(dx + 1, dy - 6), Math.hypot(dx + 1, dy + 6)) - 1.1 : Math.abs(Math.hypot(dx, dy) - 6) - 1.1;
      // La quebrada baja del piedemonte y parte la finca en dos.
      const quebrada = x > 9 ? Math.abs(y - 51 - (x > 47 ? Math.sin((x - 47) * 0.22) * 2.2 : x < 26 ? Math.sin((26 - x) * 0.3) * 1.2 : 0)) - 1 : 99;
      return Math.min(rio, vieja, quebrada);
    }
    if (this.region === 'sierra') {
      // El mar Caribe al norte, y dos ríos de deshielo que bajan de la nieve.
      const mar = y - 14 - Math.sin(x * 0.09) * 2.5 - Math.sin(x * 0.23 + 1) * 1.2;
      return Math.min(mar, ...this.rios.map((r) => (y <= r.nace ? Math.abs(x - r.eje(y)) : Math.hypot(x - r.eje(r.nace), y - r.nace)) - Math.max(0.9, 2 - y * 0.011) - ruido(y * 0.2, r.nace, s + 1) * 0.4));
    }
    const centro = 17 + Math.sin(y * 0.055) * 5 + Math.sin(y * 0.13 + 2) * 2;
    return Math.abs(x - centro) - (2.8 + ruido(y * 0.12, 0, s + 1) * 1.8);
  }

  /** Distancia al centro del camino más cercano. Donde cruza el agua hay puente. */
  camino(x: number, y: number): number {
    if (this.forma) return this.forma.camino(x, y);
    switch (this.region) {
      case 'valle': return Math.abs(x - 50 - Math.sin(y * 0.06 + 1) * 3);
      case 'vallecito': return Math.abs(x - 49.5 - Math.sin(y * 0.09 + 1) * 1.2);
      case 'cauca': return Math.min(Math.abs(y - 87 - Math.sin(x * 0.07) * 2.5), y < 88 ? Math.abs(x - 59 - Math.sin(y * 0.06 + 1) * 0.4) : 99);
      case 'huila': return Math.min(Math.abs(x - 56.6 - Math.sin(y * 0.06 + 1) * 0.7), x > 56 ? Math.abs(y - 95 - Math.sin(x * 0.12) * 1.6) : 99);
      // La troncal junto al mar y la trocha que sube a la montaña.
      case 'sierra': return Math.min(Math.abs(y - 32 - Math.sin(x * 0.06) * 2.2), y > 31 && y < 104 ? Math.abs(x - 78 - Math.sin(y * 0.09 + 0.6)) : 99);
    }
  }

  /** Forma del terreno antes de suavizarlo, de 0 a 6. */
  private relieve(x: number, y: number): number {
    if (this.forma) return this.forma.relieve(x, y);
    const s = this.semilla, onda = (ruido(x * 0.06, y * 0.06, s + 2) - 0.5);
    switch (this.region) {
      case 'valle': return Math.floor((x - 70 + onda * 34) / 9) + 1;
      // Plan de caña y, al oriente, el piedemonte de la cordillera Central.
      case 'vallecito': return Math.floor((x - 53 + onda * 9) / 4) + 1;
      // Una meseta ondulada, partida por cañones hondos, al pie de un volcán.
      case 'cauca': {
        const cerca = Math.hypot(x - this.inicio.x, y - this.inicio.y) < 24, loma = !cerca && ruido(x * 0.085, y * 0.085, s + 12) > 0.66 ? 3 : 2;
        const cono = Math.floor(8.2 - Math.hypot(x - 108, (y - 14) * 1.1) / 4.2 + onda * 1.6);
        return Math.max(Math.min(loma, Math.floor((this.canon(x, y) - 0.6) / 1.5), this.orilla(x + 0.5, y + 0.5) < 2 ? 2 : 6), Math.min(6, cono));
      }
      // Un valle encañonado: vega junto al río, una cordillera a cada lado y el Macizo cerrándolo al sur.
      case 'huila': {
        const occidente = (25 - x + onda * 9) / 4.6, oriente = (x - 73 + onda * 9) / 4.2, macizo = (y - 133 + onda * 14) / 4;
        const vega = this.orilla(x + 0.5, y + 0.5) < 1.2 && y < 125 ? 0 : 1;
        return Math.max(vega, vega && Math.floor(Math.max(occidente, oriente, macizo)) + 1);
      }
      // De la playa a la nieve en unos pocos kilómetros.
      case 'sierra': return Math.hypot(x - this.inicio.x, y - 56) < 17 ? 1 : Math.floor((y - 38 + onda * 13) / 12.5) + 1;
    }
  }
  /** Dónde se corta el terreno: a los lados de los cañones, o en el borde de las terrazas altas. Quedan pasos por donde sí se sube. */
  private barranco(x: number, y: number): boolean {
    const s = this.semilla, h = this.altura[this.indice(x, y)]!;
    if (this.region === 'cauca') return h < 5 && (this.forma?.canon ?? this.canon.bind(this))(x + 0.5, y + 0.5) < 3 + ruido(y * 0.25, x * 0.1, s + 21) * 0.9;
    if (this.region !== 'huila' && this.region !== 'sierra') return false;
    if (h < 2 || (this.region === 'sierra' && h % 2)) return false;
    const borde = (this.region === 'sierra' ? [[1, 0], [-1, 0], [0, 1], [0, -1], [0, -2], [1, -1], [-1, -1]] as const : [[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([i, j]) => this.dentro(x + i, y + j) && this.altura[this.indice(x + i, y + j)]! < h);
    return borde && ruido(x * 0.13, y * 0.13, s + 22) > 0.36;
  }
  /** Donde empieza la partida. */
  get inicio() { return this.forma?.inicio ?? REGIONES[this.region].inicio; }
  /** Hasta qué fila llega la playa de la Sierra. */
  get playa() { return this.forma?.playa ?? 30; }

  /** Qué crece en cada sitio: cada región se reconoce por sus árboles. */
  private arbolEn(x: number, y: number, orilla: number): number {
    const s = this.semilla, a = azar(x, y, s + 4), cual = azar(x, y, s + 6), h = this.altura[this.indice(x, y)]!, bosque = ruido(x * 0.11, y * 0.11, s + 5), rio = orilla < 2.2;
    switch (this.region) {
      case 'valle': return a < (rio ? 0.4 : h === 0 ? 0.02 : bosque > 0.62 ? 0.36 : 0.035) ? (rio ? 3 : cual < 0.16 ? 2 : 1) : 0;
      // Guaduales en las orillas y palmas sueltas en el plan.
      case 'vallecito': return a < (rio ? 0.5 : h === 0 ? 0.018 : bosque > 0.55 ? 0.3 : 0.05) ? (rio ? 3 : cual < (h ? 0.12 : 0.6) ? 2 : 1) : 0;
      // Eucaliptos en hileras y manchas, monte en los cañones y frailejones en el páramo.
      case 'cauca': return h > 4 ? (a < 0.16 ? 6 : 0) : a < (rio || h < 2 ? 0.34 : bosque > 0.64 ? 0.42 : 0.03) ? (rio ? 3 : h < 2 ? 1 : cual < 0.72 ? 4 : 1) : 0;
      // Bosque de niebla cerrado en las laderas, con yarumos plateados.
      case 'huila': return a < (h === 0 ? 0.12 : h === 1 ? 0.035 : bosque > 0.42 ? 0.46 : 0.12) ? (rio && h < 2 ? 3 : h > 1 && cual < 0.3 ? 5 : cual > 0.95 ? 2 : 1) : 0;
      // Palmas en la playa, selva en la ladera, frailejones en el páramo y nada en la nieve.
      case 'sierra': return h > 5 ? 0 : h > 4 ? (a < 0.14 ? 6 : 0) : y < this.playa + 2 ? (a < 0.16 && orilla > 1 ? 2 : 0) : a < (rio ? 0.4 : bosque > 0.45 ? 0.44 : 0.07) ? (rio && h < 3 ? 3 : h > 2 && cual < 0.35 ? 5 : h < 2 && cual > 0.8 ? 2 : 1) : 0;
    }
  }

  private generar() {
    const { ancho, alto, semilla: s, region, inicio } = this, cana = region === 'valle' || region === 'vallecito';
    for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
      const i = this.indice(x, y);
      const cx = x + 0.5, cy = y + 0.5;
      this.altura[i] = Math.max(0, Math.min(6, region === 'valle' ? this.relieve(cx, cy) : this.relieve(x, y)));
      if (this.camino(cx, cy) < 0.9 && !this.cercaDeZona(x, y)) { this.suelo[i] = Suelo.Camino; continue; }
      const orilla = this.orilla(cx, cy);
      if (orilla < 0) { this.suelo[i] = Suelo.Agua; continue; }
      // Cañaduzales en suertes rectangulares, separadas por callejones.
      const px = Math.floor(x / 11), py = Math.floor(y / 9);
      const enParcela = x % 11 !== 0 && y % 9 !== 0;
      if (cana && !this.cercaDeZona(x, y) && this.altura[i] === 0 && orilla > (region === 'valle' ? 2 : 1.5) && (this.forma ? this.forma.cana(x) : x < 47) && Math.hypot(cx - inicio.x, cy - inicio.y) > (region === 'valle' ? 15 : 14) && enParcela && azar(px, py, s + 3) < (region === 'valle' ? 0.62 : 0.85)) {
        this.suelo[i] = Suelo.Cana;
        continue;
      }
      if (Math.hypot(cx - inicio.x, cy - inicio.y) >= 11 && !this.cercaDeZona(x, y)) this.arbol[i] = this.arbolEn(x, y, orilla);
    }
    this.suavizarTerrazas();
    // Cada campo y lo que tiene al lado quedan en una sola terraza. Solo se baja, así que siempre termina.
    for (let cambio = true; cambio;) {
      cambio = false;
      for (const z of [...this.campos, ...this.adornos]) {
        let bajo = 255;
        const cada = (f: (i: number) => void) => { for (let y = z.y - 1; y <= z.y + z.h; y++) for (let x = z.x - 1; x <= z.x + z.w; x++) f(this.indice(x, y)); };
        cada((i) => { bajo = Math.min(bajo, this.altura[i]!); });
        cada((i) => { if (this.altura[i] !== bajo) { this.altura[i] = bajo; cambio = true; } });
      }
      if (cambio) this.suavizarTerrazas();
    }
    for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
      const i = this.indice(x, y);
      if (this.suelo[i] === Suelo.Pasto && !this.cercaDeZona(x, y) && Math.hypot(x - inicio.x, y - inicio.y) > (region === 'sierra' && !this.forma ? 22 : 12) && this.barranco(x, y)) { this.suelo[i] = Suelo.Barranco; this.arbol[i] = 0; }
    }
  }

  private cercaDeZona(x: number, y: number) {
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (this.dentro(i, j) && this.zona[this.indice(i, j)]) return true;
    return false;
  }

  /** Garantiza que entre casillas vecinas nunca haya más de un nivel. */
  private suavizarTerrazas() {
    const { ancho, alto, altura } = this;
    let cambio = true;
    while (cambio) {
      cambio = false;
      for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
        const i = this.indice(x, y);
        let tope = 255;
        if (x > 0) tope = Math.min(tope, altura[i - 1]! + 1);
        if (x < ancho - 1) tope = Math.min(tope, altura[i + 1]! + 1);
        if (y > 0) tope = Math.min(tope, altura[i - ancho]! + 1);
        if (y < alto - 1) tope = Math.min(tope, altura[i + ancho]! + 1);
        if (altura[i]! > tope) { altura[i] = tope; cambio = true; }
      }
    }
  }
}
