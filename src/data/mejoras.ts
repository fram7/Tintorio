import type { TipoEdificio } from './catalogo';

/** Lo único que se tiene al empezar. */
export const INICIALES: readonly TipoEdificio[] = ['lote', 'banda', 'brazo', 'ensacadora', 'muelle', 'recibo', 'casa', 'despulpadora', 'tanque', 'lavadora'];

export type IdMejora = 'bodega' | 'cruces' | 'puente' | 'reparto' | 'abono' | 'secado' | 'trilla' | 'gancho' | 'honey' | 'natural' | 'caturra' | 'sl28' | 'geisha' | 'camas' | 'bio' | 'tienda' | 'cofer' | 'garrucha' | 'seleccion' | 'tostado' | 'marca';
export interface Mejora { id: IdMejora; nombre: string; efecto: string; precio: number; /** Vacío si solo enseña un proceso nuevo a las máquinas que ya hay. */ abre: TipoEdificio[]; /** Lo que hay que tener antes; puede ser una o varias. */ pide?: IdMejora | readonly IdMejora[] }
/** Los requisitos de una mejora, siempre en lista. */
export const requisitos = (x: Mejora): readonly IdMejora[] => !x.pide ? [] : typeof x.pide === 'string' ? [x.pide] : x.pide;

/** En el orden en que conviene comprarlas. */
export const MEJORAS: readonly Mejora[] = [
  { id: 'bodega', nombre: 'Bodega', efecto: 'Guarda 1.000 kg de un solo producto, y se puede ampliar. Desde ahora la pulpa ya no se bota sola: sácala a una bodega.', precio: 30, abre: ['bodega'] },
  { id: 'cruces', nombre: 'Cruces', efecto: 'Pasa el café por debajo o por encima de otra banda.', precio: 60, abre: ['subterraneo', 'largo'] },
  { id: 'puente', nombre: 'Puente', efecto: 'Cruza la quebrada o el río por encima. Al arrastrar una banda sobre el agua, se arma solo.', precio: 90, abre: ['puente'], pide: 'cruces' },
  { id: 'reparto', nombre: 'Divisor y filtro', efecto: 'Reparte y separa lo que va por la banda.', precio: 150, abre: ['divisor', 'filtro'] },
  { id: 'abono', nombre: 'Abono', efecto: 'Convierte la pulpa en abono: el café da un 66 % más, y más aún si le mezclas cisco. Se lleva a las matas con un brazo, y el que sobre se ensaca y se vende.', precio: 130, abre: ['compostera'] },
  { id: 'gancho', nombre: 'Gancho filtro', efecto: 'Un brazo que lleva solo lo que escojas. Viene corto y largo.', precio: 250, abre: ['gancho', 'ganchoLargo'], pide: 'reparto' },
  { id: 'garrucha', nombre: 'Garrucha', efecto: 'Un cable entre dos torres: café, abono o costales cruzan cañones, ríos y edificios por el aire.', precio: 300, abre: ['garrucha'], pide: 'puente' },
  { id: 'secado', nombre: 'Secado', efecto: 'El pergamino seco paga más que el húmedo.', precio: 180, abre: ['marquesina'] },
  { id: 'caturra', nombre: 'Semilla de Caturra', efecto: 'Paga 30 % más que Castillo, pero le da roya: con abono no le vuelve; fumigar dura poco. Siémbralo tocando un campo.', precio: 300, abre: ['loteCaturra'] },
  { id: 'trilla', nombre: 'Café de exportación', efecto: 'Trilla el pergamino: el café verde es el que mejor paga.', precio: 450, abre: ['trilladora'], pide: 'secado' },
  { id: 'honey', nombre: 'Proceso honey', efecto: 'La despulpadora de honey deja la baba pegada al grano, sin tanque ni lavadora: seca más lento y paga más. Sale menos pulpa. Mejor en una línea nueva.', precio: 1600, abre: ['despulpadoraHoney'], pide: 'trilla' },
  { id: 'seleccion', nombre: 'Doble selección', efecto: 'La zaranda escoge el lavado: una pasada da excelso y dos, supremo. La mesa de escogida, a mano, deja selectos el honey y el natural.', precio: 1000, abre: ['zaranda', 'escogida'], pide: 'trilla' },
  { id: 'camas', nombre: 'Camas africanas', efecto: 'Malla elevada con aire por debajo: honey y natural secan un 30 % más rápido.', precio: 1500, abre: ['camas'], pide: 'honey' },
  { id: 'natural', nombre: 'Proceso natural', efecto: 'Seca la cereza entera en la marquesina, sin despulparla. Es el más lento y paga más que el honey, pero no deja pulpa.', precio: 2500, abre: [], pide: 'honey' },
  { id: 'bio', nombre: 'Natural en biorreactor', efecto: 'Fermenta la cereza sin oxígeno y sécala en camas africanas: paga mucho más que el natural.', precio: 4000, abre: ['biorreactor'], pide: 'natural' },
  { id: 'tienda', nombre: 'Tienda', efecto: 'Compra afuera lo que la finca no da: fruta y abonos. El pedido llega y se paga solo. Al subirla de nivel trae más productos.', precio: 500, abre: ['tienda'], pide: 'abono' },
  { id: 'cofer', nombre: 'Cofermentado', efecto: 'Fermenta la cereza con fruta de la Tienda y sácale sabor a un café sencillo. No es el más caro, pero sale rápido y con pocas máquinas.', precio: 3500, abre: ['cofermentador', 'secadora'], pide: ['tienda', 'natural'] },
  { id: 'tostado', nombre: 'Tostado en la finca', efecto: 'Tuesta el supremo, los selectos y el cofermentado, y véndelos en bolsa de un kilo. La pasilla sale como café corriente.', precio: 2000, abre: ['tostador', 'empacadora'], pide: 'seleccion' },
  { id: 'marca', nombre: 'Marca propia', efecto: 'Empaca el tostado en bolsa de 250 g, con el nombre de la finca. Paga 30 % más por kilo, pero va más despacio.', precio: 3000, abre: ['dosificadora'], pide: 'tostado' },
  { id: 'sl28', nombre: 'Semilla de SL28', efecto: 'El café de Kenia, con sabor a mora. Rinde dos tercios y paga más del doble que Castillo. Le da roya y solo recibe abono premium.', precio: 1200, abre: ['loteSl28'], pide: 'caturra' },
  { id: 'geisha', nombre: 'Semilla de Geisha', efecto: 'El más fino de todos: rinde menos de la mitad y paga 4 veces más. Le da roya: pide abono premium y, a la vez, fertilizante de la Tienda en nivel 3.', precio: 2500, abre: ['loteGeisha'], pide: 'sl28' },
];

/** Lugar de cada mejora en el árbol: columna y fila. Las que no piden nada cuelgan de la finca, en la fila 0. */
export const ARBOL: Record<IdMejora, readonly [number, number]> = {
  caturra: [0, 1], bodega: [1, 1], secado: [2, 1], cruces: [3, 1], reparto: [4, 1],
  sl28: [0, 2], abono: [1, 2], trilla: [2, 2], puente: [3, 2], gancho: [4, 2],
  geisha: [0, 3], tienda: [1, 3], honey: [2, 3], garrucha: [3, 3],
  natural: [2, 4], seleccion: [3, 4], camas: [4, 4],
  bio: [4, 5], tostado: [3, 5],
  marca: [3, 6],
  cofer: [2, 7],
};
