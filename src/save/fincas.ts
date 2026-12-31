import { esClase, type IdClase } from '../data/clases';
import './almacen';
import { NIVELES, type IdNivel, type Nivel } from '../data/niveles';
import { limpiarPersona } from '../data/historia';
import { Mapa, type Region } from '../sim/mapa';
import { leerCodigo, type MapaLibre } from '../data/libre';
import { esNombreDeFinca, nombreDeFincaAlAzar } from '../data/nombres-fincas';

/** Cada finca tiene su propia partida: las cuatro de la historia y las del juego libre. */
export type IdPartida = `historia-${IdNivel}` | `libre-${number}` | 'libre-sierra' | 'libre-huila' | 'libre-valle';
export interface Partida { id: IdPartida; clave: string; region: Region; nivel: Nivel | null; /** Los que salen de una semilla: cómo se armó, o null si ese puesto está vacío. */ libre?: MapaLibre | null }
/** El mapa va escrito en la propia partida, así una copia lo trae completo. */
export const libreDe = (g: string | null | undefined): MapaLibre | null => leerCodigo(/"libre":"([A-Z0-9-]+)"/.exec(g ?? '')?.[1] ?? '');
/** El terreno de una partida; `g` es lo guardado, si viene de una copia. */
export function mapaDe(p: Partida, g?: string): Mapa { const l = p.libre === undefined ? null : g === undefined ? p.libre : libreDe(g); return l ? Mapa.libre(l) : Mapa.de(p.region); }

/** En las pruebas automáticas no hay navegador. */
const guardado: Storage | null = typeof window === 'undefined' ? null : window.localStorage;

/** Cambia cuando los mapas se rehacen y se empieza de cero: lo de antes se borra una sola vez. */
const EDICION = '2', MARCA = 'pachorio-edicion', MODO = 'pachorio-modo';
try {
  if (guardado && guardado.getItem(MARCA) !== EDICION) {
    for (const k of Object.keys(guardado)) if (k.startsWith('pachorio')) guardado.removeItem(k);
    guardado.setItem(MARCA, EDICION);
  }
} catch (e) { console.error('No se pudo preparar el guardado', e); }

/** Modo de pruebas: plata sin fin y todas las fincas abiertas. Guarda aparte, sin tocar la historia. */
/** La versión publicada no trae atajos para probar. */
export const PUBLICO = !!import.meta.env.VITE_PUBLICO;
const leerModo = () => { if (PUBLICO) return false; try { return guardado?.getItem(MODO) === 'pruebas'; } catch { return false; } };
export const PRUEBAS = leerModo();
export const ponerPruebas = (si: boolean) => { if (si) guardado?.setItem(MODO, 'pruebas'); else guardado?.removeItem(MODO); };
const PRE = PRUEBAS ? 'pachorio-pruebas-' : 'pachorio-';

const leer = (k: string) => { try { return guardado?.getItem(k) ?? null; } catch { return null; } };
/** Caben doce mapas libres guardados. Los otros son de antes: ya no salen en el mapa, pero lo guardado se conserva. */
const LIBRES: Partida[] = [
  ...Array.from({ length: 12 }, (_, i) => i + 1).map((n): Partida => { const clave = `${PRE}libre-${n}`, libre = libreDe(leer(clave)); return { id: `libre-${n}`, clave, region: libre?.region ?? 'sierra', nivel: null, libre }; }),
  { id: 'libre-sierra', clave: `${PRE}partida-sierra`, region: 'sierra', nivel: null },
  { id: 'libre-huila', clave: `${PRE}partida-huila`, region: 'huila', nivel: null },
  { id: 'libre-valle', clave: `${PRE}partida`, region: 'valle', nivel: null },
];
export const PARTIDAS: readonly Partida[] = [...NIVELES.map((n): Partida => ({ id: `historia-${n.id}`, clave: `${PRE}historia-${n.id}`, region: n.region, nivel: n })), ...LIBRES];
export const ACTUAL = `${PRE}finca`, AVANCE = `${PRE}historia`, ANTES = `${PRE}antes`, RELOJ = `${PRE}reloj`, CARTAS = `${PRE}cartas`, USADOS = `${PRE}nombres-usados`;
/** Los nombres de la lista que este jugador ya gastó, aunque haya borrado o cambiado la finca. */
const leerUsados = (): string[] => { try { const d: unknown = JSON.parse(leer(USADOS) ?? '[]'); return Array.isArray(d) ? d.filter((x): x is string => typeof x === 'string') : []; } catch { return []; } };
/** Todos los nombres que ya son de alguna finca guardada o que se usaron antes en este navegador. */
export function nombresUsados(): Set<string> {
  const usados = new Set(leerUsados());
  for (const p of PARTIDAS) {
    const g = leer(p.clave); if (!g) continue;
    try { const n = (JSON.parse(g) as { nombre?: unknown }).nombre; if (typeof n === 'string' && n) usados.add(n); } catch { /* Una partida dañada se aparta al abrirla; aquí no estorba. */ }
  }
  return usados;
}
/** Aparta un nombre de la lista para que el sorteo no lo vuelva a dar a este jugador. */
export function anotarNombre(nombre: string) {
  const usados = leerUsados();
  if (!esNombreDeFinca(nombre) || usados.includes(nombre)) return;
  usados.push(nombre);
  try { guardado?.setItem(USADOS, JSON.stringify(usados)); } catch (e) { console.error('No se pudo guardar el nombre usado', e); }
}
/** El nombre de una finca nueva: la del abuelo en el Valle es fija; las demás salen al azar sin repetir. */
export function nombreParaFinca(nivel: Nivel | null, azar: () => number = Math.random): string | null {
  if (nivel?.id === 'valle') return nivel.finca;
  const nombre = nombreDeFincaAlAzar(nombresUsados(), azar);
  if (nombre) anotarNombre(nombre);
  return nombre;
}
/** `curso`: está en la escuelita; `lista`: ya salió y sigue el Valle, sin repetir las cartas. */
export const ESCUELA = `${PRE}escuela`;
/** En qué lección se iba y cómo estaba la finca: si se cierra a la mitad, se retoma. */
export const APUNTE = `${PRE}escuela-finca`;
export const enEscuela = () => { try { return localStorage.getItem(ESCUELA) === 'curso'; } catch { return false; } };
export const marcarEscuela = (v: 'curso' | 'lista' | null) => { try { if (v) localStorage.setItem(ESCUELA, v); else localStorage.removeItem(ESCUELA); return true; } catch { return false; } };
export const vieneDeEscuela = () => { try { return localStorage.getItem(ESCUELA) === 'lista'; } catch { return false; } };

/** La clase de un café especial que está abierta, y las que ya se ofrecieron. */
export const CLASE = `${PRE}clase`, CLASES_VISTAS = `${PRE}clases-vistas`;
export const claseAbierta = (): IdClase | null => { try { const c = localStorage.getItem(CLASE); return esClase(c) ? c : null; } catch { return null; } };
export const abrirClase = (id: IdClase | null) => { try { if (id) localStorage.setItem(CLASE, id); else localStorage.removeItem(CLASE); return true; } catch { return false; } };
/** Dice si toca invitar, y lo recuerda: cada clase se ofrece una sola vez. */
export const tocaInvitar = (id: IdClase) => { try { const v = (localStorage.getItem(CLASES_VISTAS) ?? '').split(',').filter(Boolean); if (v.includes(id)) return false; localStorage.setItem(CLASES_VISTAS, [...v, id].join()); return true; } catch { return false; } };

/** Al cerrar un mapa libre se vuelve a la última finca de la historia. */
export const ULTIMA = `${PRE}ultima`;
export const recordar = (id: IdPartida) => { localStorage.setItem(ACTUAL, id); if (id.startsWith('historia-')) localStorage.setItem(ULTIMA, id); };
export const ultima = (): IdPartida => { const p = PARTIDAS.find((x) => x.id === leer(ULTIMA)); return p?.nivel && abierta(p.nivel) ? p.id : PARTIDAS[0]!.id; };
/** Un puesto sin usar. Se mira lo guardado, por si otra pestaña lo ocupó. */
export const puestoLibre = () => PARTIDAS.find((p) => p.libre === null && leer(p.clave) === null);
/** Guarda otra vez el mismo mapa, tal como está, en otro puesto. Devuelve el nombre de la copia, o null si no hay puesto. */
export function copiarPartida(de: Partida): string | null {
  const p = puestoLibre(), g = leer(de.clave); if (!p || !g) return null;
  const d = JSON.parse(g) as { nombre?: string }, base = (d.nombre ?? 'Mapa libre').replace(/ \(\d+\)$/, '').slice(0, 19), usados = PARTIDAS.filter((x) => x.libre).map((x) => { try { return (JSON.parse(leer(x.clave) ?? '{}') as { nombre?: string }).nombre; } catch { return ''; } });
  let n = 2; while (usados.includes(`${base} (${n})`)) n++;
  d.nombre = `${base} (${n})`; localStorage.setItem(p.clave, JSON.stringify(d)); p.libre = libreDe(g); p.region = p.libre!.region;
  return d.nombre;
}
/** `?nivel=` abre una finca de la historia y `?region=` una del juego libre, sin recordarlas. */
export function escogida(q: URLSearchParams): Partida {
  if (PUBLICO) q = new URLSearchParams();
  const pide = q.has('nivel') ? `historia-${q.get('nivel')}` : q.has('region') ? `libre-${q.get('region')}` : localStorage.getItem(ACTUAL);
  const p = PARTIDAS.find((x) => x.id === pide) ?? PARTIDAS[0]!;
  return p.libre === null || (p.nivel && !q.has('nivel') && !abierta(p.nivel)) ? PARTIDAS[0]! : p;
}

export function pasados(): Set<IdNivel> {
  try { const d: unknown = JSON.parse(localStorage.getItem(AVANCE) ?? '[]'); return new Set(Array.isArray(d) ? NIVELES.map((n) => n.id).filter((id) => d.includes(id)) : []); } catch { return new Set(); }
}
/** Devuelve true si es la primera vez que se completa. */
export function pasar(id: IdNivel): boolean {
  const p = pasados();
  if (p.has(id)) return false;
  anotarHistoria({}); // Antes de sumarla: la que sigue ahora se compra.
  localStorage.setItem(AVANCE, JSON.stringify([...p, id]));
  return true;
}
/** Cómo le dice el abuelo a quien juega y las fincas compradas. Antes se abrían solas al completar la anterior: esas ya son suyas. */
export function historia(): { nombre: string; compradas: IdNivel[] } {
  let d: { nombre?: unknown; compradas?: unknown } | null = null;
  try { d = JSON.parse(localStorage.getItem(CARTAS) ?? 'null'); } catch { /* Se arma de nuevo. */ }
  const listas = pasados();
  return { nombre: typeof d?.nombre === 'string' ? limpiarPersona(d.nombre) : '', compradas: NIVELES.filter((n, i) => i && (Array.isArray(d?.compradas) ? d.compradas.includes(n.id) : listas.has(NIVELES[i - 1]!.id))).map((n) => n.id) };
}
export function anotarHistoria(c: Partial<ReturnType<typeof historia>>) { try { localStorage.setItem(CARTAS, JSON.stringify({ ...historia(), ...c })); } catch (e) { console.error('No se pudo guardar la historia', e); } }
export const abierta = (n: Nivel) => PRUEBAS || n === NIVELES[0] || historia().compradas.includes(n.id);
/** Los mapas libres son el premio por completar las cuatro fincas. Los que ya estaban creados se siguen abriendo. */
export const libreAbierto = () => PRUEBAS || pasados().size === NIVELES.length;
/** Se puede comprar al completar la anterior. */
export const enVenta = (n: Nivel) => { const antes = NIVELES[NIVELES.indexOf(n) - 1]; return !!antes && !abierta(n) && pasados().has(antes.id); };
/** Sin partida, o abierta sin haber sembrado ni puesto nada: puede haber corrido unos pasos mientras se leía. */
export const sinTocar = (g: string | null) => { try { const d = JSON.parse(g ?? 'null') as { tick: number; edificios: unknown[]; campos?: ({ variedad?: unknown } | null)[] } | null; return !d || (d.tick < 1200 && !d.edificios.length && !d.campos?.some((c) => c?.variedad)); } catch { return false; } };
export const sinJugar = (p: Partida) => sinTocar(localStorage.getItem(p.clave));
export const empezada = (p: Partida) => localStorage.getItem(p.clave) !== null;

/** Lo jugado entre todas las fincas, en pasos. Con eso se sabe cuánto trabajó sola cada una. */
export const leerReloj = () => { try { return Number(localStorage.getItem(RELOJ)) || 0; } catch { return 0; } };
/** Hasta una hora: más allá, la finca descansa. */
export const MAXIMO_SOLA = 60 * 1200;
export const atraso = (reloj: number, guardada: number | null) => (guardada === null ? 0 : Math.min(MAXIMO_SOLA, Math.max(0, reloj - guardada)));
