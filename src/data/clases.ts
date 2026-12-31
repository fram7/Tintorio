import type { IdComprador, TipoEdificio, TipoObjeto } from './catalogo';
import type { Leccion, Sitio } from './escuela';
import type { IdMejora } from './mejoras';

/** Las clases aparte: cómo se hace cada café especial, en un terreno de práctica con el cafetal, el Recibo y la casa ya puestos. */
export type IdClase = 'honey' | 'natural' | 'bio' | 'cofer';
/** Un brazo que el abuelo pone solo, para que la clase sea sobre el camino del café y no sobre los brazos. */
export type BrazoPuesto = readonly [x: number, y: number, dir: 0 | 1 | 2 | 3];
export interface Paso extends Leccion { brazos?: readonly BrazoPuesto[] }
export interface Clase {
  mejora: IdMejora; nombre: string;
  /** Lo que dice la invitación. */ invita: string;
  /** El camino, para dibujarlo. */ camino: readonly TipoEdificio[];
  comprador: IdComprador; costal: TipoObjeto;
  /** Dónde queda la que seca y qué sale de ella: al final se adelanta, para que nadie espere varios minutos. */ seca: Sitio; seco: TipoObjeto;
  pasos: readonly Paso[];
  /** Lo que conviene recordar. */ repaso: readonly string[];
}
const TODO: Sitio = { x: 29, y: 42, w: 17, h: 9 }, s = (x: number, y: number, w: number): Sitio => ({ x, y, w, h: w });
/** El final es igual en todas: trillar, ensacar, vender y mirar. `x` es donde va la trilladora. */
const final = (x: number, dice: string, quien: string, logra: string): Paso[] => [
  { id: 'trilladora', dice, haz: 'Pon la Trilladora: le quita el cisco.', pieza: 'trilladora', modo: 'pon', sitio: s(x, 45, 2), ver: { x: x - 5, y: 43, w: 11, h: 7 }, brazos: [[x - 1, 45, 0]] },
  { id: 'ensacadora', dice: 'Ya es café verde.', haz: 'Pon la Ensacadora.', pieza: 'ensacadora', modo: 'pon', sitio: s(x + 3, 46, 2), ver: { x: x - 4, y: 43, w: 11, h: 8 }, brazos: [[x + 2, 46, 0]] },
  { id: 'despacho', dice: quien, haz: 'Pon el Despacho.', pieza: 'muelle', modo: 'pon', sitio: s(x - 1, 47, 3), ver: { x: x - 4, y: 43, w: 11, h: 8 }, brazos: [[x + 2, 47, 2]] },
  { id: 'vende', dice: 'Ahora mira el recorrido. En tu finca se demora más: aquí lo apuro.', ver: TODO, logra },
];
const FERMENTA = s(33, 45, 2), LEJOS = s(36, 45, 3), CERCA = s(33, 45, 3), VER = { x: 29, y: 43, w: 11, h: 7 };

export const CLASES: Record<IdClase, Clase> = {
  honey: {
    mejora: 'honey', nombre: 'Honey', invita: 'Se seca con la baba puesta: sin tanque y sin lavadora. ¿Te muestro?', camino: ['despulpadoraHoney', 'marquesina', 'trilladora', 'ensacadora'],
    comprador: 'tostadora', costal: 'costalHoney', seca: LEJOS, seco: 'secoHoney',
    pasos: [
      { id: 'despulpadora', dice: 'Aquí ya recogen café. Tú pones las máquinas y yo los brazos.', haz: 'Pon la Despulpadora.', pieza: 'despulpadoraHoney', modo: 'pon', sitio: FERMENTA, ver: VER, brazos: [[32, 45, 0]] },
      { id: 'seca', dice: 'El honey se seca con la baba: no va al tanque ni a la lavadora.', haz: 'Pon la Marquesina, de una vez.', pieza: 'marquesina', modo: 'pon', sitio: LEJOS, ver: VER, brazos: [[35, 45, 0]] },
      { id: 'pulpa', dice: 'La cáscara también sale de ahí. Si nadie se la lleva, la despulpadora para.', haz: 'Pon la Compostera: la vuelve abono.', pieza: 'compostera', modo: 'pon', sitio: s(33, 48, 2), ver: VER, brazos: [[33, 47, 1]] },
      ...final(40, 'Ya está seco.', 'Starbucks no compra honey. Café Pergamino sí, y lo paga mejor que el lavado.', '¡Vendiste tu primer honey!'),
    ],
    repaso: ['De la despulpadora va derecho a secar', 'También se seca en camas africanas, y más rápido', 'La pulpa va aparte, a la compostera: si se llena, la despulpadora para'],
  },
  natural: {
    mejora: 'natural', nombre: 'Natural', invita: 'Es el más sencillo: la cereza entera se va derecho a secar. ¿Te muestro?', camino: ['recibo', 'camas', 'trilladora', 'ensacadora'],
    comprador: 'tostadora', costal: 'costalNatural', seca: CERCA, seco: 'secoNatural',
    pasos: [
      { id: 'seca', dice: 'El natural se seca con cáscara y todo: no se despulpa ni se lava. Tú pones las máquinas y yo los brazos.', haz: 'Pon las Camas africanas junto al Recibo.', pieza: 'camas', modo: 'pon', sitio: CERCA, ver: VER, brazos: [[32, 45, 0]] },
      ...final(37, 'Ya está seco, pero con la cáscara encima.', 'Starbucks no compra natural. Café Pergamino sí.', '¡Vendiste tu primer natural!'),
    ],
    repaso: ['Del Recibo va derecho a secar', 'Sirven las camas africanas y la marquesina: las camas son más rápidas', 'Es el que más se demora secando'],
  },
  bio: {
    mejora: 'bio', nombre: 'Anaeróbico', invita: 'Es de los que mejor pagan, pero lleva su maña. ¿Te muestro?', camino: ['biorreactor', 'camas', 'trilladora', 'ensacadora'],
    comprador: 'tostadora', costal: 'costalBio', seca: LEJOS, seco: 'secoBio',
    pasos: [
      { id: 'fermenta', dice: 'La cereza entera se fermenta tapada, sin aire. Tú pones las máquinas y yo los brazos.', haz: 'Pon el Biorreactor junto al Recibo.', pieza: 'biorreactor', modo: 'pon', sitio: FERMENTA, ver: VER, brazos: [[32, 45, 0]] },
      { id: 'seca', dice: 'Sale mojada. La marquesina no la recibe: esta es la maña.', haz: 'Pon las Camas africanas.', pieza: 'camas', modo: 'pon', sitio: LEJOS, ver: VER, brazos: [[35, 45, 0]] },
      ...final(40, 'Ya está seco.', 'Starbucks no compra anaeróbico. Este carro es de Café Pergamino, que sí.', '¡Vendiste tu primer anaeróbico!'),
    ],
    repaso: ['Del biorreactor va a las camas africanas, nunca a la marquesina', 'Más adelante también sirve la secadora mecánica', 'El Exportador es quien más lo paga, pero solo sale con el viaje lleno'],
  },
  cofer: {
    mejora: 'cofer', nombre: 'Cofermentado', invita: 'La cereza se fermenta con fruta de la Tienda. ¿Te muestro?', camino: ['cofermentador', 'secadora', 'trilladora', 'ensacadora'],
    comprador: 'federacion', costal: 'costalCofer', seca: LEJOS, seco: 'secoCofer',
    pasos: [
      { id: 'fermenta', dice: 'La cereza entera se fermenta con fruta. Tú pones las máquinas y yo los brazos.', haz: 'Pon el Cofermentador junto al Recibo.', pieza: 'cofermentador', modo: 'pon', sitio: FERMENTA, ver: VER, brazos: [[32, 45, 0]] },
      { id: 'tienda', dice: 'Le falta la fruta, y esa llega de la Tienda.', haz: 'Pon la Tienda: yo le pido naranja.', pieza: 'tienda', modo: 'pon', sitio: s(33, 48, 2), ver: VER, brazos: [[33, 47, 3]] },
      { id: 'seca', dice: 'El cofermentado solo se seca con aire tibio.', haz: 'Pon la Secadora mecánica.', pieza: 'secadora', modo: 'pon', sitio: LEJOS, ver: VER, brazos: [[35, 45, 0]] },
      ...final(40, 'Ya está seco.', 'Ni Starbucks ni Café Pergamino compran cofermentado. La Federación sí: compra todo.', '¡Vendiste tu primer cofermentado!'),
    ],
    repaso: ['Toca la Tienda para escoger la fruta: naranja, maracuyá o lulo', 'Del cofermentador va a la secadora: no sirven la marquesina ni las camas', 'El Exportador lo paga mejor que la Federación, pero solo sale con el viaje lleno'],
  },
};
export const IDS_CLASE = Object.keys(CLASES) as IdClase[];
export const esClase = (x: unknown): x is IdClase => typeof x === 'string' && x in CLASES;
/** La clase de una mejora recién comprada, si tiene. */
export const claseDe = (id: string): IdClase | null => (esClase(id) ? id : null);
