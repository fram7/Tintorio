import archivo from './nombres-fincas.json';

/** Los títulos aprobados, tal como se muestran: «Finca…» o «Hacienda…». */
export const NOMBRES_FINCAS: readonly string[] = archivo.aprobados.map((x) => x.titulo);

const EN_LISTA = new Set(NOMBRES_FINCAS);

/** Si el nombre es uno de los aprobados, con su «Finca» o «Hacienda». */
export const esNombreDeFinca = (nombre: string) => EN_LISTA.has(nombre);

/** Escoge un nombre de la lista que no esté entre los usados. Devuelve null si ya se usaron todos. */
export function nombreDeFincaAlAzar(usados: Iterable<string>, azar: () => number = Math.random): string | null {
  const ya = new Set(usados);
  const libres = NOMBRES_FINCAS.filter((nombre) => !ya.has(nombre));
  if (!libres.length) return null;
  return libres[Math.min(libres.length - 1, Math.floor(azar() * libres.length))]!;
}
