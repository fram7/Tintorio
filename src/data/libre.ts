import type { Region } from '../sim/mapa';
import type { IdNivel } from './niveles';

/** Un mapa libre se describe completo con esto: con lo mismo sale siempre el mismo mapa. */
export type RegionLibre = Exclude<Region, 'valle'>;
export interface MapaLibre { region: RegionLibre; tamano: 0 | 1 | 2; /** Con qué se empieza sabiendo. */ saber: 0 | 1 | 2; /** Plata sin límite. */ infinito: boolean; semilla: string }

export const REGIONES_LIBRES: readonly { region: RegionLibre; letra: string; nivel: IdNivel; nombre: string }[] = [
  { region: 'vallecito', letra: 'V', nivel: 'valle', nombre: 'Valle' }, { region: 'cauca', letra: 'C', nivel: 'cauca', nombre: 'Cauca' },
  { region: 'huila', letra: 'H', nivel: 'huila', nombre: 'Huila' }, { region: 'sierra', letra: 'S', nivel: 'sierra', nombre: 'Sierra' },
];
/** Los lados son múltiplos de 32 porque el terreno se dibuja por bloques de ese tamaño. */
export const TAMANOS_LIBRES = [{ nombre: 'Pequeño', lado: 64, campos: 4 }, { nombre: 'Mediano', lado: 96, campos: 8 }, { nombre: 'Grande', lado: 128, campos: 14 }] as const;
export const SABERES = [
  { nombre: 'Desde cero', dice: 'Todo por desbloquear', monedas: 60 }, { nombre: 'A medio camino', dice: 'Lo del Valle y el Cauca', monedas: 800 }, { nombre: 'Todo', dice: 'Nada bloqueado', monedas: 2000 },
] as const;

export const LARGO_SEMILLA = 10;
/** Solo letras sin tilde y números, para poder dictarla. */
export const limpiarSemilla = (t: string) => t.normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LARGO_SEMILLA);
/** Sin letras que se confundan con números. */
const LETRAS = 'ACDEFGHJKLMNPQRTUVWXY34679';
export const semillaAlAzar = () => Array.from({ length: 6 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('');
/** El número con el que se arma el mapa. */
export function numeroDe(semilla: string): number { let h = 2166136261; for (const c of semilla) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 1_000_000_007; }

/** Lo que se comparte: región, tamaño, tecnología, plata y semilla. «H32N-CAFETO». */
export const codigoDe = (l: MapaLibre) => `${REGIONES_LIBRES.find((r) => r.region === l.region)!.letra}${l.tamano + 1}${l.saber + 1}${l.infinito ? 'S' : 'N'}-${l.semilla}`;
export function leerCodigo(t: string): MapaLibre | null {
  const p = /^\s*([VCHS])([123])([123])([SN])-([A-Z0-9]{1,10})\s*$/i.exec(t);
  if (!p) return null;
  const letra = p[1]!.toUpperCase();
  return { region: REGIONES_LIBRES.find((r) => r.letra === letra)!.region, tamano: (+p[2]! - 1) as 0, saber: (+p[3]! - 1) as 0, infinito: p[4]!.toUpperCase() === 'S', semilla: p[5]!.toUpperCase() };
}
