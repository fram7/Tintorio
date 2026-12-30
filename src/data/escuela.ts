import type { TipoEdificio } from './catalogo';

/** La escuelita: un terreno aparte donde se aprende lo básico antes del Valle, de a una instrucción. */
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
const RECIBO = { x: 10, y: 13, w: 2, h: 2 }, SACA = { x: 18, y: 13, w: 2, h: 2 }, LINEA = { x: 9, y: 9, w: 12, h: 7 }, CAMPO = { x: 9, y: 9, w: 6, h: 4 };
/** La pieza suelta que se aprende a quitar. */
export const SOBRA = { x: 15, y: 17, w: 1, h: 1 };
export const LECCIONES: readonly Leccion[] = [
  { id: 'siembra', dice: 'Esta tierra ya está arada.', haz: 'Tócala para sembrar café.', modo: 'toca', sitio: CAMPO, ver: { x: 7, y: 7, w: 10, h: 9 } },
  { id: 'recibo', dice: '¡Mira cómo creció! Cuando está rojo, se recoge.', haz: 'Pon un Recibo: ahí pesan el café.', pieza: 'recibo', modo: 'pon', sitio: RECIBO, ver: { x: 7, y: 8, w: 10, h: 9 } },
  { id: 'casa', dice: 'Falta quien lo recoja.', haz: 'Pon una Casa: ahí viven dos trabajadores.', pieza: 'casa', modo: 'pon', sitio: { x: 7, y: 14, w: 2, h: 2 }, ver: { x: 6, y: 8, w: 10, h: 9 } },
  { id: 'recogen', dice: 'Ahí van. Cogen lo rojo y lo llevan al Recibo, solitos.', ver: { x: 6, y: 8, w: 10, h: 9 }, logra: '¡Eso! Ya hay café en el Recibo.' },
  { id: 'ensacadora', dice: 'El café se vende en costales.', haz: 'Pon la Ensacadora: ella los empaca.', pieza: 'ensacadora', modo: 'pon', sitio: SACA, ver: LINEA },
  { id: 'banda', dice: 'El Recibo quedó lejos de la Ensacadora.', haz: 'Pon una Banda: arrastra por encima de las flechas.', pieza: 'banda', modo: 'traza', sitio: { x: 13, y: 13, w: 4, h: 1 }, dir: 0, ver: { x: 9, y: 10, w: 12, h: 6 } },
  { id: 'brazo', dice: 'La Banda lleva el café, pero no lo agarra.', haz: 'Pon un Brazo: agarra del Recibo y suelta en la Banda.', pieza: 'brazo', modo: 'pon', sitio: { x: 12, y: 13, w: 1, h: 1 }, dir: 0, ver: { x: 9, y: 11, w: 8, h: 6 } },
  { id: 'otro-brazo', dice: 'Al otro lado hace falta lo mismo.', haz: 'Pon otro Brazo.', pieza: 'brazo', modo: 'pon', sitio: { x: 17, y: 13, w: 1, h: 1 }, dir: 2, ver: { x: 13, y: 11, w: 8, h: 6 } },
  { id: 'gira', dice: '¡Ay, quedó al revés! La flecha tiene que mirar a la Ensacadora.', haz: 'Toca el Brazo hasta que mire a la derecha.', modo: 'toca', sitio: { x: 17, y: 13, w: 1, h: 1 }, ver: { x: 13, y: 11, w: 8, h: 6 } },
  { id: 'despacho', dice: 'Ya casi. Falta llevar el costal al pueblo.', haz: 'Pon el Despacho: ahí espera el burro.', pieza: 'muelle', modo: 'pon', sitio: { x: 21, y: 13, w: 3, h: 3 }, ver: { x: 15, y: 10, w: 10, h: 8 } },
  { id: 'ultimo-brazo', dice: '¿Quién le pasa el costal al burro?', haz: 'Pon un Brazo, igual que antes.', pieza: 'brazo', modo: 'pon', sitio: { x: 20, y: 13, w: 1, h: 1 }, dir: 0, ver: { x: 15, y: 10, w: 10, h: 8 } },
  { id: 'vende', dice: 'Ahora solo mira: el café hace todo el recorrido sin ayuda.', ver: { x: 8, y: 8, w: 17, h: 9 }, logra: '¡Vendiste tu primer costal! Te pagaron 20 monedas.' },
  { id: 'quita', dice: 'Y si te equivocas, no pierdes nada: te devuelven toda la plata.', haz: 'Escoge Quitar y toca la Banda que sobra.', pieza: 'demoler', modo: 'quita', sitio: SOBRA, ver: { x: 10, y: 12, w: 10, h: 8 } },
];
