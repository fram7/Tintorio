import type { IdNivel } from './niveles';

export type Cara = 'saluda' | 'tinto' | 'orgullo';
/** Algo que dice el abuelo. `{nombre}` es quien juega; si no quiso decirlo, la frase se acomoda sola. */
export interface Carta { titulo: string; texto: string; gesto: Cara; /** Aquí se pregunta el nombre. */ pregunta?: true }
/** Lo que cuenta al llegar a cada finca y al completarla. */
export const HISTORIA: Record<IdNivel, { llega: readonly Carta[]; logra: Carta }> = {
  valle: {
    llega: [
      { gesto: 'tinto', titulo: 'Qué bueno que viniste', texto: 'Siéntate, que ya está el tinto. Tengo algo importante que contarte.\n\nPero primero, dime cómo te llamo:', pregunta: true },
      { gesto: 'saluda', titulo: 'Esta finca es tuya, {nombre}', texto: 'Aquí sembró mi papá, aquí sembré yo, y aquí aprendiste a caminar entre los surcos. A mí las rodillas ya no me dejan subir la loma, y el café no espera a nadie.\n\nPor eso hoy te entrego las llaves.' },
      { gesto: 'orgullo', titulo: 'Un solo encargo', texto: 'Que el legado no se quede quieto. Recoge el café maduro, trátalo bien y véndelo por lo que vale.\n\nYo empecé con un burro y una báscula. Tú puedes llegar mucho más lejos, y aquí voy a estar para verlo.' },
    ],
    logra: { gesto: 'orgullo', titulo: '¡Eso es, {nombre}!', texto: 'Me tomé un tinto de tu cosecha y me quedé callado un buen rato. Sabe al de mi papá, pero mejor.\n\nSupe de una finca en venta en el Cauca, entre cañones. Cómprala con lo que te has ganado. ¿Y si crecemos?' },
  },
  cauca: {
    llega: [{ gesto: 'saluda', titulo: 'Mira esos cañones, {nombre}', texto: 'Cuando joven pasé por aquí en mula y me dije: el día que la familia tenga tierra en el Cauca, ese día somos cafeteros de verdad.\n\nEse día es hoy.' }],
    logra: { gesto: 'tinto', titulo: 'Ya no es una finquita', texto: 'Café de exportación, con nuestro nombre en el costal. Se lo conté a todo el que pasó por la tienda. Dos veces.\n\nCon dos fincas ya somos un negocio de familia, {nombre}. Y en el Huila hay una que me quita el sueño.' },
  },
  huila: {
    llega: [{ gesto: 'tinto', titulo: 'El Huila, ni más ni menos', texto: 'De aquí sale café que gana concursos. Mi compadre decía que en el Huila hasta las piedras huelen a tinto.\n\nVe con calma, {nombre}: son doce cafetales, y a los compradores de aquí no se les convence con cualquier taza.' }],
    logra: { gesto: 'orgullo', titulo: 'Esto ya es una empresa', texto: 'En el pueblo dicen que tenemos un emporio. Yo les digo que es mi sangre, que salió terca para el trabajo.\n\nQueda la que siempre soñé, {nombre}: la Sierra Nevada. Arriba hay nieve, abajo hay mar, y en la mitad cabe nuestro mejor café.' },
  },
  sierra: {
    llega: [{ gesto: 'saluda', titulo: 'De la playa a la nieve', texto: 'Nunca pensé que vería el mar desde un cafetal nuestro. Traje la ruana y las sandalias, porque aquí uno no sabe.\n\nA esta montaña la cuidan sus pueblos desde mucho antes que nosotros, {nombre}. Trabájala con respeto.' }],
    logra: { gesto: 'orgullo', titulo: 'El emporio de la familia', texto: 'Cuatro fincas, {nombre}. Del burrito del Valle a una bolsa de Geisha tostado en la Sierra.\n\nYo te entregué una finca chiquita y me devolviste un emporio. Mi papá estaría orgulloso. Yo lo estoy.\n\nGuarda bien las llaves: el legado ahora es tuyo.' },
  },
};

/** La grabación de una carta: `valle-1`, `valle-logra`. La voz no dice el nombre de quien juega. */
export const vozDe = (finca: IdNivel, carta: Carta) => `${finca}-${carta === HISTORIA[finca].logra ? 'logra' : HISTORIA[finca].llega.indexOf(carta) + 1}`;

/** Pone el nombre, o quita su lugar con la coma que lo acompaña. */
export const conNombre = (t: string, nombre: string) => (nombre ? t.replaceAll('{nombre}', () => nombre) : t.replace(/, \{nombre\}/g, ''));
export const LARGO_PERSONA = 16;
export const limpiarPersona = (t: string) => t.replace(/\s+/g, ' ').trim().slice(0, LARGO_PERSONA).trim();
