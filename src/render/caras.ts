import { DISENOS } from './maquinas';
import { type Niveles, type TipoEdificio } from '../data/catalogo';

const CARROS = ['burro', 'willys', 'camion'] as const;
/** Cuánto se corre cada uno hacia la salida, para que quepa en su puesto. */
export const sitioDe = ({ trato }: Niveles) => [10, 14, 5][trato ?? 0]!;
export const carroDe = ({ trato }: Niveles) => CARROS[trato ?? 0]!;
/** El dibujo de base de lo que cambia entero con el nivel: el rancho, la casa y el empaque. */
/** El nivel que se ve en el dibujo: el Recibo cambia con sus puestos o con su rapidez. */
export const nivelCara = (tipo: TipoEdificio, { ritmo, puestos, oficio }: Niveles) => (tipo === 'recibo' ? Math.max(puestos ?? 0, oficio ?? 0) : ritmo ?? 0);
export function baseDe(tipo: TipoEdificio, nivel: Niveles): string {
  const { gente, cupo } = nivel;
  const n = tipo === 'casa' ? gente : tipo === 'bodega' ? cupo : tipo in DISENOS ? nivelCara(tipo, nivel) : 0;
  return n ? `${tipo}-${n}` : tipo;
}
/** Lo que se le pone encima a una pieza según lo que se le ha mejorado. */
export function adornosDe({ trato, alcance }: Niveles): string[] {
  return [trato && `mejora-carga-${trato}`, alcance && `mejora-alcance-${alcance}`].filter((x) => !!x) as string[];
}
