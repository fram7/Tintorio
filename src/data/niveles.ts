import type { Region } from '../sim/mapa';
import type { Mundo } from '../sim/mundo';
import { VARIEDAD_DE, type IdComprador, type TipoEdificio, type TipoObjeto, type Variedad } from './catalogo';
import { FINCA, type IdFinca } from './finca';
import { MEJORAS, type IdMejora } from './mejoras';

export type IdNivel = 'valle' | 'cauca' | 'huila' | 'sierra';
export interface MetaNivel { /** Con qué nombre se guarda su orgullo; sin él, por su número. En el Valle no hay 0: era desbloquear el Beneficio, que ahora viene de entrada. */ clave?: string; texto: string; /** Lo que comenta el abuelo al cumplirla. */ dice: string; lleva: (m: Mundo) => number; /** Orgullo que da, si no es el de siempre en su finca. */
  vale?: number;
  total: number; /** Lo que hay que desbloquear para cumplirla. */ pide?: IdMejora; /** Piezas que pide, en orden: se resaltan en el menú mientras no estén. */ piezas?: readonly TipoEdificio[]; /** Se cumple dentro de la casa: brilla en el mapa. */ casa?: true }
/** Una finca del modo historia. Se empieza sin nada construido, pero con lo aprendido en las anteriores. */
export interface Nivel {
  id: IdNivel; region: Region; nombre: string;
  /** Cómo se dice dónde se aprende algo: «en el Cauca». */
  donde: string;
  finca: string;
  cuento: string;
  monedas: number;
  /** Lo que cuesta comprarla, con la plata de la finca en la que se esté. */
  vale: number;
  /** Lo que vale el terreno de cada campo, aparte de la semilla. El pequeño de la casa ya es tuyo. */
  terreno: number;
  /** Lo que se puede aprender aquí. */
  ensena: readonly IdMejora[];
  /** Hasta qué nivel llegan las mejoras de la casa. */
  tope: number;
  /** Las de la casa que se consiguen aquí; si no se dice, todas. */
  adentro?: readonly IdFinca[];
  /** Cuántas veces se puede mejorar cada pieza aquí: 0 es nada y 2 es hasta el nivel 3. */
  piezas: 0 | 1 | 2;
  compradores: readonly IdComprador[];
  /** Costales de café verde con los que ya se llega recomendado. */
  fama: number;
  metas: readonly MetaNivel[];
}

const vendidos = (t: Parameters<Mundo['totalDe']>[1]) => (m: Mundo) => m.totalDe(m.vendido, t);
const deVariedadVendidos = (v: Variedad) => (m: Mundo) => (Object.keys(m.vendido) as TipoObjeto[]).reduce((n, t) => n + (VARIEDAD_DE[t] === v ? m.vendido[t]! : 0), 0);
const BOLSAS = ['bolsaTostado', 'bolsaHoney', 'bolsaNatural', 'bolsaBio', 'bolsaCofer'] as const;
/** El café tostado, de cualquier proceso: en kilo y en 250 g. */
const CAJAS = ['cajaTostado', 'cajaHoney', 'cajaNatural', 'cajaBio', 'cajaCofer', ...BOLSAS] as const;
/** Costales de un proceso, escogidos a mano o no. */
const conSelectos = (t: 'Honey' | 'Bio') => (m: Mundo) => m.totalDe(m.vendido, `costal${t}`) + m.totalDe(m.vendido, `costalSel${t}`);
/** Algo ya cruzó: está sobre el puente o llegó a la torre de salida de la garrucha. Con solo instalarlos no basta. */
const cruzo = (tipo: 'puente' | 'garrucha') => (m: Mundo) => [...m.bandas].some((b) => b.tipo === tipo && b.objetos.length > 0 && (b.boca === null || (b.boca === 'sale' && !!b.par)));
const sembrados = (m: Mundo) => m.campos.filter((c) => c.variedad).length;
const hechos = (t: Parameters<Mundo['totalDe']>[1]) => (m: Mundo) => m.totalDe(m.producido, t);
/** Lo que se puede quitar después se da por cumplido desde la primera vez. */
const unaVez = (clave: string, si: (m: Mundo) => boolean) => (m: Mundo) => +(m.casa.hitos.includes(`meta-${clave}`) || si(m));
const gente = (m: Mundo) => [...m.recibos].reduce((n, r) => n + r.recolectores.length, 0);

export const NIVELES: readonly Nivel[] = [
  {
    id: 'valle', region: 'vallecito', nombre: 'Valle del Cauca', donde: 'en el Valle', finca: 'La finca del abuelo', monedas: 85, vale: 0, terreno: 110, tope: 0, piezas: 0, fama: 0,
    cuento: 'Una finca pequeña, partida por una quebrada: de este lado un cafetal chiquito y del otro uno grande por comprar. Aprende a coger, lavar y secar el café, y a volver abono la pulpa.',
    ensena: ['bodega', 'cruces', 'reparto', 'puente', 'abono', 'secado'], compradores: ['federacion', 'intermediario'],
    metas: [
      { clave: 'despulpa', texto: 'Pon una despulpadora junto al Recibo, con un brazo que le pase la cereza', dice: 'Esa máquina suena igualito a la que tenía mi papá.', lleva: hechos('baba'), total: 5, piezas: ['despulpadora', 'brazo'] },
      { clave: 'fermenta', texto: 'Sigue con un tanque: otro brazo le pasa el café sin cáscara', dice: 'Ahí no se afana a nadie: el café avisa cuando está.', lleva: hechos('fermentada'), total: 5, piezas: ['tanque', 'brazo'] },
      { clave: 'lava', texto: 'Pon la lavadora después del tanque, también con su brazo', dice: 'Cuando suena a piedritas, está limpio. En la ensacadora te dejé un poco.', lleva: hechos('humedo'), total: 5, piezas: ['lavadora', 'brazo'] },
      { clave: '1', texto: 'Ensaca el café lavado y pásalo al Despacho: ¡a vender!', dice: 'Lavadito y parejo. Así lo vendía mi papá.', lleva: vendidos('costalHumedo'), total: 3, piezas: ['ensacadora', 'muelle'] },
      { clave: '2', texto: 'Compra y siembra El Samán, el cafetal grande', dice: '¡El Samán! Años mirando ese lote desde el corredor.', lleva: (m) => m.campos.filter((c) => c.variedad).length, total: 2 },
      { clave: '3', texto: 'Desbloquea el Puente y pasa café sobre la quebrada', dice: 'Yo cruzaba esa quebrada con el bulto al hombro.', lleva: unaVez('3', cruzo('puente')), total: 1, pide: 'puente', piezas: ['puente'] },
      { clave: '4', texto: 'Junta 4 trabajadores: caben 2 por Recibo', dice: 'Donde hay gente contenta, hay cosecha.', lleva: gente, total: 4 },
      { clave: '5', texto: 'Haz abono: lleva la pulpa a una compostera', dice: 'De la mata a la mata. Nada se bota.', lleva: (m) => m.totalDe(m.producido, 'abono'), total: 8, pide: 'abono', piezas: ['compostera'] },
      { clave: 'abona', texto: 'Abona un cafetal: un brazo saca el abono, una banda lo acerca y otro brazo lo suelta en las matas', dice: 'Mira cómo se ponen esas matas. Agradecidas.', lleva: unaVez('abona', (m) => m.campos.some((c) => c.variedad && c.efecto > 0)), total: 1, piezas: ['brazo'] },
      { clave: '6', texto: 'Vende pergamino seco: pásalo por la marquesina', dice: 'Ese crujido del café seco no se me olvida nunca.', lleva: vendidos('costalSeco'), total: 3, pide: 'secado', piezas: ['marquesina'] },
    ],
  },
  {
    id: 'cauca', region: 'cauca', nombre: 'Cauca', donde: 'en el Cauca', finca: 'La finca del Cauca', monedas: 250, vale: 200, terreno: 0, tope: 1, adentro: ['mecanico', 'fama'], piezas: 1, fama: 0,
    cuento: 'Tierra de montaña partida por dos cañones hondos. El café del otro lado cruza por garrucha. Aquí llega la Caturra y sale el primer café de exportación.',
    ensena: ['garrucha', 'caturra', 'gancho', 'trilla', 'honey'], compradores: ['federacion', 'intermediario', 'tostadora'],
    metas: [
      { clave: 'siembra', texto: 'Toca El Arrayán, la tierra arada que brilla, y siémbralo de Castillo: es gratis', dice: 'Tierra nueva, mata nueva. Vamos de a poquitos.', lleva: unaVez('siembra', (m) => sembrados(m) > 0), total: 1, vale: 5 },
      { clave: 'gente', texto: 'Pon un Recibo junto al cafetal y una casa de trabajadores', dice: 'Llegó la gente. Pon a hacer tinto.', lleva: unaVez('gente', (m) => gente(m) > 0), total: 1, vale: 5, piezas: ['recibo', 'casa'] },
      { clave: 'lavado', texto: 'Arma el lavado como en el Valle: despulpadora, tanque y lavadora, y una compostera para la pulpa', dice: 'Eso ya lo haces con los ojos cerrados.', lleva: (m) => (m.totalDe(m.vendido, 'costalSeco') || m.verdesVendidos() ? 5 : hechos('humedo')(m)), total: 5, vale: 5, piezas: ['despulpadora', 'tanque', 'lavadora', 'compostera', 'brazo'] },
      { clave: 'seco', texto: 'Sigue con marquesina, ensacadora y Despacho: vende pergamino seco y paga la Trilla', dice: 'Primera venta en el Cauca. Esto arrancó bien.', lleva: vendidos('costalSeco'), total: 2, piezas: ['marquesina', 'ensacadora', 'muelle', 'brazo'] },
      { texto: 'Vende café verde: trilla el pergamino seco', dice: 'Café verde, listo para subirse a un barco.', lleva: (m) => m.verdesVendidos(), total: 4, pide: 'trilla', piezas: ['trilladora'] },
      { clave: 'mejora', texto: 'Toca una máquina y mejórala: hace más con el mismo espacio', dice: 'Mírala, quedó como de catálogo.', lleva: unaVez('mejora', (m) => [...m.entidades.values()].some((e) => Object.values(e.nivel).some((n) => !!n))), total: 1 },
      { clave: 'campos', texto: 'Siembra tres cafetales', dice: 'Ya no alcanzo a contar las matas desde la silla.', lleva: sembrados, total: 3 },
      { clave: 'casa', texto: 'Amplía la casa con orgullo y compra una mejora en el Taller', dice: 'Una casa cuidada se nota hasta en la taza.', lleva: unaVez('casa', (m) => Object.values(m.finca).some((n) => !!n)), total: 1, casa: true },
      { texto: 'Vende costales de Caturra, en lo que sea', dice: 'La Caturra es delicada, pero agradece el cariño.', lleva: deVariedadVendidos('caturra'), total: 8, pide: 'caturra' },
      { texto: 'Siembra al otro lado de un cañón y haz que el café llegue por garrucha', dice: '¿El café volando sobre el cañón? Lo que me faltaba por ver.', /* Es la tercera sin clave. */ lleva: unaVez('2', (m) => cruzo('garrucha')(m) && m.campos.some((c) => c.x > 66 && c.variedad)), total: 1, pide: 'garrucha', piezas: ['garrucha'] },
      { texto: 'Vende café honey en una línea nueva: de la despulpadora de honey directo a la marquesina', dice: 'Dulcecito. Ese lo escondo para la visita.', lleva: conSelectos('Honey'), total: 3, pide: 'honey' },
    ],
  },
  {
    id: 'huila', region: 'huila', nombre: 'Huila', donde: 'en el Huila', finca: 'La finca del Huila', monedas: 800, vale: 2000, terreno: 0, tope: 2, piezas: 2, fama: 3,
    cuento: 'Doce cafetales a lado y lado del Magdalena, entre montañas. Aquí llegan el SL28, los naturales y la doble selección: el café que pelean los compradores.',
    ensena: ['seleccion', 'camas', 'natural', 'bio', 'sl28'], compradores: ['federacion', 'intermediario', 'tostadora', 'exportador'],
    metas: [
      { clave: 'siembra', texto: 'Toca El Plan, la tierra arada que brilla, y siémbralo de Castillo: es gratis', dice: 'Empecemos por el más cerquita de la casa.', lleva: unaVez('siembra', (m) => sembrados(m) > 0), total: 1, vale: 8 },
      { clave: 'cuadrilla', texto: 'Pon un Recibo junto al cafetal y una casa de trabajadores', dice: 'Aquí la gente madruga. Y el tinto también.', lleva: unaVez('cuadrilla', (m) => gente(m) > 0), total: 1, vale: 8, piezas: ['recibo', 'casa'] },
      { clave: 'linea', texto: 'Arma el lavado hasta la marquesina, con una compostera para la pulpa', dice: 'Con una línea andando, ya podemos soñar en grande.', lleva: (m) => (m.verdesVendidos() ? 5 : hechos('seco')(m)), total: 5, vale: 8, piezas: ['despulpadora', 'tanque', 'lavadora', 'marquesina', 'compostera', 'brazo'] },
      { clave: 'verde', texto: 'Sigue con trilladora, ensacadora y Despacho: vende un costal de café verde', dice: 'Primer café verde del Huila. Vamos bien.', lleva: (m) => m.verdesVendidos(), total: 1, vale: 8, piezas: ['trilladora', 'ensacadora', 'muelle', 'brazo'] },
      { clave: 'campos', texto: 'Siembra cuatro cafetales: con más cereza todo anda más rápido', dice: 'Así se ve un cafetal del Huila: hasta donde da el ojo.', lleva: sembrados, total: 4 },
      { clave: 'gente', texto: 'Junta 10 trabajadores', dice: 'Vamos a necesitar una olla más grande.', lleva: gente, total: 10 },
      { texto: 'Vende café verde de cualquier proceso', dice: 'Ya preguntan por nosotros en el puerto.', lleva: (m) => m.verdesVendidos(), total: 20 },
      { texto: 'Vende café supremo: pásalo por dos zarandas seguidas', dice: 'Grano por grano, como escogiendo fríjoles.', lleva: vendidos('costalSupremo'), total: 3, pide: 'seleccion', piezas: ['zaranda'] },
      { texto: 'Vende natural anaeróbico: biorreactor y camas africanas', dice: 'No entendí la máquina, pero entendí la taza. ¡Qué cosa!', lleva: conSelectos('Bio'), total: 8, pide: 'bio', piezas: ['biorreactor', 'camas'] },
      { texto: 'Vende costales de SL28, el que paga más del doble', dice: 'Una semilla de Kenia, feliz en el Huila.', lleva: deVariedadVendidos('sl28'), total: 8, pide: 'sl28' },
    ],
  },
  {
    id: 'sierra', region: 'sierra', nombre: 'Sierra Nevada', donde: 'en la Sierra Nevada', finca: 'La finca de la Sierra', monedas: 2000, vale: 10000, terreno: 0, tope: 5, piezas: 2, fama: 15,
    cuento: 'De la playa a la nieve en una sola finca: catorce cafetales entre ríos de deshielo y barrancos. Aquí se hace cofermentado con fruta del pueblo y se tuesta el café para venderlo en bolsa.',
    ensena: ['tienda', 'cofer', 'geisha', 'tostado', 'marca'], compradores: ['federacion', 'intermediario', 'tostadora', 'exportador'],
    metas: [
      { clave: 'campos', texto: 'Siembra cuatro cafetales: aquí son los más grandes', dice: 'Café a la izquierda, café a la derecha y el mar al fondo.', lleva: sembrados, total: 4 },
      { clave: 'geisha', texto: 'Desbloquea el Geisha y siémbralo', dice: 'Con esa mata hay que hablar pasito.', lleva: (m) => +m.campos.some((c) => c.variedad === 'geisha'), total: 1, pide: 'geisha' },
      { texto: 'Vende café verde de cualquier proceso, o tostado', dice: 'El camión ya ni apaga el motor.', lleva: (m) => m.verdesVendidos(), total: 15 },
      { texto: 'Vende café tostado en bolsa: doble selección, tostador y empacadora', dice: 'Olía a tostado hasta la playa.', lleva: (m) => CAJAS.reduce((n, t) => n + m.totalDe(m.vendido, t), 0), total: 4, pide: 'tostado', piezas: ['zaranda', 'tostador', 'empacadora'] },
      { texto: 'Vende cofermentado: cereza con fruta de la Tienda y a la secadora', dice: '¿Café con fruta? Me serví dos.', lleva: vendidos('costalCofer'), total: 3, pide: 'cofer', piezas: ['tienda', 'cofermentador', 'secadora'] },
      { texto: 'Vende Geisha tostado en bolsa, el más fino de todos', dice: 'Guardé una taza para tu cumpleaños.', lleva: (m) => CAJAS.reduce((n, t) => n + (m.vendido[`${t}_geisha`] ?? 0), 0), total: 1 },
      { clave: 'marca', texto: 'Saca tu marca: vende café tostado en bolsa de 250 g', dice: 'Una bolsa con nuestro nombre. La voy a enmarcar.', lleva: (m) => BOLSAS.reduce((n, t) => n + m.totalDe(m.vendido, t), 0), total: 4, pide: 'marca', piezas: ['dosificadora'] },
      { clave: 'oro', texto: 'Vende Geisha anaeróbico, el mejor negocio de la Sierra: el exportador lo pelea', dice: 'El exportador me llamó «don». A mí.', lleva: (m) => (m.vendido.costalBio_geisha ?? 0) + (m.vendido.costalSelBio_geisha ?? 0) + (m.vendido.cajaBio_geisha ?? 0) + (m.vendido.bolsaBio_geisha ?? 0), total: 4 },
    ],
  },
];

/** Hasta dónde sube en esta finca una mejora de la casa; 0 si todavía no llega. */
export const topeFinca = (n: Nivel | null, id: IdFinca) => (!n ? FINCA[id].precios.length : n.adentro && !n.adentro.includes(id) ? 0 : Math.min(n.tope, FINCA[id].precios.length));
const puesto = (n: Nivel) => NIVELES.indexOf(n);
export const siguienteNivel = (n: Nivel): Nivel | undefined => NIVELES[puesto(n) + 1];
/** Lo que se trae aprendido de las fincas anteriores. */
export const aprendido = (n: Nivel): IdMejora[] => NIVELES.slice(0, puesto(n)).flatMap((x) => x.ensena);
/** Dónde se aprende una mejora. */
export const seAprende = (id: IdMejora): Nivel => NIVELES.find((n) => n.ensena.includes(id))!;
export const permitidas = (n: Nivel | null): ReadonlySet<IdMejora> => new Set(n ? [...aprendido(n), ...n.ensena] : MEJORAS.map((x) => x.id));
