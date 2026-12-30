import { numeroDe, TAMANOS_LIBRES, type MapaLibre, type RegionLibre } from '../data/libre';
import { azar, ruido, type Adorno, type CampoMapa, type TipoAdorno } from './mapa';

/** La forma de un mapa que sale de una semilla. La región se reconoce igual, pero todo cambia de sitio. */
export interface Forma {
  inicio: { x: number; y: number };
  orilla(x: number, y: number): number;
  camino(x: number, y: number): number;
  relieve(x: number, y: number): number;
  /** Distancia al eje del cañón más cercano; 99 donde no hay. */
  canon(x: number, y: number): number;
  /** De 0 a 1: qué tan clara baja el agua. En el Valle la quebrada es clara y el río viene con tierra. */
  clara(x: number, y: number): number;
  /** Hasta qué fila llega la arena de la playa. */
  playa: number;
  /** Dónde puede haber caña. */
  cana(x: number): boolean;
  campos: CampoMapa[]; adornos: Adorno[];
}

/** Los sitios de cada región: salen todos en cualquier semilla. */
export const SITIOS: Record<RegionLibre, readonly (readonly [TipoAdorno, number, number])[]> = {
  vallecito: [['hacienda', 7, 5], ['trapiche', 5, 4], ['saman', 5, 5]],
  cauca: [['crater', 8, 8], ['humilladero', 7, 3], ['capilla', 4, 4], ['hipogeo', 4, 4]],
  huila: [['estatuas', 5, 4], ['tatacoa', 7, 5], ['lavapatas', 5, 4]],
  sierra: [['terrazas', 6, 6], ['quinta', 6, 5], ['pueblito', 5, 5]],
};
/** Lo de todos los días de una finca. */
const VIDA: readonly (readonly [TipoAdorno, number, number])[] = [
  ['gallinero', 3, 3], ['platanera', 4, 4], ['huerta', 4, 4], ['pozo', 2, 2], ['almacigo', 4, 3], ['corral', 5, 4], ['colmenas', 3, 2], ['pozo', 2, 2], ['casa', 4, 3], ['estanque', 4, 3], ['platanera', 4, 4], ['pozo', 2, 2], ['gallinero', 3, 3], ['huerta', 4, 4],
];
const NOMBRES: Record<RegionLibre, readonly string[]> = {
  vallecito: ['La Ceiba', 'El Samán', 'La Rivera', 'Los Chiminangos', 'El Guayacán', 'La Paila', 'El Cachimbo', 'Las Garzas', 'La Palma', 'El Carbonero', 'Los Písamos', 'La Esperanza', 'El Trébol', 'Buenavista'],
  cauca: ['El Arrayán', 'La Cabuya', 'Los Cauchos', 'El Tablón', 'Alto de la Cruz', 'La Meseta', 'El Encenillo', 'La Venta', 'Los Robles', 'El Boquerón', 'La Laguna', 'El Mortiño', 'Piedra Sentada', 'La Peña'],
  huila: ['El Plan', 'La Quebrada', 'El Guamal', 'La Vega', 'Casa Vieja', 'El Mirador', 'Los Naranjos', 'La Loma', 'El Alto', 'Filo Seco', 'El Cedral', 'La Cumbre', 'El Yarumo', 'Aguas Claras'],
  sierra: ['La Tagua', 'El Caracolí', 'Bonda', 'El Campano', 'Minca', 'La Revuelta', 'Vista Nieve', 'El Dorado', 'Palmor', 'San Pedro', 'Cuchilla Alta', 'El Mamey', 'La Lengüeta', 'Pueblo Viejo'],
};
const TAU = Math.PI * 2;

export function formaLibre(l: MapaLibre): Forma {
  const { lado: L, campos: cuantos } = TAMANOS_LIBRES[l.tamano], s = numeroDe(l.semilla), t = l.tamano, k = L / 96;
  /** El azar de este mapa: cada decisión lleva su número. */
  const r = (n: number, m = 0) => azar(n, m, s + 500), entre = (n: number, a: number, b: number) => a + r(n) * (b - a);
  const espejo = r(1) < 0.5, X = (x: number) => (espejo ? L - x : x), onda = (x: number, y: number) => ruido(x * 0.06, y * 0.06, s + 2) - 0.5;
  /** Una línea que serpentea alrededor de `eje`. */
  const curva = (n: number, eje: number, ancha: number) => { const a = r(n, 1) * TAU, b = r(n, 2) * TAU; return (v: number) => eje + Math.sin(v * 0.075 + a) * ancha + Math.sin(v * 0.19 + b) * ancha * 0.35; };
  let orilla: Forma['orilla'], camino: Forma['camino'], alto: (x: number, y: number, cerca: number) => number, canon: Forma['canon'] = () => 99, clara: Forma['clara'] = () => 0, cana: Forma['cana'] = () => false, playa = 0;
  let crater: { x: number; y: number } | null = null, franja: [number, number] = [0, 1];

  if (l.region === 'vallecito') {
    // Un río ancho por un lado, quebradas que bajan del piedemonte y la madrevieja que dejó el río.
    const rioX = L * entre(2, 0.11, 0.17), rio = curva(3, rioX, 2.6), via = curva(4, L * entre(5, 0.72, 0.8), 1.2), n = 1 + +(t > 0 && r(6) < 0.6) + +(t === 2);
    const quebradas = Array.from({ length: n }, (_, i) => curva(10 + i, L * (n === 1 ? entre(7, 0.35, 0.72) : (i + 0.6 + r(8, i) * 0.4) / (n + 0.2)), 1.6));
    let vy = L / 2; for (let i = 0; i < 40; i++) { vy = 12 + r(9, i) * (L - 24); if (quebradas.every((q) => Math.abs(q(rioX + 11) - vy) > 11)) break; }
    const aQuebrada = (x: number, y: number) => Math.min(...quebradas.map((q) => Math.abs(y - q(x)))) - 1, vieja = quebradas.every((q) => Math.abs(q(rioX + 11) - vy) > 11);
    orilla = (px, y) => {
      const x = X(px), dx = x - rioX - 11, dy = y - vy;
      const curvaVieja = !vieja ? 99 : dx < -1 ? Math.min(Math.hypot(dx + 1, dy - 6), Math.hypot(dx + 1, dy + 6)) - 1.1 : Math.abs(Math.hypot(dx, dy) - 6) - 1.1;
      return Math.min(Math.abs(x - rio(y)) - 3 - ruido(y * 0.12, 0, s + 1) * 1.2, curvaVieja, x > rioX ? aQuebrada(x, y) : 99);
    };
    camino = (x, y) => Math.abs(X(x) - via(y));
    clara = (x, y) => (aQuebrada(X(x), y) < 0.6 ? Math.max(0, Math.min(1, (X(x) - rioX - 3) / 6)) : 0);
    cana = (x) => X(x) < L * 0.7;
    alto = (x, y) => Math.floor((X(x) - L * 0.83 + onda(x, y) * 9) / (6 * k)) + 1;
  } else if (l.region === 'cauca') {
    // Una meseta partida por cañones hondos, al pie de un volcán.
    const n = t + 1, canones = Array.from({ length: n }, (_, i) => ({ eje: curva(10 + i, L * ((i + 1) / (n + 1) + (r(11, i) - 0.5) * 0.14), 2), desde: i && r(12, i) < 0.6 ? L * 0.28 : -9 }));
    canon = (x, y) => Math.min(...canones.map((c) => (y >= c.desde ? Math.abs(x - c.eje(y)) : Math.hypot(x - c.eje(c.desde), y - c.desde))));
    const base = curva(3, L * entre(4, 0.84, 0.92), 1.6);
    // El camino que sube va por donde quede más lejos de los cañones.
    let via = 0, lejos = -1; for (let i = 0; i < 24; i++) { const x = L * (0.12 + r(5, i) * 0.76); let d = 99; for (let y = 0; y < L; y += 4) d = Math.min(d, canon(x, y)); if (d > lejos) { lejos = d; via = x; } }
    const sube = curva(6, via, 0.5), abre = 4.2 * Math.max(0.62, k), arriba = L * 0.2;
    let mejor = -1; for (let i = 0; i < 60; i++) { const c = { x: 7 + r(7, i) * (L - 14), y: 7 + r(8, i) * arriba * 0.8 }, d = Math.min(canon(c.x, c.y) - 6, (Math.abs(c.x - sube(c.y)) - 7) * 1.2); if (d > mejor) { mejor = d; crater = c; } }
    const v = crater ??= { x: L * 0.8, y: 8 };
    orilla = (x, y) => canon(x, y) - 0.9 - ruido(y * 0.15, 3, s + 1) * 0.5;
    camino = (x, y) => Math.min(Math.abs(y - base(x)), y < base(x) ? Math.abs(x - sube(y)) : 99);
    alto = (x, y, cerca) => {
      const loma = cerca >= 22 && ruido(x * 0.085, y * 0.085, s + 12) > 0.66 ? 3 : 2, cono = Math.floor(7.6 - Math.hypot(x - v.x, (y - v.y) * 1.1) / abre + onda(x, y) * 1.6);
      return Math.max(Math.min(loma, Math.floor((canon(x, y) - 0.6) / 1.5), orilla(x + 0.5, y + 0.5) < 2 ? 2 : 6), Math.min(6, cono));
    };
    franja = [0.38, 0.8];
  } else if (l.region === 'huila') {
    // Un valle encañonado: vega junto al Magdalena y una cordillera a cada lado.
    const rio = curva(3, L * entre(2, 0.4, 0.62), 2.4 * k + 0.6), via = (y: number) => rio(y) + (r(4) < 0.5 ? -1 : 1) * (7 + 2 * k), cruce = curva(5, L * entre(6, 0.3, 0.75), 1.4), izq = entre(7, 0.16, 0.24), der = entre(8, 0.78, 0.86), sur = entre(9, 0.84, 0.94);
    orilla = (x, y) => Math.abs(x - rio(y)) - (1.1 + 0.9 * k) * (1.25 - 0.5 * y / L) - ruido(y * 0.2, 0, s + 1) * 0.5;
    camino = (x, y) => Math.min(Math.abs(x - via(y)), t && x > Math.min(via(y), L) ? Math.abs(y - cruce(x)) : 99);
    alto = (x, y) => { const w = onda(x, y) * 9, vega = orilla(x + 0.5, y + 0.5) < 1.2 ? 0 : 1; return Math.max(vega, vega && Math.floor(Math.max((L * izq - x + w) / (4.4 * k), (x - L * der + w) / (4.2 * k), (y - L * sur + w * 1.4) / (4 * k))) + 1); };
  } else {
    // De la playa a la nieve: el mar arriba y ríos de deshielo que bajan de la montaña.
    const costa = curva(3, L * entre(2, 0.09, 0.13) + 1, 1.8), n = t + 1, rios = Array.from({ length: n }, (_, i) => ({ eje: curva(10 + i, L * ((i + 1) / (n + 1) + (r(11, i) - 0.5) * 0.2), 2.2), nace: L * (0.78 + r(12, i) * 0.12) }));
    const troncal = curva(4, L * 0.255, 1.4); let via = 0, lejos = -1; for (let i = 0; i < 24; i++) { const x = L * (0.1 + r(5, i) * 0.8), d = Math.min(...rios.map((q) => Math.abs(q.eje(L / 2) - x))); if (d > lejos) { lejos = d; via = x; } }
    const trocha = curva(6, via, 0.9);
    playa = L * 0.235;
    orilla = (x, y) => Math.min(y - costa(x), ...rios.map((q) => (y <= q.nace ? Math.abs(x - q.eje(y)) : Math.hypot(x - q.eje(q.nace), y - q.nace)) - Math.max(0.9, 1.9 - y / L * 1.4) - ruido(y * 0.2, q.nace, s + 1) * 0.4));
    camino = (x, y) => Math.min(Math.abs(y - troncal(x)), y > troncal(x) && y < L * 0.82 ? Math.abs(x - trocha(y)) : 99);
    alto = (x, y, cerca) => (cerca < 13 ? 1 : Math.floor((y - L * 0.3 + onda(x, y) * 13) / (L * 0.1)) + 1);
    franja = [0.34, 0.6];
  }

  // La finca arranca en el sitio más despejado y plano, con preferencia por el centro.
  // Se mide cada casilla una sola vez: después se consulta miles de veces.
  const estorba = new Uint8Array(L * L), piso0 = new Int8Array(L * L), en = (x: number, y: number) => Math.max(0, Math.min(L - 1, y)) * L + Math.max(0, Math.min(L - 1, x));
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const i = y * L + x; estorba[i] = +(orilla(x + 0.5, y + 0.5) < 1.2) + +(camino(x + 0.5, y + 0.5) < 1.6) + +(canon(x + 0.5, y + 0.5) < 4.5); piso0[i] = Math.max(0, Math.min(6, alto(x, y, 99))); }
  const malo = (x: number, y: number) => estorba[en(x, y)]!;
  let inicio = { x: L / 2, y: L / 2 }, menos = Infinity;
  for (let y = 11; y < L - 12; y += 1) for (let x = 14; x < L - 14; x += 1) {
    if (y < L * franja[0] || y > L * franja[1]) continue;
    let peso = Math.hypot(x - L / 2, y - L / 2) * 0.12 + azar(x, y, s + 501) * 7;
    const piso = piso0[en(x, y)]!;
    for (let j = -8; j <= 9; j += 2) for (let i = -13; i <= 13; i += 2) peso += malo(x + i, y + j) * 5 + Math.min(2, Math.abs(piso0[en(x + i, y + j)]! - piso)) * 0.7;
    if (peso >= menos) continue;
    // Donde van el primer cafetal y la casa no puede haber nada.
    for (let j = -8; j <= -1; j++) for (let i = -10; i <= 10; i++) peso += malo(x + i, y + j) * 40;
    if (crater && x - 17 < crater.x && crater.x < x + 18 && y - 13 < crater.y && crater.y < y + 14) peso += 5000;
    if (peso < menos) { menos = peso; inicio = { x, y }; }
  }
  const relieve = (x: number, y: number) => alto(x, y, Math.hypot(x - inicio.x, y - inicio.y));

  const nivel = new Int8Array(L * L); for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) nivel[y * L + x] = Math.max(0, Math.min(6, relieve(x, y)));
  const campos: CampoMapa[] = [], adornos: Adorno[] = [], puestos: { x: number; y: number; w: number; h: number }[] = [];
  /** Dónde se construye la primera línea: ahí no va nada. */
  const patio = { x: inicio.x - 11, y: inicio.y - 1, w: 24, h: 10 };
  const sirve = (x: number, y: number, w: number, h: number, aire: number) => {
    if (x < 2 || y < 2 || x + w > L - 2 || y + h > L - 2 || [...puestos, patio].some((p) => x < p.x + p.w + aire && p.x < x + w + aire && y < p.y + p.h + aire && p.y < y + h + aire)) return false;
    let bajo = 9, arriba = 0;
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { if (malo(x + i, y + j)) return false; const a = nivel[en(x + i, y + j)]!; bajo = Math.min(bajo, a); arriba = Math.max(arriba, a); }
    return arriba - bajo <= 2 && arriba < 6;
  };
  /** El mejor sitio de varios al azar, según `gusta`. */
  const buscar = (clave: number, w: number, h: number, aire: number, gusta: (x: number, y: number) => number, veces = 260) => {
    let mejor: { x: number; y: number } | null = null, nota = -Infinity;
    for (let i = 0; i < veces; i++) { const x = 2 + Math.floor(azar(clave, i, s + 502) * (L - w - 4)), y = 2 + Math.floor(azar(clave, i, s + 503) * (L - h - 4)), q = gusta(x + w / 2, y + h / 2); if (q > nota && sirve(x, y, w, h, aire)) { nota = q; mejor = { x, y }; } }
    return mejor;
  };
  const lejosDe = (x: number, y: number) => Math.min(...puestos.map((p) => Math.hypot(x - p.x - p.w / 2, y - p.y - p.h / 2)));
  const adornar = (tipo: TipoAdorno, x: number, y: number, w: number, h: number) => { const z = { tipo, x, y, w, h }; puestos.push(z); adornos.push(z); };
  // Los nombres se barajan: no siempre queda el mismo junto a la casa.
  const nombres = [...NOMBRES[l.region]].map((n, i) => [azar(i, 7, s + 504), n] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const sembrar = (x: number, y: number, w: number, h: number) => { const z = { nombre: nombres[campos.length]!, x, y, w, h }; puestos.push(z); campos.push(z); };

  // El cafetal pequeño y la casa quedan encima del patio, uno a cada lado.
  const izquierda = r(20) < 0.6; sembrar(inicio.x + (izquierda ? -7 : 1), inicio.y - 6, 6, 5); adornar('casa', inicio.x + (izquierda ? 0 : -6), inicio.y - 7, 6, 5);
  if (crater) adornar('crater', Math.max(2, Math.min(L - 10, Math.round(crater.x - 4))), Math.max(2, Math.round(crater.y - 4)), 8, 8);
  // El segundo cafetal, cerca, para que la finca crezca sin irse lejos.
  const mide = (i: number) => { const [a, b, c, d] = ([[6, 8, 5, 6], [8, 12, 6, 9], [10, 15, 8, 11]] as const)[t], grande = i < 2 ? 0 : r(30 + i); return [Math.round(a + (b - a) * grande), Math.round(c + (d - c) * r(50 + i) * (i < 2 ? 0.3 : 1))] as const; };
  const cafetal = (i: number, gusta: (x: number, y: number) => number) => { let [w, h] = mide(i); for (;;) { const q = buscar(100 + i * 10 + w, w, h, 2, gusta); if (q) return sembrar(q.x, q.y, w, h); if (w <= 5 && h <= 4) return; if (w > 5) w--; if (h > 4) h--; } };
  cafetal(1, (x, y) => -Math.hypot(x - inicio.x, y - inicio.y));
  // Los sitios de la región, bien repartidos.
  SITIOS[l.region].forEach(([tipo, w, h], i) => { if (tipo === 'crater') return; const q = buscar(300 + i, w, h, 1, lejosDe, 900) ?? buscar(320 + i, w, h, 0, lejosDe, 4000); if (q) adornar(tipo, q.x, q.y, w, h); });
  for (let i = 2; i < cuantos; i++) cafetal(i, (x, y) => Math.min(lejosDe(x, y), 13 + t * 3) - Math.hypot(x - inicio.x, y - inicio.y) * 0.1);
  VIDA.slice(0, [4, 8, 14][t]).forEach(([tipo, w, h], i) => { const q = buscar(400 + i, w, h, 1, (x, y) => -Math.abs(lejosDe(x, y) - 7)); if (q) adornar(tipo, q.x, q.y, w, h); });
  return { inicio, orilla, camino, relieve, canon, clara, playa, cana, campos, adornos };
}
