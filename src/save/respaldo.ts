import { Mundo } from '../sim/mundo';
import { Mapa } from '../sim/mapa';
import { ACTUAL, ANTES, AVANCE, CARTAS, PARTIDAS, RELOJ, type IdPartida } from './fincas';
import { cargar } from './partida';

/** Lo que se necesita de `localStorage`; en las pruebas es un mapa cualquiera. */
export type Almacen = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
interface Respaldo { juego: 'pachorio'; respaldo: 1; fecha: string; datos: Record<string, string> }
export interface FincaGuardada { id: IdPartida; nombre: string; monedas: number }

const CLAVES = [...PARTIDAS.map((p) => p.clave), ACTUAL, AVANCE, RELOJ, CARTAS];

/** Junta todas las fincas y el avance de la historia en un solo texto. */
export function crearRespaldo(a: Almacen, fecha = new Date()): string {
  const datos: Record<string, string> = {};
  for (const k of CLAVES) { const v = a.getItem(k); if (v !== null) datos[k] = v; }
  return JSON.stringify({ juego: 'pachorio', respaldo: 1, fecha: fecha.toISOString(), datos } satisfies Respaldo);
}

/** Abre cada finca de la copia antes de aceptarla. Devuelve null si algo no sirve. */
export function leerRespaldo(texto: string): { datos: Record<string, string>; fincas: FincaGuardada[] } | null {
  try {
    const r = JSON.parse(texto) as Partial<Respaldo> | null;
    if (r?.juego !== 'pachorio' || r.respaldo !== 1 || !r.datos || typeof r.datos !== 'object') return null;
    const datos: Record<string, string> = {}, fincas: FincaGuardada[] = [];
    for (const k of CLAVES) { const v = r.datos[k]; if (v === undefined) continue; if (typeof v !== 'string') return null; datos[k] = v; }
    for (const p of PARTIDAS) {
      const g = datos[p.clave];
      if (g === undefined) continue;
      const m = new Mundo(Mapa.de(p.region), p.nivel);
      if (!cargar(m, g) || !Number.isFinite(m.monedas) || !Number.isFinite(m.tick)) return null;
      fincas.push({ id: p.id, nombre: m.nombre, monedas: m.monedas });
    }
    if (datos[CARTAS] !== undefined) JSON.parse(datos[CARTAS]);
    if (datos[AVANCE] !== undefined && !Array.isArray(JSON.parse(datos[AVANCE]))) return null;
    return fincas.length ? { datos, fincas } : null;
  } catch { return null; }
}

function escribir(a: Almacen, datos: Record<string, string>) { for (const k of CLAVES) if (k in datos) a.setItem(k, datos[k]!); else a.removeItem(k); }

/** Reemplaza todas las fincas. Lo que había queda aparte y, si algo falla a mitad de camino, se devuelve. */
export function traerRespaldo(a: Almacen, texto: string): boolean {
  const nuevo = leerRespaldo(texto);
  if (!nuevo) return false;
  const antes = crearRespaldo(a), previo = (JSON.parse(antes) as Respaldo).datos;
  try { a.setItem(ANTES, antes); } catch { return false; } // Sin copia de lo de antes no se toca nada.
  try { escribir(a, nuevo.datos); return true; } catch {
    for (const k of CLAVES) a.removeItem(k); // Libera espacio para que lo de antes vuelva a caber.
    escribir(a, previo);
    return false;
  }
}

/** Lo que había antes de la última copia que se trajo, si sirve. */
export const loDeAntes = (a: Almacen) => { const t = a.getItem(ANTES); return t && leerRespaldo(t) ? t : null; };
