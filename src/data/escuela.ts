import type { TipoEdificio } from './catalogo';

/** La escuelita: se aprende en el terreno del Valle, de a una instrucción, y lo que se arma queda como finca. */
export interface Sitio { x: number; y: number; w: number; h: number }
export interface Leccion {
  id: string;
  /** Qué pasa. */ dice: string;
  /** Qué hay que hacer; si no está, solo se mira. */ haz?: string;
  /** Lo que se escoge en el menú antes de tocar el sitio. */ pieza?: TipoEdificio | 'demoler';
  /** `toca` siembra o gira, `pon` construye, `traza` se hace arrastrando y `quita` borra. Sin él, solo se mira. */ modo?: 'toca' | 'pon' | 'traza' | 'quita';
  sitio?: Sitio; dir?: 0 | 1 | 2 | 3;
  /** Lo que muestra la cámara. */ ver: Sitio;
  /** Al cumplirse lo que se espera. */ logra?: string;
}
const CAMPO = { x: 30, y: 41, w: 7, h: 4 }, COGER = { x: 28, y: 40, w: 10, h: 10 }, LAVADO = { x: 29, y: 43, w: 13, h: 7 }, FINAL = { x: 36, y: 43, w: 11, h: 8 };
/** La pieza suelta que se aprende a quitar. */
export const SOBRA = { x: 36, y: 48, w: 1, h: 1 };
/** El Recibo, la ensacadora y los dos brazos que se ponen al revés a propósito. */
export const RECIBO = { x: 30, y: 45, w: 2, h: 2 }, SACA = { x: 43, y: 48, w: 2, h: 2 }, REVES = { x: 44, y: 47, w: 1, h: 1 }, REVES2 = { x: 42, y: 48, w: 1, h: 1 };
/** Hacia dónde deben quedar los dos brazos que se enseñan a girar. */
export const DERECHO: Record<string, 1 | 2> = { gira: 1, 'gira-otro': 2 };
/** La banda va donde después cabe justo la marquesina: al aprender a secar no hay que desarmar la línea. */
export const LECCIONES: readonly Leccion[] = [
  { id: 'siembra', dice: 'Esta tierra ya está arada.', haz: 'Tócala para sembrar café.', modo: 'toca', sitio: CAMPO, ver: COGER },
  { id: 'recibo', dice: '¡Mira cómo creció! Cuando está rojo, se recoge.', haz: 'Pon un Recibo: ahí pesan el café.', pieza: 'recibo', modo: 'pon', sitio: RECIBO, ver: COGER },
  { id: 'casa', dice: 'Falta quien lo recoja.', haz: 'Pon una Casa: ahí viven dos trabajadores.', pieza: 'casa', modo: 'pon', sitio: { x: 30, y: 47, w: 2, h: 2 }, ver: COGER },
  { id: 'recogen', dice: 'Ahí van. Cogen lo rojo y lo llevan al Recibo, solitos.', ver: COGER, logra: '¡Eso! Ya hay café en el Recibo.' },
  { id: 'despulpadora', dice: 'Ahora a lavarlo: el café lavado paga más.', haz: 'Pon la Despulpadora: le quita la cáscara.', pieza: 'despulpadora', modo: 'pon', sitio: { x: 33, y: 45, w: 2, h: 2 }, ver: LAVADO },
  { id: 'brazo', dice: 'El Brazo agarra de un lado y suelta del otro. La flecha muestra dónde suelta.', haz: 'Pon un Brazo: agarra del Recibo y suelta en la máquina.', pieza: 'brazo', modo: 'pon', sitio: { x: 32, y: 45, w: 1, h: 1 }, dir: 0, ver: LAVADO },
  { id: 'tanque', dice: 'Sin cáscara, el café queda baboso.', haz: 'Pon un Tanque: ahí se fermenta y se afloja la baba.', pieza: 'tanque', modo: 'pon', sitio: { x: 36, y: 45, w: 2, h: 2 }, ver: LAVADO },
  { id: 'brazo-tanque', dice: 'Entre máquina y máquina va un Brazo.', haz: 'Pon el Brazo del Tanque.', pieza: 'brazo', modo: 'pon', sitio: { x: 35, y: 45, w: 1, h: 1 }, dir: 0, ver: LAVADO },
  { id: 'lavadora', dice: 'Falta juagarlo bien.', haz: 'Pon la Lavadora.', pieza: 'lavadora', modo: 'pon', sitio: { x: 39, y: 45, w: 2, h: 2 }, ver: LAVADO },
  { id: 'brazo-lavadora', dice: 'Ya sabes qué le falta.', haz: 'Pon su Brazo.', pieza: 'brazo', modo: 'pon', sitio: { x: 38, y: 45, w: 1, h: 1 }, dir: 0, ver: LAVADO },
  { id: 'ensacadora', dice: 'El café se vende en costales.', haz: 'Pon la Ensacadora: ella los empaca.', pieza: 'ensacadora', modo: 'pon', sitio: SACA, ver: FINAL },
  { id: 'banda', dice: 'Quedó lejos de la Lavadora.', haz: 'Pon una Banda: arrastra por encima de las flechas.', pieza: 'banda', modo: 'traza', sitio: { x: 42, y: 46, w: 3, h: 1 }, dir: 0, ver: FINAL },
  { id: 'brazo-banda', dice: 'La Banda lleva el café, pero no lo agarra.', haz: 'Pon un Brazo: agarra de la Lavadora y suelta en la Banda.', pieza: 'brazo', modo: 'pon', sitio: { x: 41, y: 46, w: 1, h: 1 }, dir: 0, ver: FINAL },
  { id: 'otro-brazo', dice: 'Al otro lado hace falta lo mismo.', haz: 'Pon otro Brazo.', pieza: 'brazo', modo: 'pon', sitio: REVES, dir: 3, ver: FINAL },
  { id: 'gira', dice: '¡Ay, quedó al revés! Está agarrando de la Ensacadora y soltando en la Banda.', haz: 'Toca el Brazo para girarlo.', logra: '¡Eso! Ahora agarra de la Banda y suelta en la Ensacadora.', modo: 'toca', sitio: REVES, ver: FINAL },
  { id: 'despacho', dice: 'Ya casi. Falta llevar el costal al pueblo.', haz: 'Pon el Despacho: ahí espera el Willys.', pieza: 'muelle', modo: 'pon', sitio: { x: 39, y: 47, w: 3, h: 3 }, ver: FINAL },
  { id: 'ultimo-brazo', dice: '¿Quién le pasa el costal al Willys?', haz: 'Pon un Brazo, igual que antes.', pieza: 'brazo', modo: 'pon', sitio: REVES2, dir: 0, ver: FINAL },
  { id: 'gira-otro', dice: 'También quedó al revés. Cuando pase en tu finca, vas a ver este botón amarillo encima.', haz: 'Tócalo: que agarre el costal y suelte en el Despacho.', modo: 'toca', sitio: REVES2, ver: FINAL, logra: '¡Ya sabes girar! Es lo que más se usa.' },
  { id: 'vende', dice: 'Ahora solo mira: el café hace todo el recorrido sin ayuda.', ver: { x: 29, y: 42, w: 17, h: 9 }, logra: '¡Vendiste tu primer costal de café lavado!' },
  { id: 'quita', dice: 'Y si te equivocas, no pierdes nada: te devuelven toda la plata.', haz: 'Escoge Quitar y toca la Banda que sobra.', pieza: 'demoler', modo: 'quita', sitio: SOBRA, ver: { x: 31, y: 43, w: 11, h: 8 } },
];
