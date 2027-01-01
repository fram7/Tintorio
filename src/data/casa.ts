import type { Region } from '../sim/mapa';
import type { Mundo } from '../sim/mundo';
import { FINCA, type IdFinca } from './finca';
import { MEJORAS } from './mejoras';
import { NIVELES, type Nivel } from './niveles';

/** La casa principal. Adentro van las mejoras de la finca, que se compran con monedas; afuera se amplía, se pinta y se decora con orgullo. */
export type Cuarto = 'afuera' | 'cocina' | 'corredor' | 'sala' | 'alcoba' | 'patio' | 'taller';
export const CUARTOS: Record<Cuarto, string> = { afuera: 'Afuera', cocina: 'Cocina', corredor: 'Corredor', sala: 'Sala', alcoba: 'Alcoba', patio: 'Patio', taller: 'Taller' };
export type Familia = 'cafetera' | 'huila' | 'sierra';
export const familiaDe = (r: Region): Familia => (r === 'huila' || r === 'sierra' ? r : 'cafetera');

/** Los tamaños de la casa por fuera, en orgullo. El primero ya viene. Adentro, la casa mejora el piso sola. */
export const TAMANOS: readonly { nombre: string; dice: string; precio: number }[] = [
  { nombre: 'Ranchito', dice: 'Pequeño, pero propio.', precio: 0 },
  { nombre: 'Casa de familia', dice: 'Corredor más largo y piso de cemento rojo.', precio: 20 },
  { nombre: 'Casa grande', dice: 'Más cuartos y piso de tabla.', precio: 40 },
  { nombre: 'Casona', dice: 'Dos pisos y baldosa de flores.', precio: 70 },
  { nombre: 'Casona con mirador', dice: 'Se ve toda la finca, y hasta la del vecino.', precio: 120 },
];

export interface Pintura { nombre: string; muro: string; zocalo: string; madera: string; puerta: string; techo: 'teja' | 'zinc-rojo' | 'zinc-verde' | 'zinc-azul' }
const P = (nombre: string, muro: string, zocalo: string, madera: string, puerta: string, techo: Pintura['techo'] = 'teja'): Pintura => ({ nombre, muro, zocalo, madera, puerta, techo });
const ROJO = P('Rojo y azul', '#fbf3df', '#1d5f8a', '#c8352b', '#c8352b'), CAL = P('Cal y verde', '#fffaf0', '#6d7f5c', '#2f6f4f', '#2f6f4f');
const FIESTA = P('Fiesta de colores', '#fdf0c8', '#d9488b', '#f2a01f', '#1f8a8a');
export const PINTURAS: Record<Familia, readonly Pintura[]> = {
  cafetera: [ROJO, P('Azul y amarillo', '#fff6dc', '#f2b632', '#1f6fa8', '#1f6fa8'), CAL, FIESTA],
  huila: [P('Tapia y cedro', '#e3b983', '#a9663a', '#5b3820', '#5b3820'), P('Cal del pueblo', '#fbf3e2', '#9a5b38', '#6b4024', '#7c2f1c'), P('Rosa de la Tatacoa', '#e79a78', '#a8452f', '#6b3a24', '#33585c'), P('Añil', '#cfe0ea', '#2c5a94', '#40405c', '#2c5a94')],
  sierra: [P('Verde monte', '#e9efd8', '#5d8a5a', '#fbf6e6', '#2f6f4f', 'zinc-rojo'), P('Azul de mar', '#bfe0e6', '#2a7f9c', '#ffffff', '#1d5f8a', 'zinc-rojo'), P('Coral', '#f7c3a4', '#d8694c', '#fffaf0', '#1f8a8a', 'zinc-verde'), P('Mango maduro', '#fbd87c', '#e58a2c', '#fffaf0', '#c8352b', 'zinc-azul')],
};
/** El Cauca comparte la casa del Valle, pero arranca encalada, como en Popayán. */
export const pinturasDe = (r: Region) => (r === 'cauca' ? [PINTURAS.cafetera[2]!, PINTURAS.cafetera[1]!, PINTURAS.cafetera[0]!, PINTURAS.cafetera[3]!] : PINTURAS[familiaDe(r)]);
/** Cada pintura se paga una vez. */
export const PRECIO_PINTURA: readonly number[] = [0, 5, 10, 15];

export interface Cosa { nombre: string; dice: string; /** En orgullo. */ precio: number; /** Desde qué finca se consigue, contando desde cero. */ desde: number; /** Solo se consigue en su finca. */ solo?: true; x: number; y: number }
/** Adornos de afuera. Los sitios están pensados para que quepan todos sin taparse, ni entre ellos ni con la casa. */
export const COSAS = {
  materas: { desde: 0, precio: 5, nombre: 'Materas de novios', dice: 'Dicen que si se secan, hay chisme.', x: 156, y: 312 },
  banca: { desde: 0, precio: 8, nombre: 'Banca de guadua', dice: 'Para ver quién pasa.', x: 318, y: 312 },
  buganvil: { desde: 1, precio: 10, nombre: 'Buganvil', dice: 'Se riega poquito y presume mucho.', x: 446, y: 394 },
  farol: { desde: 0, precio: 12, nombre: 'Farol del camino', dice: 'Para el que llega tarde y calladito.', x: 204, y: 320 },
  naranjo: { desde: 1, precio: 15, nombre: 'Naranjo', dice: 'Jugo directo del palo.', x: 44, y: 394 },
  fuente: { desde: 1, precio: 25, nombre: 'Fuente de piedra', dice: 'Suena todo el día y no cansa.', x: 240, y: 382 },
  bandera: { desde: 2, precio: 18, nombre: 'Bandera de Colombia', dice: 'Se iza los festivos. Y cuando juega la Selección.', x: 396, y: 394 },
  willys: { desde: 2, precio: 40, nombre: 'Yipao', dice: 'Un Willys con trasteo, mercado y tres primos.', x: 330, y: 394 },
  orquideas: { desde: 2, precio: 35, nombre: 'Jardín de orquídeas', dice: 'Aquí se dan solas, en los troncos.', x: 120, y: 394 },
  // La del departamento es distinta en cada finca, y cada vez cuesta más.
  banderaValle: { desde: 0, solo: true, precio: 15, nombre: 'Bandera del Valle', dice: 'Celeste y blanca. La primera que iza la familia.', x: 177, y: 396 },
  banderaCauca: { desde: 1, solo: true, precio: 25, nombre: 'Bandera del Cauca', dice: 'Verde, amarillo y verde, como la loma sembrada.', x: 177, y: 396 },
  banderaHuila: { desde: 2, solo: true, precio: 40, nombre: 'Bandera del Huila', dice: 'Blanca, verde y amarilla. En junio la sacan a bailar.', x: 177, y: 396 },
  banderaMagdalena: { desde: 3, solo: true, precio: 45, nombre: 'Bandera del Magdalena', dice: 'Una estrella por cada municipio, y brisa le sobra.', x: 177, y: 396 },
  // Una mascota nueva en cada finca, y siempre lo más caro que se estrena allí.
  gallo: { desde: 0, precio: 25, nombre: 'Despertador', dice: 'Gallo colorado. Canta a las cuatro, y a las cinco por si acaso.', x: 262, y: 340 },
  mula: { desde: 1, precio: 45, nombre: 'Terca', dice: 'Mula arriera, con su bulto de café. Camina cuando ella quiere.', x: 120, y: 350 },
  gato: { desde: 2, precio: 70, nombre: 'Tinto', dice: 'Gato negro como el café. Vive afuera, y adentro ni se asoma.', x: 290, y: 350 },
  perro: { desde: 3, precio: 90, nombre: 'Tocayo', dice: 'Perro criollo, fiel y buen celador hasta las ocho. Anda por toda la casa.', x: 180, y: 372 },
} satisfies Record<string, Cosa>;
export type IdCosa = keyof typeof COSAS;
/** Andan sueltas por el patio y por la finca: no ocupan sitio ni se guardan. */
export const MASCOTAS = ['gallo', 'mula', 'gato', 'perro'] as const;
export type Mascota = typeof MASCOTAS[number];
/** Cómo contesta cada una, y cuántos segundos se queda quieta. */
export const CONTESTA_MASCOTA = { gallo: { dice: '¡Quiquiriquí!', suena: 'quiqui', quieto: 2.5 }, mula: { dice: '¡Iii-aah!', suena: 'rebuzno', quieto: 5 }, gato: { dice: 'Miau', suena: 'miau', quieto: 2.5 }, perro: { dice: '¡Guau!', suena: 'guau', quieto: 2.5 } } as const satisfies Record<Mascota, { dice: string; suena: string; quieto: number }>;
export const esMascota = (id: string): id is Mascota => (MASCOTAS as readonly string[]).includes(id);

/** Dónde aparece en la casa lo que se compra para toda la finca: una cosa por cada nivel. */
export const MUESTRA_MEJORA: Record<IdFinca, { cuarto: Cuarto; sitios: readonly (readonly [x: number, y: number, pared?: true])[] }> = {
  almuerzo: { cuarto: 'cocina', sitios: [[156, 222], [40, 264], [274, 296]] },
  descanso: { cuarto: 'corredor', sitios: [[52, 224], [300, 222], [200, 288]] },
  canastos: { cuarto: 'corredor', sitios: [[346, 286], [128, 92, true], [243, 92, true]] },
  camarotes: { cuarto: 'alcoba', sitios: [[56, 232], [272, 236]] },
  luna: { cuarto: 'alcoba', sitios: [[206, 86, true], [268, 86, true], [350, 297]] },
  fama: { cuarto: 'sala', sitios: [[228, 228], [288, 232], [212, 86, true], [284, 86, true], [350, 297]] },
  sombra: { cuarto: 'patio', sitios: [[62, 297], [300, 216], [346, 294]] },
  mecanico: { cuarto: 'taller', sitios: [[84, 268], [198, 252], [304, 288]] },
};
/** `almuerzo-2` es lo que trajo el segundo almuerzo. */
export type IdPuesto = IdCosa | `${IdFinca}-${number}`;
/** Lo que mide el dibujo de cada cosa. */
const MIDE: Record<string, readonly [ancho: number, alto: number]> = {
  materas: [70, 40], banca: [76, 36], perro: [46, 36], gato: [40, 36], gallo: [42, 42], mula: [80, 72], buganvil: [70, 74], farol: [32, 64], naranjo: [88, 108], fuente: [96, 74], bandera: [52, 92], banderaValle: [52, 92], banderaCauca: [52, 92], banderaHuila: [52, 92], banderaMagdalena: [52, 92], willys: [104, 70], orquideas: [84, 56],
  'almuerzo-1': [60, 58], 'almuerzo-2': [64, 62], 'almuerzo-3': [104, 62], 'descanso-1': [44, 62], 'descanso-2': [132, 60], 'descanso-3': [56, 40], 'canastos-1': [44, 42], 'canastos-2': [32, 56], 'canastos-3': [48, 40], 'camarotes-1': [80, 92], 'camarotes-2': [58, 46], 'luna-1': [40, 54], 'luna-2': [50, 40], 'luna-3': [62, 78], 'sombra-1': [88, 104], 'sombra-2': [38, 46], 'sombra-3': [46, 74], 'mecanico-1': [44, 34], 'mecanico-2': [74, 52], 'mecanico-3': [52, 48], 'fama-1': [54, 64], 'fama-2': [44, 66], 'fama-3': [52, 56], 'fama-4': [36, 54], 'fama-5': [50, 76],
};
/** Afuera todo se dibuja más pequeño, a la medida de la puerta. */
export const ESCALA_AFUERA = 0.8;

export interface CasaPrincipal {
  tamano: number; pintura: number;
  /** Pinturas ya compradas: se cambian gratis. */
  tiene: number[];
  /** Dónde quedó cada cosa. Los adornos están aquí desde que se compran; las mejoras, solo si se movieron. */
  cosas: Partial<Record<IdPuesto, { x: number; y: number; guardada?: true }>>;
  /** Logros por los que ya se ganó orgullo: no se pierden aunque después cambie la finca. */
  hitos: string[];
  /** Orgullo que no salió de logros: lo que ya se tenía cuando todo se compraba con monedas. */
  regalo: number;
}
export const casaNueva = (): CasaPrincipal => ({ tamano: 0, pintura: 0, tiene: [], cosas: {}, hitos: [], regalo: 0 });

const cual = (n: Nivel | null) => (n ? NIVELES.indexOf(n) : NIVELES.length - 1);
/** En el Valle se llega a la casa de familia, y en la Sierra, hasta el mirador. */
export const topeCasa = (n: Nivel | null) => cual(n) + 1;
/** Los adornos que se consiguen en esta finca. */
export const cosasPara = (n: Nivel | null) => (Object.keys(COSAS) as IdCosa[]).filter((id) => { const { desde, solo } = COSAS[id] as Cosa; return solo ? !!n && desde === cual(n) : desde <= cual(n); });
const partes = (id: IdPuesto) => { const [f, n] = id.split('-') as [IdFinca, string]; return { f, n: +n - 1 }; };
/** Los cuartos se abren al ampliar la casa: el tamaño desde el que hay cada uno. */
export const TAMANO_DE: Record<Cuarto, number> = { afuera: 0, cocina: 0, taller: 1, corredor: 1, sala: 2, alcoba: 2, patio: 3 };
const conCosas = (finca: Partial<Record<IdFinca, number>>, c: Cuarto) => (Object.keys(MUESTRA_MEJORA) as IdFinca[]).some((id) => MUESTRA_MEJORA[id].cuarto === c && !!finca[id]);
/** Quien ya tenía algo comprado en un cuarto lo conserva abierto. */
export const abierto = (casa: CasaPrincipal, finca: Partial<Record<IdFinca, number>>, c: Cuarto) => casa.tamano >= TAMANO_DE[c] || conCosas(finca, c);
export const cuartoDe = (id: IdPuesto): Cuarto => (id in COSAS ? 'afuera' : MUESTRA_MEJORA[partes(id).f].cuarto);
export const esDePared = (id: IdPuesto): boolean => { if (id in COSAS) return false; const { f, n } = partes(id); return !!MUESTRA_MEJORA[f].sitios[n]![2]; };
export const nombreDe = (id: IdPuesto): string => { if (id in COSAS) return COSAS[id as IdCosa].nombre; const { f, n } = partes(id); return FINCA[f].etapas[n]![0]; };
const sitioDe = (id: IdPuesto): { x: number; y: number } => { if (id in COSAS) return COSAS[id as IdCosa]; const { f, n } = partes(id), [x, y] = MUESTRA_MEJORA[f].sitios[n]!; return { x, y }; };

// ── Orgullo ──
/** Lo que vale cada logro en cada finca: una meta, algo aprendido aquí y cada marca de ventas. */
/** El valor de cada meta sube al quitar las de tutorial y crecimiento: el orgullo total de la finca sigue alcanzando para todo lo de afuera. */
const VALE = [{ meta: 9, aprende: 3, vende: 4 }, { meta: 32, aprende: 7, vende: 10 }, { meta: 119, aprende: 12, vende: 18 }, { meta: 77, aprende: 21, vende: 40 }] as const;
/** Costales y cajas vendidos en la finca. */
export const MARCAS = [5, 20, 60, 140, 280, 600] as const;
export interface Hito { id: string; texto: string; dice?: string; vale: number; listo: (m: Mundo) => boolean }
export const costalesVendidos = (m: Mundo) => Object.entries(m.vendido).reduce((a, [t, n]) => a + (/^(costal|caja|bolsa)/.test(t) ? n : 0), 0);
export function hitosDe(n: Nivel | null): Hito[] {
  const v = VALE[cual(n)]!;
  let k = 0;
  return [
    ...(n?.metas ?? []).map((q): Hito => ({ id: `meta-${q.clave ?? k++}`, texto: q.texto, dice: q.dice, vale: q.vale ?? v.meta, listo: (m) => q.lleva(m) >= q.total })),
    ...MARCAS.map((k): Hito => ({ id: `vende-${k}`, texto: `Vende ${k} costales o pacas en total`, vale: v.vende, listo: (m) => costalesVendidos(m) >= k })),
    ...MEJORAS.filter((q) => !n || n.ensena.includes(q.id)).map((q): Hito => ({ id: `aprende-${q.id}`, texto: `Desbloquea ${q.nombre}`, vale: v.aprende, listo: (m) => m.mejoras.has(q.id) })),
  ];
}
/** Lo que ha costado todo lo que tiene la casa por fuera. */
export const gastado = (c: CasaPrincipal) => TAMANOS.slice(0, c.tamano + 1).reduce((a, t) => a + t.precio, 0) + c.tiene.reduce((a, n) => a + PRECIO_PINTURA[n]!, 0) + (Object.keys(COSAS) as IdCosa[]).reduce((a, id) => a + (c.cosas[id] ? COSAS[id].precio : 0), 0);

// ── Los sitios ──
interface Caja { x: number; y: number; w: number; h: number }
/** El espacio que ocupa una cosa. Las de pared van centradas; las demás se apoyan en su base. */
export function cajaDe(id: IdPuesto, x: number, y: number): Caja {
  const k = id in COSAS ? ESCALA_AFUERA : 1, [a, b] = MIDE[id]!, w = a * k, h = b * k;
  return { x: x - w / 2, y: esDePared(id) ? y - h / 2 : y - h, w, h };
}
export const chocan = (a: Caja, b: Caja) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const C = (x: number, y: number, w: number, h: number): Caja => ({ x, y, w, h });
/** Lo que ya está dibujado en cada cuarto y no se debe tapar. Afuera es la casa en su tamaño más grande, para que ampliarla no se monte sobre los adornos. */
const FIJOS: Record<Exclude<Cuarto, 'afuera'>, readonly Caja[]> = {
  cocina: [C(0, 26, 114, 166), C(169, 40, 92, 84), C(263, 44, 100, 90), C(194, 158, 120, 68)],
  corredor: [C(150, 60, 64, 116), C(50, 70, 52, 62), C(272, 70, 52, 62), C(82, 162, 54, 72), C(56, 240, 80, 58), C(0, 34, 18, 266), C(382, 34, 18, 266)],
  sala: [C(0, 60, 62, 116), C(118, 56, 44, 56), C(74, 172, 112, 60), C(321, 138, 58, 76)],
  alcoba: [C(22, 48, 88, 76), C(128, 58, 36, 56), C(121, 116, 110, 112), C(313, 100, 66, 114), C(217, 217, 34, 40)],
  patio: [C(133, 202, 134, 60)],
  taller: [C(22, 48, 88, 76), C(140, 50, 130, 76), C(322, 116, 64, 100)],
};
export const PUESTA_CASA = { x: 10, y: 10, escala: 1.15 };
const FUERA: Record<Familia, readonly Caja[]> = { cafetera: [C(37, 0, 406, 262), C(17, 150, 74, 136)], huila: [C(37, 0, 406, 262), C(15, 150, 78, 140), C(387, 150, 80, 140)], sierra: [C(37, 0, 406, 266), C(12, 180, 116, 118)] };
export const fijosDe = (cuarto: Cuarto, r: Region): readonly Caja[] => (cuarto === 'afuera' ? FUERA[familiaDe(r)] : FIJOS[cuarto]);

/** Hasta dónde se puede correr una cosa sin que se salga del piso, de la pared o del patio. */
export function acomodar(id: IdPuesto, x: number, y: number): { x: number; y: number } {
  const fuera = id in COSAS, { w, h } = cajaDe(id, 0, 0), ancho = fuera ? 480 : 400, [arriba, abajo] = esDePared(id) ? [34 + h / 2, 136 - h / 2] : fuera ? [266 + h * 0.3, 396] : [200, 298];
  return { x: Math.round(Math.max(w / 2 + 2, Math.min(ancho - w / 2 - 2, x))), y: Math.round(Math.max(arriba!, Math.min(abajo!, y))) };
}

/** Todo lo que hay en un cuarto, de atrás hacia adelante. */
export function puestasEn(casa: CasaPrincipal, finca: Partial<Record<IdFinca, number>>, cuarto: Cuarto, guardadas = false): { id: IdPuesto; x: number; y: number; guardada: boolean }[] {
  const todas: IdPuesto[] = (Object.keys(casa.cosas) as IdPuesto[]).filter((id) => id in COSAS && !esMascota(id));
  for (const f of Object.keys(MUESTRA_MEJORA) as IdFinca[]) for (let k = 1; k <= (finca[f] ?? 0); k++) todas.push(`${f}-${k}`);
  return todas.filter((id) => cuartoDe(id) === cuarto).map((id) => { const p = casa.cosas[id], s = sitioDe(id); return { id, x: p?.x ?? s.x, y: p?.y ?? s.y, guardada: !!p?.guardada }; })
    .filter((p) => guardadas || !p.guardada).sort((a, b) => +esDePared(b.id) - +esDePared(a.id) || a.y - b.y);
}
/** El sitio libre más cercano a donde se quiso poner, o null si no cabe en ninguna parte. */
export function sitioLibre(casa: CasaPrincipal, finca: Partial<Record<IdFinca, number>>, r: Region, id: IdPuesto, x: number, y: number): { x: number; y: number } | null {
  const cuarto = cuartoDe(id), tapan = [...fijosDe(cuarto, r), ...puestasEn(casa, finca, cuarto).filter((p) => p.id !== id).map((p) => cajaDe(p.id, p.x, p.y))];
  const libre = (q: { x: number; y: number }) => { const c = cajaDe(id, q.x, q.y); return !tapan.some((t) => chocan(c, t)); };
  let mejor: { x: number; y: number } | null = null, cerca = Infinity;
  for (const q of [acomodar(id, x, y), sitioDe(id)]) { const d = Math.hypot(q.x - x, q.y - y); if (d < cerca && libre(q)) { mejor = { x: q.x, y: q.y }; cerca = d; } if (cerca < 40) return mejor; }
  for (let i = -480; i <= 480; i += 6) for (let j = -300; j <= 300; j += 6) { const d = Math.hypot(i, j); if (d >= cerca) continue; const q = acomodar(id, x + i, y + j), e = Math.hypot(q.x - x, q.y - y); if (e < cerca && libre(q)) { mejor = q; cerca = e; } }
  return mejor;
}

/** Lo que dicen en la vereda, según cuánto de lo que se consigue aquí ya tiene la casa por fuera. */
export const FAMA_CASA = ['Recién llegados', 'Ya huele a casa', 'Casa de visita', 'Orgullo de la vereda', 'Casa de postal'] as const;
export function encanto(casa: CasaPrincipal, n: Nivel | null) {
  const hay = cosasPara(n), tiene = hay.filter((id) => casa.cosas[id]).length + casa.tamano, total = hay.length + topeCasa(n);
  return { tiene, total, puesto: tiene >= total ? 4 : Math.min(3, Math.floor(tiene / total * 4)) };
}

/** Lo que valía en monedas antes de que existiera el orgullo, para devolverlo. */
const ANTES: Record<string, number> = { materas: 15, banca: 25, perro: 60, buganvil: 90, farol: 120, bandera: 300, willys: 1500, orquideas: 2200, loza: 40, platanos: 20, hule: 45, molino: 110, tinajero: 90, nevera: 600, espresso: 4000, geranios: 18, mecedora: 35, colibries: 80, domino: 150, corazon: 50, sofa: 160, televisor: 180, sombrero: 70, tiple: 220, victrola: 700, estatuilla: 400, mochila: 500, piano: 6000, cama: 150, baul: 120, virgen: 90, escaparate: 500, toldillo: 800, fuente: 900, naranjo: 700, mesalarga: 1200, bifloras: 1500, telescopio: 3000, chinchorro: 2500, catacion: 5000 };
const TAMANO_ANTES = [0, 150, 1200, 5000, 20000], ACABADO_ANTES: Record<string, readonly number[]> = { pintura: [0, 40, 120, 300], piso: [0, 30, 150, 600] };
/** Una casa guardada cuando todo se compraba con monedas: devuelve la plata y deja regalado lo que sigue existiendo. */
export function traerCasa(d: { tamano?: number; pintura?: number; tiene?: (string | number)[]; cosas?: Record<string, unknown> }): { monedas: number; casa: CasaPrincipal } {
  const casa = casaNueva(); let monedas = 0;
  casa.tamano = d.tamano ?? 0; casa.pintura = d.pintura ?? 0;
  for (let k = 1; k <= casa.tamano; k++) monedas += TAMANO_ANTES[k] ?? 0;
  for (const t of d.tiene ?? []) { const [que, n] = String(t).split('-') as [string, string]; monedas += ACABADO_ANTES[que]?.[+n] ?? 0; if (que === 'pintura' && PRECIO_PINTURA[+n]) casa.tiene.push(+n); }
  for (const id of Object.keys(d.cosas ?? {})) { monedas += ANTES[id] ?? 0; if (id in COSAS) casa.cosas[id as IdCosa] = { x: COSAS[id as IdCosa].x, y: COSAS[id as IdCosa].y }; }
  casa.regalo = gastado(casa);
  return { monedas, casa };
}
