import type { Region } from '../sim/mapa';
import type { IdMejora } from './mejoras';

/** Las que se compran. El café sin apellido es Castillo. */
export type Fina = 'caturra' | 'sl28' | 'geisha';
export type Variedad = 'castillo' | Fina;
/** El abono que sobra, empacado para vender. */
type Bulto = 'bultoAbono' | 'bultoPremium' | 'costalPasilla' | 'cajaCorriente';
type CostalCafe = 'costalCereza' | 'costalHumedo' | 'costalSeco' | 'costalVerde' | 'costalHoney' | 'costalNatural' | 'costalBio' | 'costalCofer' | 'costalExcelso' | 'costalSupremo' | 'cajaTostado' | 'cajaHoney' | 'cajaNatural' | 'cajaBio' | 'cajaCofer' | 'bolsaTostado' | 'bolsaHoney' | 'bolsaNatural' | 'bolsaBio' | 'bolsaCofer' | 'costalSelHoney' | 'costalSelNatural' | 'costalSelBio';
/** Lo que cambia según la variedad. */
export type Cafe = 'cereza' | 'baba' | 'babaHoney' | 'fermentada' | 'humedo' | 'seco' | 'secoHoney' | 'secoNatural' | 'verde' | 'verdeHoney' | 'verdeNatural' | 'cerezaBio' | 'secoBio' | 'verdeBio' | 'cerezaCofer' | 'secoCofer' | 'verdeCofer' | 'excelso' | 'supremo' | 'tostado' | 'tostHoney' | 'tostNatural' | 'tostBio' | 'tostCofer' | 'selHoney' | 'selNatural' | 'selBio' | CostalCafe;
/** Lo que se compra afuera, en la Tienda. */
export type Insumo = 'abono' | 'abonoPremium' | 'fertilizante' | 'naranja' | 'maracuya' | 'lulo';
export type Abono = 'abono' | 'abonoPremium' | 'fertilizante';
export type Resto = 'pulpa' | Abono | 'cisco' | 'naranja' | 'maracuya' | 'lulo' | 'pasilla' | 'corriente' | Bulto;
export type TipoBase = Cafe | Resto;
export type TipoObjeto = TipoBase | `${Cafe}_${Fina}`;
type CostalBase = CostalCafe | Bulto;
export type TipoCostal = CostalBase | `${CostalCafe}_${Fina}`;
/** Lo que deja pasar un filtro: un producto o todo lo de una variedad. */
export type Filtro = TipoObjeto | `todo_${Variedad}`;
export type TipoLote = 'lote' | 'loteCaturra' | 'loteSl28' | 'loteGeisha';
export type Inventario = Partial<Record<TipoObjeto, number>>;
export type TipoMaquina = 'despulpadora' | 'despulpadoraHoney' | 'tanque' | 'lavadora' | 'marquesina' | 'compostera' | 'trilladora' | 'ensacadora' | 'biorreactor' | 'camas' | 'cofermentador' | 'secadora' | 'zaranda' | 'escogida' | 'tostador' | 'empacadora' | 'dosificadora';
export type TipoBanda = 'banda' | 'subterraneo' | 'divisor' | 'filtro' | 'puente' | 'garrucha';
export type TipoBrazo = 'brazo' | 'largo' | 'gancho' | 'ganchoLargo';
export type TipoEdificio =
  | TipoBanda | TipoBrazo | 'bodega' | 'muelle' | 'tienda' | TipoLote | 'recibo' | 'casa' | TipoMaquina;

export interface FichaEdificio {
  nombre: string;
  /** Nombre para el menú, si el completo no cabe. */
  corto?: string;
  descripcion: string;
  /** Lado del edificio en casillas. */
  lado: number;
  gira?: boolean;
  /** Se traza arrastrando. */
  traza?: boolean;
  /** Solo existe en esa región. */
  region?: Region;
}

export const EDIFICIOS: Record<TipoEdificio, FichaEdificio> = {
  banda: { nombre: 'Banda', descripcion: 'Mueve 30 por minuto, y hasta 120 al mejorarla. Para unir dos líneas, termina una contra el costado de la otra: se turnan.', lado: 1, gira: true, traza: true },
  brazo: { nombre: 'Brazo', descripcion: 'Toma de atrás y suelta adelante. Solo lleva lo que el destino necesita. Tócalo para que entregue derecho o a un lado.', lado: 1, gira: true },
  largo: { nombre: 'Brazo largo', corto: 'Largo', descripcion: 'Alcanza a dos casillas: pasa por encima de una banda.', lado: 1, gira: true },
  bodega: { nombre: 'Bodega', descripcion: 'Guarda hasta 1.000 kg de un solo producto: el primero que le llegue.', lado: 2 },
  subterraneo: { nombre: 'Banda subterránea', corto: 'Subterránea', descripcion: 'Pasa por debajo de lo que haya, hasta 5 casillas, y 9 al mejorarla. Al trazar una banda se pone sola.', lado: 1, gira: true, traza: true },
  divisor: { nombre: 'Divisor', descripcion: 'Reparte por igual entre las bandas que tenga al frente y a los lados, o llena primero la que escojas. Para unir no hace falta: basta con que una banda termine contra otra.', lado: 1, gira: true },
  filtro: { nombre: 'Filtro', descripcion: 'Escoges un producto y por cuál de las tres salidas va; lo demás sale por las otras.', lado: 1, gira: true },
  puente: { nombre: 'Puente', descripcion: 'Pasa la banda sobre el río o la quebrada. Por el camino no hace falta: la banda cruza a ras.', lado: 1, gira: true, traza: true },
  garrucha: { nombre: 'Garrucha', descripcion: 'Lleva cualquier cosa por el aire, sobre barrancos, ríos, cultivos y edificios: café, abono o costales. Entre más largo el cable, más cuesta; cada 24 casillas pone otra torre. Mueve 30 por minuto, y hasta 120 al mejorarla.', lado: 1, gira: true, traza: true },
  gancho: { nombre: 'Gancho filtro', corto: 'Gancho', descripcion: 'Un brazo que lleva solo el producto que escojas. Ponlo sobre un brazo para cambiarlo.', lado: 1, gira: true },
  ganchoLargo: { nombre: 'Gancho filtro largo', corto: 'Gancho largo', descripcion: 'Un brazo largo que lleva solo el producto que escojas: pasa por encima de una banda.', lado: 1, gira: true },
  lote: { nombre: 'Lote de Castillo', corto: 'Lote', descripcion: 'Resiste la roya. Da 6 kg de cereza por minuto; 10 con abono y 14 con abono premium.', lado: 3 },
  loteCaturra: { nombre: 'Lote de Caturra', corto: 'Caturra', descripcion: 'Rinde casi igual y paga 30 % más, pero le da roya: mantenlo abonado.', lado: 3 },
  loteSl28: { nombre: 'Lote de SL28', corto: 'SL28', descripcion: 'Rinde dos tercios y paga más del doble. Le da roya: mantenlo abonado.', lado: 3 },
  loteGeisha: { nombre: 'Lote de Geisha', corto: 'Geisha', descripcion: 'Rinde menos de la mitad y paga 4 veces más. Le da roya: mantenlo abonado.', lado: 3 },
  recibo: { nombre: 'Recibo', descripcion: 'Aquí pesan la cereza que cogen a mano. Trabajan 2 personas, y hasta 6 al mejorarlo.', lado: 2 },
  casa: { nombre: 'Casa de trabajadores', corto: 'Casa', descripcion: 'Viven 2 recolectores. Trabajan en el Recibo más cercano que tenga puesto.', lado: 2 },
  despulpadora: { nombre: 'Despulpadora', descripcion: 'Separa la cereza en baba y pulpa. Llévate las dos: si una se llena, para.', lado: 2 },
  despulpadoraHoney: { nombre: 'Despulpadora de honey', corto: 'Despulpadora', descripcion: 'Separa la cereza en baba de honey y un poco de pulpa. Llévate las dos: si una se llena, para.', lado: 2 },
  tanque: { nombre: 'Tanque', descripcion: 'Fermenta la baba.', lado: 2 },
  lavadora: { nombre: 'Lavadora', descripcion: 'Lava la baba fermentada.', lado: 2 },
  marquesina: { nombre: 'Marquesina', descripcion: 'Seca pergamino. Con baba sale honey y con cereza entera sale natural, si ya los desbloqueaste.', lado: 3 },
  biorreactor: { nombre: 'Biorreactor', corto: 'Biorreactor', descripcion: 'Fermenta la cereza entera sin oxígeno. Después va a las camas africanas.', lado: 2 },
  camas: { nombre: 'Camas africanas', corto: 'Camas', descripcion: 'El aire pasa por debajo de la malla: secan honey y natural un 30 % más rápido, y reciben la cereza del biorreactor.', lado: 3 },
  cofermentador: { nombre: 'Cofermentador', descripcion: 'Fermenta la cereza con una fruta de la Tienda: naranja, maracuyá o lulo, una a la vez. La fruta tapa la variedad: aprovecha el Castillo y guarda el fino.', lado: 2 },
  secadora: { nombre: 'Secadora mecánica', corto: 'Secadora', descripcion: 'Seca con aire tibio: el cofermentado, y también el lavado y el anaeróbico en la mitad del tiempo.', lado: 3 },
  compostera: { nombre: 'Compostera', descripcion: 'Convierte la pulpa en abono. Con cisco de la trilladora sale abono premium; el cisco solo también sirve, pero rinde menos. Lo que sobre se empaca y se vende.', lado: 2 },
  ensacadora: { nombre: 'Ensacadora', descripcion: 'Empaca un producto a la vez: cereza, pergamino, café verde o el abono que sobre. Tócala para escogerlo.', lado: 2 },
  muelle: { nombre: 'Despacho', descripcion: 'Lleva los costales al pueblo y te paga. Tócalo para escoger a quién venderle, y gíralo para que el transporte salga por otro lado.', lado: 3, gira: true },
  tienda: { nombre: 'Tienda', descripcion: 'Trae del pueblo fruta y abonos, y los paga solo. Empieza comprando en D1; al mejorarla compra en Olímpica y luego en Carulla, que llegan más rápido y traen más productos.', lado: 2 },
  trilladora: { nombre: 'Trilladora', descripcion: 'Le quita el cisco al café seco y deja café verde. Llévate los dos: si uno se llena, para.', lado: 2 },
  zaranda: { nombre: 'Zaranda', descripcion: 'Escoge el café verde lavado por tamaño y aparta la pasilla. Con dos seguidas haces doble selección: sale supremo.', lado: 2 },
  escogida: { nombre: 'Mesa de escogida', corto: 'Escogida', descripcion: 'Escogen el café verde a mano, grano por grano. Deja selecto el honey, el natural y el anaeróbico, y pasa el excelso a supremo.', lado: 2 },
  tostador: { nombre: 'Tostador', descripcion: 'Tuesta el supremo, los selectos (honey, natural y anaeróbico) y el cofermentado. La pasilla sale como café corriente.', lado: 2 },
  empacadora: { nombre: 'Empacadora de kilo', corto: 'De kilo', descripcion: 'Empaca el café tostado en bolsa de un kilo, para cafeterías. Cada paca lleva 20 bolsas. Tócala para escoger cuál.', lado: 2 },
  dosificadora: { nombre: 'Empacadora de 250 g', corto: 'De 250 g', descripcion: 'Empaca el café tostado en bolsa de 250 g con tu marca: paga 30 % más por kilo, pero va más despacio. Cada paca lleva 40 bolsas. El corriente no va aquí.', lado: 2 },
};

export interface FichaVariedad { nombre: string; /** Frente a Castillo. */ rinde: number; paga: number; roya: boolean; mejora?: IdMejora; /** Lo que recibe el cultivo. */ abonos: readonly Abono[]; /** Lo que tiene que tener a la vez para que sirva; si no hay, basta con cualquiera. */ juntos?: true }
/** Valores de juego: el orden entre variedades es real, las cifras no son mediciones. */
export const VARIEDADES: Record<Variedad, FichaVariedad> = {
  castillo: { nombre: 'Castillo', rinde: 1, paga: 1, roya: false, abonos: ['abonoPremium', 'abono'] },
  caturra: { nombre: 'Caturra', rinde: 0.95, paga: 1.3, roya: true, mejora: 'caturra', abonos: ['abonoPremium', 'abono'] },
  sl28: { nombre: 'SL28', rinde: 0.65, paga: 2.4, roya: true, mejora: 'sl28', abonos: ['abonoPremium'] },
  geisha: { nombre: 'Geisha', rinde: 0.4, paga: 4, roya: true, mejora: 'geisha', abonos: ['abonoPremium', 'fertilizante'], juntos: true },
};
export const esAbono = (t: string): t is Abono => t === 'abono' || t === 'abonoPremium' || t === 'fertilizante';
/** Gasta un kilo de lo mejor que haya y dice cuánto multiplica la cosecha; 0 si no hay con qué abonar esa variedad. */
export function abonar(c: Record<Abono, number>, v: Variedad): number {
  const { abonos, juntos } = VARIEDADES[v], usa = juntos ? (abonos.every((a) => c[a] > 0) ? abonos : []) : abonos.filter((a) => c[a] > 0).slice(0, 1);
  for (const a of usa) c[a]--;
  return !usa.length ? 0 : usa.includes('abonoPremium') ? LOTE.mejoraPremium : LOTE.mejoraAbono;
}
export const FINAS: readonly Fina[] = ['caturra', 'sl28', 'geisha'];
export const SIEMBRA: Record<TipoLote, Variedad> = { lote: 'castillo', loteCaturra: 'caturra', loteSl28: 'sl28', loteGeisha: 'geisha' };
const RESTOS: readonly string[] = ['pulpa', 'fertilizante', 'abono', 'abonoPremium', 'cisco', 'naranja', 'maracuya', 'lulo', 'bultoAbono', 'bultoPremium', 'pasilla', 'corriente', 'costalPasilla', 'cajaCorriente'];
/** El mismo producto en otra variedad; lo que no es café queda igual. */
export const deVariedad = (t: TipoBase, v: Variedad): TipoObjeto => (v === 'castillo' || RESTOS.includes(t) ? t : `${t as Cafe}_${v}`);
export const baseDe = (t: TipoObjeto) => t.split('_')[0] as TipoBase;

const NOMBRE_BASE: Record<TipoBase, string> = {
  cereza: 'Cereza', baba: 'Café en baba', babaHoney: 'Baba de honey', fermentada: 'Baba fermentada', humedo: 'Pergamino húmedo',
  seco: 'Pergamino seco', pulpa: 'Pulpa', abono: 'Abono', abonoPremium: 'Abono premium', fertilizante: 'Fertilizante',
  verde: 'Café verde', cisco: 'Cisco',
  secoHoney: 'Honey seco', secoNatural: 'Natural seco', verdeHoney: 'Verde honey', verdeNatural: 'Verde natural',
  cerezaBio: 'Cereza de biorreactor', secoBio: 'Natural anaeróbico seco', verdeBio: 'Verde anaeróbico',
  cerezaCofer: 'Cereza cofermentada', secoCofer: 'Cofermentado seco', verdeCofer: 'Verde cofermentado',
  excelso: 'Café excelso', supremo: 'Café supremo', pasilla: 'Pasilla', tostado: 'Café tostado', tostHoney: 'Honey tostado', tostNatural: 'Natural tostado', tostBio: 'Anaeróbico tostado', tostCofer: 'Cofermentado tostado', selHoney: 'Honey selecto', selNatural: 'Natural selecto', selBio: 'Anaeróbico selecto', corriente: 'Tostado corriente',
  naranja: 'Naranja', maracuya: 'Maracuyá', lulo: 'Lulo',
  costalCereza: 'Costal de cereza', costalHumedo: 'Costal de pergamino húmedo', costalSeco: 'Costal de pergamino seco', costalVerde: 'Costal de café verde',
  costalHoney: 'Costal de honey', costalNatural: 'Costal de natural', costalBio: 'Costal de anaeróbico', costalCofer: 'Costal de cofermentado',
  costalExcelso: 'Costal de excelso', costalSupremo: 'Costal de supremo', costalSelHoney: 'Costal de honey selecto', costalSelNatural: 'Costal de natural selecto', costalSelBio: 'Costal de anaeróbico selecto', costalPasilla: 'Costal de pasilla', cajaTostado: 'Café tostado en kilo', cajaHoney: 'Honey en kilo', cajaNatural: 'Natural en kilo', cajaBio: 'Anaeróbico en kilo', cajaCofer: 'Cofermentado en kilo', cajaCorriente: 'Café corriente en kilo', bolsaTostado: 'Café tostado de 250 g', bolsaHoney: 'Honey de 250 g', bolsaNatural: 'Natural de 250 g', bolsaBio: 'Anaeróbico de 250 g', bolsaCofer: 'Cofermentado de 250 g',
  bultoAbono: 'Bulto de abono', bultoPremium: 'Bulto de abono premium',
};
export const BASES = Object.keys(NOMBRE_BASE) as TipoBase[];
/** Repite una tabla para todas las variedades. */
const paraTodas = <T, S>(tabla: Partial<Record<TipoBase, T>>, hacer: (valor: T, v: Variedad, t: TipoBase) => S) => Object.fromEntries(
  (['castillo', ...FINAS] as const).flatMap((v) => (Object.entries(tabla) as [TipoBase, T][]).filter(([t]) => v === 'castillo' || !RESTOS.includes(t)).map(([t, x]) => [deVariedad(t, v), hacer(x, v, t)])));
export const NOMBRE_OBJETO = paraTodas(NOMBRE_BASE, (n, v) => (v === 'castillo' ? n : `${n} ${VARIEDADES[v].nombre}`)) as Record<TipoObjeto, string>;
/** Variedad de cada producto; null si no es café. */
export const VARIEDAD_DE = Object.fromEntries((Object.keys(NOMBRE_OBJETO) as TipoObjeto[]).map((t) => [t, RESTOS.includes(t) ? null : t.split('_')[1] ?? 'castillo'])) as Record<TipoObjeto, Variedad | null>;
export const deTodo = (f: Filtro): Variedad | null => (f.startsWith('todo_') ? f.slice(5) as Variedad : null);
export const pasaFiltro = (f: Filtro, t: TipoObjeto) => f === t || (f.startsWith('todo_') && VARIEDAD_DE[t] === f.slice(5));
export const nombreFiltro = (f: Filtro) => { const v = deTodo(f); return v ? `todo el ${VARIEDADES[v].nombre}` : NOMBRE_OBJETO[f as TipoObjeto]; };
export const suma = (i: Inventario) => Object.values(i).reduce((a, b) => a + b, 0);

/** Lo que antes iba en costal de 70 kg o en caja de 40: ahora va en la mitad, para que la plata llegue más seguido. */
export const FINO = /^(costal(Seco|Verde|Honey|Natural|Bio|Cofer|Excelso|Supremo|Sel|Pasilla)|caja)/;
/** Kilos que pesa una unidad; lo que no aparece pesa 1. */
export const PESO: Partial<Record<TipoObjeto, number>> = paraTodas({ costalCereza: 40, costalHumedo: 40, costalSeco: 20, costalVerde: 35, costalHoney: 35, costalNatural: 35, costalBio: 35, costalCofer: 35, costalExcelso: 35, costalSupremo: 35, costalSelHoney: 35, costalSelNatural: 35, costalSelBio: 35, cajaTostado: 20, cajaHoney: 20, cajaNatural: 20, cajaBio: 20, cajaCofer: 20, bolsaTostado: 10, bolsaHoney: 10, bolsaNatural: 10, bolsaBio: 10, bolsaCofer: 10, bultoAbono: 40, bultoPremium: 40, costalPasilla: 35, cajaCorriente: 20 }, (n) => n);
/** En el cofermentado manda la fruta: la variedad casi no se nota, y los compradores casi no la pagan. */
const conFruta = (t: TipoBase) => t === 'costalCofer' || t === 'cajaCofer' || t === 'bolsaCofer';
const PAGA_COFER: Record<Variedad, number> = { castillo: 1, caturra: 1.04, sl28: 1.08, geisha: 1.12 };
/** Monedas que paga cada costal. */
export const PRECIO = paraTodas({ costalCereza: 20, costalHumedo: 70, costalSeco: 100, costalVerde: 300, costalHoney: 425, costalNatural: 750, costalBio: 1100, costalCofer: 950, costalExcelso: 475, costalSupremo: 800, costalSelHoney: 600, costalSelNatural: 1075, costalSelBio: 1575, cajaTostado: 1200, cajaHoney: 900, cajaNatural: 1450, cajaBio: 1900, cajaCofer: 1300, bolsaTostado: 780, bolsaHoney: 585, bolsaNatural: 945, bolsaBio: 1235, bolsaCofer: 845, bultoAbono: 15, bultoPremium: 30, costalPasilla: 75, cajaCorriente: 100 }, (n, v, t) => Math.round(n * (conFruta(t) ? PAGA_COFER : { [v]: VARIEDADES[v].paga })[v]!)) as Record<TipoCostal, number>;

/** Los nombres de adentro son los de siempre, por las partidas guardadas: el «intermediario» es Starbucks y la «tostadora», Café Pergamino. */
export type IdComprador = 'federacion' | 'intermediario' | 'tostadora' | 'exportador';
export interface Comprador {
  nombre: string; dice: string;
  /** Veces el precio de la Federación; lo que no aparece no lo compra. */
  paga: Partial<Record<CostalBase, number>>; variedad: Record<Variedad, number>;
  /** Costales de café verde que hay que haber vendido para que se interese. */
  pide: number;
  /** Solo manda el carro con el viaje completo. */
  completo?: boolean;
}
/** Valores de juego. Cada uno es el mejor para algo: por eso puede convenir tener varios despachos. */
export const COMPRADORES: Record<IdComprador, Comprador> = {
  federacion: { nombre: 'La Federación', dice: 'Compra todo. Es la que mejor paga el pergamino húmedo, y el abono solo lo compra ella.', pide: 0, variedad: { castillo: 1, caturra: 1, sl28: 1, geisha: 1 },
    paga: { costalCereza: 1, costalHumedo: 1, costalSeco: 1, costalVerde: 1, costalHoney: 1, costalNatural: 1, costalBio: 1, costalCofer: 1, costalExcelso: 1, costalSupremo: 1, costalSelHoney: 1, costalSelNatural: 1, costalSelBio: 1, cajaTostado: 1, cajaHoney: 1, cajaNatural: 1, cajaBio: 1, cajaCofer: 1, bolsaTostado: 1, bolsaHoney: 1, bolsaNatural: 1, bolsaBio: 1, bolsaCofer: 1, bultoAbono: 1, bultoPremium: 1, costalPasilla: 1, cajaCorriente: 1 } },
  intermediario: { nombre: 'Starbucks', dice: 'Compra café corriente, y en cantidad: cereza, pasilla y tostado corriente. Nadie los paga mejor.', pide: 0, variedad: { castillo: 1, caturra: 0.85, sl28: 0.75, geisha: 0.7 },
    paga: { costalCereza: 1.35, costalPasilla: 1.4, cajaCorriente: 1.4 } },
  tostadora: { nombre: 'Café Pergamino', dice: 'Solo café verde del bueno. Le encantan el honey, el natural y el supremo; el cofermentado no lo compra.', pide: 3, variedad: { castillo: 1, caturra: 1.1, sl28: 1.2, geisha: 1.1 },
    paga: { costalVerde: 1.1, costalHoney: 1.25, costalNatural: 1.25, costalBio: 1.15, costalExcelso: 1.15, costalSupremo: 1.25, costalSelHoney: 1.25, costalSelNatural: 1.25, costalSelBio: 1.15 } },
  exportador: { nombre: 'Exportador', dice: 'Pergamino seco, café verde y tostado, en viaje completo. Paga el Geisha, el anaeróbico y el cofermentado como nadie.', pide: 15, completo: true, variedad: { castillo: 0.85, caturra: 1.1, sl28: 1.15, geisha: 1.3 },
    paga: { costalSeco: 1.2, costalVerde: 1.2, costalHoney: 1.2, costalNatural: 1.3, costalBio: 1.5, costalCofer: 1.2, costalExcelso: 1.15, costalSupremo: 1.15, costalSelHoney: 1.2, costalSelNatural: 1.3, costalSelBio: 1.5, cajaTostado: 1.2, cajaHoney: 1.2, cajaNatural: 1.2, cajaBio: 1.2, cajaCofer: 1.2, bolsaTostado: 1.2, bolsaHoney: 1.2, bolsaNatural: 1.2, bolsaBio: 1.2, bolsaCofer: 1.2 } },
};
/** Lo que paga un comprador por un costal; 0 si no lo compra. */
export const precioCon = (c: IdComprador, t: TipoCostal) => {
  const { paga, variedad } = COMPRADORES[c];
  const base = baseDe(t) as CostalBase;
  return Math.round(PRECIO[t] * (paga[base] ?? 0) * (conFruta(base) || base === 'costalSeco' ? 1 : variedad[VARIEDAD_DE[t] ?? 'castillo']));
};
export const esCostal = (t: TipoObjeto): t is TipoCostal => t in PRECIO;
export const pesoDe = (t: TipoObjeto) => PESO[t] ?? 1;

/** Las que empacan para vender: van con un producto a la vez. */
export const esEmpaque = (t: string | undefined): t is 'ensacadora' | 'empacadora' | 'dosificadora' => t === 'ensacadora' || t === 'empacadora' || t === 'dosificadora';
/** Cómo se llama lo que se vende: en qué viene empacado. */
export const envaseDe = (t: string) => (t.startsWith('caja') ? 'paca de 20 bolsas de un kilo' : t.startsWith('bolsa') ? 'paca de 40 bolsas de 250 g' : `${t[0] === 'b' ? 'bulto' : 'costal'} de ${pesoDe(t as TipoObjeto)} kg`);
export interface Receta { entra: Inventario; sale: Inventario; ticks: number; /** Hay que comprarla. */ mejora?: IdMejora; /** Solo se usa en partidas de antes de la 0.9.0 para no romper sus líneas de honey. */ heredada?: true }
/** Tiempos en pasos de simulación: 20 por segundo. */
const RECETAS_BASE: Record<TipoMaquina, readonly Receta[]> = {
  despulpadora: [{ entra: { cereza: 4 }, sale: { baba: 2, pulpa: 2 }, ticks: 80 }],
  despulpadoraHoney: [{ entra: { cereza: 4 }, sale: { babaHoney: 3, pulpa: 1 }, ticks: 80 }],
  tanque: [{ entra: { baba: 10 }, sale: { fermentada: 10 }, ticks: 1200 }],
  lavadora: [{ entra: { fermentada: 2 }, sale: { humedo: 2 }, ticks: 80 }],
  // El lavado seca más rápido; el natural se demora el doble porque la cereza va entera.
  marquesina: [
    { entra: { humedo: 10 }, sale: { seco: 5 }, ticks: 1200 },
    { entra: { baba: 10 }, sale: { secoHoney: 5 }, ticks: 1800, mejora: 'honey', heredada: true },
    { entra: { babaHoney: 15 }, sale: { secoHoney: 5 }, ticks: 1800, mejora: 'honey' },
    { entra: { cereza: 20 }, sale: { secoNatural: 5 }, ticks: 2400, mejora: 'natural' },
  ],
  biorreactor: [{ entra: { cereza: 20 }, sale: { cerezaBio: 20 }, ticks: 1800 }],
  camas: [
    { entra: { cerezaBio: 20 }, sale: { secoBio: 5 }, ticks: 1680 },
    { entra: { cereza: 20 }, sale: { secoNatural: 5 }, ticks: 1680, mejora: 'natural' },
    { entra: { baba: 10 }, sale: { secoHoney: 5 }, ticks: 1260, mejora: 'honey', heredada: true },
    { entra: { babaHoney: 15 }, sale: { secoHoney: 5 }, ticks: 1260, mejora: 'honey' },
  ],
  // La fruta más ácida cuesta más y fermenta más rápido.
  cofermentador: [
    { entra: { cereza: 18, lulo: 4 }, sale: { cerezaCofer: 18 }, ticks: 600 },
    { entra: { cereza: 18, maracuya: 4 }, sale: { cerezaCofer: 18 }, ticks: 900 },
    { entra: { cereza: 18, naranja: 6 }, sale: { cerezaCofer: 18 }, ticks: 1200 },
  ],
  secadora: [
    { entra: { cerezaCofer: 18 }, sale: { secoCofer: 5 }, ticks: 900 },
    { entra: { cerezaBio: 20 }, sale: { secoBio: 5 }, ticks: 900 },
    { entra: { humedo: 10 }, sale: { seco: 5 }, ticks: 600 },
  ],
  compostera: [
    { entra: { pulpa: 10, cisco: 2 }, sale: { abonoPremium: 4 }, ticks: 800 },
    // Donde solo se hace natural no hay pulpa: el cisco también se composta solo, pero rinde menos.
    { entra: { cisco: 10 }, sale: { abono: 2 }, ticks: 800 },
    { entra: { pulpa: 10 }, sale: { abono: 4 }, ticks: 800 },
  ],
  // La cáscara seca del natural pesa más: deja menos café y más cisco.
  trilladora: [
    { entra: { secoCofer: 4 }, sale: { verdeCofer: 2, cisco: 2 }, ticks: 160, mejora: 'cofer' },
    { entra: { secoBio: 4 }, sale: { verdeBio: 2, cisco: 2 }, ticks: 160, mejora: 'bio' },
    { entra: { secoNatural: 4 }, sale: { verdeNatural: 2, cisco: 2 }, ticks: 160, mejora: 'natural' },
    { entra: { secoHoney: 4 }, sale: { verdeHoney: 3, cisco: 1 }, ticks: 160, mejora: 'honey' },
    { entra: { seco: 4 }, sale: { verde: 3, cisco: 1 }, ticks: 160 },
  ],
  // Dos pasadas son la doble selección: la primera aparta por tamaño y la segunda, los defectos.
  zaranda: [
    { entra: { excelso: 10 }, sale: { supremo: 8, pasilla: 2 }, ticks: 200 },
    { entra: { verde: 10 }, sale: { excelso: 8, pasilla: 2 }, ticks: 200 },
  ],
  // A mano se pierde menos que en la zaranda, pero se demora más.
  escogida: [
    { entra: { verdeBio: 10 }, sale: { selBio: 9, pasilla: 1 }, ticks: 320 },
    { entra: { verdeNatural: 10 }, sale: { selNatural: 9, pasilla: 1 }, ticks: 320 },
    { entra: { verdeHoney: 10 }, sale: { selHoney: 9, pasilla: 1 }, ticks: 320 },
    { entra: { excelso: 10 }, sale: { supremo: 9, pasilla: 1 }, ticks: 320 },
  ],
  // Al tostar se va el agua: sale menos de lo que entra.
  tostador: [
    { entra: { supremo: 10 }, sale: { tostado: 8 }, ticks: 400 },
    { entra: { selHoney: 10 }, sale: { tostHoney: 8 }, ticks: 400 },
    { entra: { selNatural: 10 }, sale: { tostNatural: 8 }, ticks: 400 },
    { entra: { selBio: 10 }, sale: { tostBio: 8 }, ticks: 400 },
    { entra: { verdeCofer: 10 }, sale: { tostCofer: 8 }, ticks: 400, mejora: 'cofer' },
    { entra: { pasilla: 10 }, sale: { corriente: 8 }, ticks: 400 },
  ],
  // El tostado va en bolsa: una paca son 20 de un kilo o 40 de 250 g. La pequeña paga 30 % más por kilo, y se demora más.
  empacadora: [
    { entra: { tostado: 20 }, sale: { cajaTostado: 1 }, ticks: 240 },
    { entra: { tostHoney: 20 }, sale: { cajaHoney: 1 }, ticks: 240 },
    { entra: { tostNatural: 20 }, sale: { cajaNatural: 1 }, ticks: 240 },
    { entra: { tostBio: 20 }, sale: { cajaBio: 1 }, ticks: 240 },
    { entra: { tostCofer: 20 }, sale: { cajaCofer: 1 }, ticks: 240 },
    { entra: { corriente: 20 }, sale: { cajaCorriente: 1 }, ticks: 240 },
  ],
  dosificadora: [
    { entra: { tostado: 10 }, sale: { bolsaTostado: 1 }, ticks: 400 },
    { entra: { tostHoney: 10 }, sale: { bolsaHoney: 1 }, ticks: 400 },
    { entra: { tostNatural: 10 }, sale: { bolsaNatural: 1 }, ticks: 400 },
    { entra: { tostBio: 10 }, sale: { bolsaBio: 1 }, ticks: 400 },
    { entra: { tostCofer: 10 }, sale: { bolsaCofer: 1 }, ticks: 400 },
  ],
  // De la que mejor paga a la que menos.
  ensacadora: [
    { entra: { selBio: 35 }, sale: { costalSelBio: 1 }, ticks: 160, mejora: 'seleccion' },
    { entra: { selNatural: 35 }, sale: { costalSelNatural: 1 }, ticks: 160, mejora: 'seleccion' },
    { entra: { selHoney: 35 }, sale: { costalSelHoney: 1 }, ticks: 160, mejora: 'seleccion' },
    { entra: { verdeCofer: 35 }, sale: { costalCofer: 1 }, ticks: 160, mejora: 'cofer' },
    { entra: { verdeBio: 35 }, sale: { costalBio: 1 }, ticks: 160, mejora: 'bio' },
    { entra: { verdeNatural: 35 }, sale: { costalNatural: 1 }, ticks: 160, mejora: 'natural' },
    { entra: { verdeHoney: 35 }, sale: { costalHoney: 1 }, ticks: 160, mejora: 'honey' },
    { entra: { verde: 35 }, sale: { costalVerde: 1 }, ticks: 160 },
    { entra: { seco: 20 }, sale: { costalSeco: 1 }, ticks: 160 },
    { entra: { humedo: 40 }, sale: { costalHumedo: 1 }, ticks: 160 },
    { entra: { cereza: 40 }, sale: { costalCereza: 1 }, ticks: 160 },
    { entra: { supremo: 35 }, sale: { costalSupremo: 1 }, ticks: 160, mejora: 'seleccion' },
    { entra: { excelso: 35 }, sale: { costalExcelso: 1 }, ticks: 160, mejora: 'seleccion' },
    { entra: { pasilla: 35 }, sale: { costalPasilla: 1 }, ticks: 160, mejora: 'seleccion' },
    { entra: { abonoPremium: 40 }, sale: { bultoPremium: 1 }, ticks: 160 },
    { entra: { abono: 40 }, sale: { bultoAbono: 1 }, ticks: 160 },
  ],
};
/**
 * Cada variedad se procesa aparte, aunque lleguen mezcladas: una receta por variedad.
 * Van primero las finas, y al empacar, lo que mejor paga. Castillo queda de último.
 */
const conVariedades = (t: TipoMaquina): Receta[] => {
  if (t === 'compostera') return [...RECETAS_BASE[t]];
  const cambiar = (i: Inventario, v: Variedad): Inventario => Object.fromEntries((Object.entries(i) as [TipoBase, number][]).map(([o, n]) => [deVariedad(o, v), n]));
  const todas = (['geisha', 'sl28', 'caturra', 'castillo'] as const).flatMap((v) => RECETAS_BASE[t].filter((r) => v === 'castillo' || !Object.keys(r.sale).every((o) => RESTOS.includes(o))).map((r) => ({ ...r, entra: cambiar(r.entra, v), sale: cambiar(r.sale, v) })));
  const paga = (r: Receta) => PRECIO[Object.keys(r.sale)[0] as TipoCostal];
  return esEmpaque(t) ? todas.sort((a, b) => paga(b) - paga(a)) : todas;
};
export const RECETAS = Object.fromEntries((Object.keys(RECETAS_BASE) as TipoMaquina[]).map((t) => [t, conVariedades(t)])) as unknown as Record<TipoMaquina, readonly [Receta, ...Receta[]]>;
/** Cuántas tandas caben a la entrada y a la salida de una máquina. */
export const TANDAS = { entrada: 2, salida: 3 };

export const LOTE = { ticksPorKilo: 200, maximo: 30, inicial: 15, mejoraAbono: 10 / 6, mejoraPremium: 14 / 6, abonoMaximo: 5, ticksPorAbono: 1200 };
/** Sin abono, una variedad delicada se llena de roya en `ticks` y pierde hasta `resta` de la cosecha. El abono la cura `cura` veces más rápido. */
export const ROYA = { ticks: 12000, resta: 0.5, cura: 10, avisa: 0.4, fumigar: 10 };
/** Monedas que cuesta la semilla de cada mata. El primer campo pequeño de Castillo lo regala el abuelo. */
export const SEMILLA: Record<Variedad, number> = { castillo: 1, caturra: 4, sl28: 10, geisha: 20 };
export const REGALO = 30;
/** Una mata tarda `crece` en dar café; después carga `kilos` cada `ticks`: 9 matas dan lo mismo que un lote del Valle. */
export const MATA = { crece: 1200, ticks: 3600, kilos: 2 };
export const RECIBO = { cupoPorPersona: 30, minimo: 60 };
/** `paso` en casillas; `corta`, lo que demora en cosechar una mata; `rinde`, kilos por minuto medidos con el café cerca. */
export const RECOLECTOR = { canasto: 12, paso: 0.09, corta: 90, rinde: 20 };
/** Medio ciclo sin mejorar: 20 de ida y 20 de vuelta dan 30 viajes por minuto, lo mismo que la banda de su nivel. */
export const esTipoBrazo = (t: string | null | undefined): t is TipoBrazo => !!t && t in BRAZO;
/** Los que llevan solo lo que se escoja. */
export const esGancho = (t: string | null | undefined): t is 'gancho' | 'ganchoLargo' => t === 'gancho' || t === 'ganchoLargo';
/** Los que alcanzan a dos casillas. */
export const esLargo = (t: string | null | undefined): t is 'largo' | 'ganchoLargo' => t === 'largo' || t === 'ganchoLargo';
export const BRAZO: Record<TipoBrazo, { ticksGiro: number; alcance: number }> = {
  brazo: { ticksGiro: 20, alcance: 1 },
  largo: { ticksGiro: 20, alcance: 2 },
  gancho: { ticksGiro: 20, alcance: 1 },
  ganchoLargo: { ticksGiro: 20, alcance: 2 },
};
/** Unidades que avanza un objeto en cada paso. El divisor y el filtro van más rápido que cualquier banda, para no frenarla. */
export const VELOCIDAD: Record<TipoBanda, number> = { banda: 0.25, subterraneo: 0.25, divisor: 2, filtro: 2, puente: 0.25, garrucha: 0.25 };
/** Las que hacen línea: van a la misma velocidad y se mejoran juntas. */
const TRAMOS: readonly string[] = ['banda', 'puente', 'subterraneo', 'garrucha'];
export const esTramo = (t: string) => TRAMOS.includes(t);
/** Las que van en pareja, de una boca a la otra, y hasta dónde llegan. */
export const ALCANCE: Partial<Record<TipoEdificio, number>> = { subterraneo: 6, garrucha: 24 };
/** Lo que vale cada casilla de cable de la garrucha, aparte de las torres. */
export const CABLE = 2;
/** Lo que alcanza de verdad: la subterránea llega 2 casillas más lejos en cada nivel. */
export const alcanceDe = (t: TipoEdificio, nivel: Niveles = {}) => (ALCANCE[t] ?? 0) + (t === 'subterraneo' ? 2 * (nivel.paso ?? 0) : 0);
/** Lo que gasta agua trabaja más rápido cerca de un pozo. */
export const POZO = { alcance: 7, rinde: 1.5, usan: ['tanque', 'lavadora'] as readonly TipoEdificio[] };
/** Costales por viaje de cada transporte; caben dos viajes en espera. `carga` es la del primero. */
export const MUELLE = { ticksViaje: 400, carga: 4 };
export const TRANSPORTES = [{ nombre: 'Willys', carga: MUELLE.carga }, { nombre: 'camión de Servientrega', carga: 8 }, { nombre: 'avión de Avianca Cargo', carga: 12 }] as const;
export const transporteDe = (m: { nivel: Niveles }) => TRANSPORTES[m.nivel.trato ?? 0]!;
/** Cómo se llama lo que hace cada nivel en las piezas que cambian de cara. */
export const ETAPAS: Partial<Record<TipoEdificio, readonly [string, string, string]>> = {
  escogida: ['Dos personas', 'Tres personas', 'Cuatro personas'], ensacadora: ['Bolsa de papel', 'Costal de fique', 'Empaque al vacío'], muelle: ['Willys', 'Servientrega', 'Avianca Cargo'], bodega: ['Rancho', 'Bodega', 'Bodegón'],
  compostera: ['Un cajón', 'Dos cajones', 'De ladrillo'], despulpadora: ['A mano', 'Con motor', 'Módulo de acero'], despulpadoraHoney: ['A mano', 'Con motor', 'Módulo de acero'], tanque: ['Una tina', 'Dos tinas', 'Cono de acero'], lavadora: ['Pala', 'Rastrillo', 'Canal redondo'],
  brazo: ['De palo', 'De hierro', 'Robot'], largo: ['De palo', 'De hierro', 'Robot'], gancho: ['De palo', 'De hierro', 'Robot'], ganchoLargo: ['De palo', 'De hierro', 'Robot'],
  marquesina: ['De guadua', 'De teja', 'Invernadero'], camas: ['Una cama', 'Dos camas', 'Tres camas'], biorreactor: ['Caneca', 'Tres canecas', 'Tanques de acero'], cofermentador: ['Caneca', 'Con embudo', 'Automático'],
  trilladora: ['De volante', 'Con motor', 'Con ventilador'], zaranda: ['Colgada', 'Vibratoria', 'Tres mallas'], secadora: ['Estática', 'De gas', 'Rotativa'], tostador: ['Manual', 'De tambor', 'Con plato'], empacadora: ['Con báscula', 'Canal inclinado', 'Línea automática'], dosificadora: ['Al vacío', 'De rollo', 'Multicabezal'], tienda: ['D1', 'Olímpica', 'Carulla'],
};
/** La Tienda pide sola: en cada viaje trae `trae` kilos si caben y hay con qué pagarlos. */
export const TIENDA = { ticksViaje: 600, trae: 20, cupo: 60 };
/** La Tienda compra en una cadena por nivel: cada una llega más rápido y trae productos que la anterior no tiene. */
export const CADENAS = [{ nombre: 'D1', rapidez: 1 }, { nombre: 'Olímpica', rapidez: 1.5 }, { nombre: 'Carulla', rapidez: 2.5 }] as const;
interface EsTienda { nivel: Niveles }
export const cadenaDe = (t: EsTienda) => CADENAS[t.nivel.ritmo ?? 0]!;
export const ticksPedido = (t: EsTienda) => Math.round(TIENDA.ticksViaje / cadenaDe(t).rapidez);
export const pagoPedido = (que: Insumo) => INSUMOS[que].precio * TIENDA.trae;
/** Si la cadena de su nivel ya vende eso. */
export const surte = (t: EsTienda, que: Insumo) => (t.nivel.ritmo ?? 0) >= INSUMOS[que].nivel;
export const FRUTAS = ['naranja', 'maracuya', 'lulo'] as const;
export type Fruta = (typeof FRUTAS)[number];
export const esFruta = (t: string): t is Fruta => (FRUTAS as readonly string[]).includes(t);
/** Monedas por kilo, y desde qué nivel de la Tienda se consigue. Van en orden: una fila de frutas y otra de abonos, de la cadena sencilla a la mejor surtida. */
export const INSUMOS: Record<Insumo, { precio: number; nivel: 0 | 1 | 2; dice: string }> = {
  naranja: { precio: 2, nivel: 0, dice: 'La más barata. Pide 6 kg por tanda y fermenta despacio.' },
  maracuya: { precio: 4, nivel: 1, dice: 'Pide 4 kg por tanda y fermenta más rápido.' },
  lulo: { precio: 5, nivel: 2, dice: 'La más cara: 4 kg por tanda y fermenta el doble de rápido que la naranja.' },
  abono: { precio: 3, nivel: 0, dice: 'Para abonar sin compostera, o cuando la pulpa no alcanza.' },
  abonoPremium: { precio: 8, nivel: 1, dice: 'Para no esperar a la compostera. Hacerlo en la finca, con pulpa y cisco, sale gratis.' },
  fertilizante: { precio: 10, nivel: 2, dice: 'Para el Geisha: solo se abona con esto y abono premium a la vez.' },
};

/** Monedas que cuesta poner cada pieza. Al quitarla se devuelve todo. En una región con campos la semilla se cobra por mata. */
export const COSTO: Record<TipoEdificio, number> = {
  banda: 1, subterraneo: 4, divisor: 5, filtro: 5, puente: 12, garrucha: 40, brazo: 4, largo: 6, gancho: 15, ganchoLargo: 18, bodega: 15,
  lote: 9, loteCaturra: 36, loteSl28: 90, loteGeisha: 180, recibo: 30, casa: 40, compostera: 20,
  despulpadora: 20, despulpadoraHoney: 80, tanque: 20, lavadora: 20, marquesina: 25, biorreactor: 250, camas: 80,
  cofermentador: 400, secadora: 500, tienda: 80,
  ensacadora: 15, muelle: 400, trilladora: 60, zaranda: 150, escogida: 200, tostador: 400, empacadora: 250, dosificadora: 600,
};
/** Las primeras no cuestan: con ellas siempre se puede armar una línea que venda. */
export const GRATIS: Partial<Record<TipoEdificio, number>> = { lote: 3, recibo: 1, casa: 1, brazo: 6, banda: 25, ensacadora: 1, muelle: 1, despulpadora: 1, tanque: 1, lavadora: 1 };
/** Después del Valle solo viene lo justo para vender cereza: así nadie queda sin salida. Lo demás se paga con la plata de llegada. */
export const GRATIS_LUEGO: Partial<Record<TipoEdificio, number>> = { recibo: 1, casa: 1, brazo: 3, ensacadora: 1, muelle: 1 };
/** Lo que deja el abuelo para arrancar. */
export const HERENCIA = 60;

/** Lo que se puede mejorar de una pieza ya puesta. */
export type Pista = 'gente' | 'puestos' | 'oficio' | 'alcance' | 'ritmo' | 'cupo' | 'trato' | 'paso';
export interface FichaPista { nombre: string; valores: readonly number[]; /** Lo que cuesta pasar a cada nivel; en `ritmo`, veces el costo de la pieza. */ precios: readonly number[]; ver: (v: number) => string }
const porciento = (v: number) => `${Math.round(v * 100)} %`;
export const PISTAS: Record<Pista, FichaPista> = {
  gente: { nombre: 'Recolectores', valores: [2, 3, 4], precios: [20, 30], ver: String },
  puestos: { nombre: 'Puestos', valores: [2, 4, 6], precios: [30, 70], ver: (v) => `${v} personas` },
  oficio: { nombre: 'Rapidez al coger', valores: [1, 1.5, 2.25], precios: [40, 110], ver: porciento },
  alcance: { nombre: 'Hasta dónde van', valores: [10, 14, 18], precios: [30, 70], ver: (v) => `${v} casillas` },
  ritmo: { nombre: 'Velocidad', valores: [1, 1.5, 2], precios: [1, 3], ver: porciento },
  // Cada nivel dobla: 30, 60 y 120 por minuto, igual en bandas y en brazos.
  paso: { nombre: 'Velocidad', valores: [1, 2, 4], precios: [1, 3], ver: porciento },
  cupo: { nombre: 'Capacidad', valores: [1000, 2000, 4000], precios: [30, 90], ver: (v) => `${v.toLocaleString('de-DE')} kg` },
  trato: { nombre: 'Transporte', valores: [1, 1.06, 1.12], precios: [120, 1200], ver: (v) => `${TRANSPORTES[Math.round((v - 1) / 0.06)]!.carga} costales${v > 1 ? `, +${Math.round((v - 1) * 100)} %` : ''}` },
};
export const pistasDe = (t: TipoEdificio): readonly Pista[] => (t === 'recibo' ? ['puestos', 'oficio', 'alcance'] : t === 'casa' ? ['gente'] : t === 'bodega' ? ['cupo'] : t === 'muelle' ? ['trato'] : esTramo(t) || t in BRAZO ? ['paso'] : t in RECETAS || t === 'tienda' ? ['ritmo'] : []);
export type Niveles = Partial<Record<Pista, number>>;
export const valorDe = (e: { nivel?: Niveles }, p: Pista) => PISTAS[p].valores[e.nivel?.[p] ?? 0]!;
/** Medio ciclo de un brazo con sus mejoras. */
export const giroDe = (b: { tipo: TipoBrazo; nivel: Niveles }) => Math.round(BRAZO[b.tipo].ticksGiro / valorDe(b, 'paso'));
/** Lo que avanza un objeto en cada paso sobre esa banda. */
export const velocidadDe = (b: { tipo: TipoBanda; nivel: Niveles }) => VELOCIDAD[b.tipo] * (esTramo(b.tipo) && b.nivel.paso ? valorDe(b, 'paso') : 1);
/** Unidades por minuto que mueve una banda o un brazo en un nivel. */
export const mueve = (tipo: TipoBanda | TipoBrazo, n: number) => (tipo in BRAZO ? Math.round(600 / giroDe({ tipo: tipo as TipoBrazo, nivel: { paso: n } })) : 120 * velocidadDe({ tipo: tipo as TipoBanda, nivel: { paso: n } }));
/** Lo que sube el precio de un costal según cómo se empacó, y lo que cuesta cada paso. */
export const EMPACADO = { suma: [0, 0.05, 0.1], precios: [60, 400] } as const;
export const empacadoDe = (e: { nivel: Niveles }) => EMPACADO.suma[e.nivel.ritmo ?? 0]!;
/** Cómo se lee un nivel; el empaque dice también cuánto suma. */
export const verNivel = (t: TipoEdificio, p: Pista, n: number) => t === 'tienda' ? `${TIENDA.ticksViaje / CADENAS[n]!.rapidez / 20} s` : PISTAS[p].ver(PISTAS[p].valores[n]!) + (esEmpaque(t) && n ? `, paga +${porciento(EMPACADO.suma[n]!)}` : '');
/** Precio del nivel que sigue, o null si ya está al máximo. */
export const precioNivel = (e: { tipo: TipoEdificio; nivel: Niveles }, p: Pista): number | null => {
  if (e.tipo === 'ensacadora') return EMPACADO.precios[e.nivel[p] ?? 0] ?? null;
  const n = PISTAS[p].precios[e.nivel[p] ?? 0];
  return n === undefined ? null : p === 'ritmo' || p === 'paso' ? n * (e.tipo === 'garrucha' ? COSTO.garrucha / 2 : COSTO[e.tipo]) : n; // La torre ya es cara: mejorarla vale la mitad.
};

/** Lo que vale llevar una pieza de unas mejoras a otras. */
export const precioHasta = (tipo: TipoEdificio, hasta: Niveles = {}, desde: Niveles = {}) => pistasDe(tipo).reduce((total, p) => {
  for (let n = desde[p] ?? 0; n < (hasta[p] ?? 0); n++) total += precioNivel({ tipo, nivel: { [p]: n } }, p) ?? 0;
  return total;
}, 0);

/** Una pieza con todo en ese nivel (0, 1 o 2). */
export const todoEn = (tipo: TipoEdificio, n: number): Niveles => (n ? Object.fromEntries(pistasDe(tipo).map((p) => [p, Math.min(n, PISTAS[p].precios.length)])) : {});

/** Producción del cafetal según la franja de altura. */
export function franja(altura: number): { nombre: string; produccion: number } {
  if (altura <= 2) return { nombre: 'Tierra plana', produccion: 1 };
  if (altura <= 3) return { nombre: 'Media ladera', produccion: 0.9 };
  if (altura <= 4) return { nombre: 'Ladera alta', produccion: 0.75 };
  return { nombre: 'Lote de altura', produccion: 0.6 };
}

/** Todo lo que una máquina puede recibir, con lo que pide cada tanda. */
const ENTRADAS = Object.fromEntries((Object.keys(RECETAS) as TipoMaquina[]).map((t) => [t, Object.assign({}, ...RECETAS[t].map((r) => r.entra))])) as Record<TipoMaquina, Inventario>;
export const entradasDe = (t: TipoMaquina) => ENTRADAS[t];
/** Cuánto de cada producto cabe a la salida: lo de la receta que más deja. */
const topes = (t: TipoMaquina): Inventario => {
  const tope: Inventario = {};
  for (const r of RECETAS[t]) for (const [o, n] of Object.entries(r.sale) as [TipoObjeto, number][]) tope[o] = Math.max(tope[o] ?? 0, n * TANDAS.salida);
  return tope;
};
const TOPES = Object.fromEntries((Object.keys(RECETAS) as TipoMaquina[]).map((t) => [t, topes(t)])) as Record<TipoMaquina, Inventario>;
export const topesDe = (t: TipoMaquina) => TOPES[t];
