import { DISENOS } from './maquinas';
import { type Niveles, type TipoEdificio } from '../data/catalogo';

const CARROS = ['willys', 'servientrega', 'avianca'] as const;
/** Cuánto se corre cada uno hacia la salida y a qué tamaño va, para que quepa en su puesto. */
export const sitioDe = ({ trato }: Niveles) => [17, 16, 8][trato ?? 0]!;
export const tamanoDe = ({ trato }: Niveles) => [0.74, 0.8, 0.78][trato ?? 0]!;
/** El Despacho con su transporte, en un cuadro de `l` por `l`. */
export function iconoDespacho(atlas: { icono(n: string, l?: number): HTMLCanvasElement }, g: CanvasRenderingContext2D, nivel: Niveles, l: number) {
  const carro = [176, 168, 206][nivel.trato ?? 0]! * tamanoDe(nivel) * l / 192, c = (96 + sitioDe(nivel) * 2) * l / 192;
  g.drawImage(atlas.icono(baseDe('muelle', nivel), l), 0, 0); g.drawImage(atlas.icono(carroDe(nivel), carro), Math.min(c, l - carro / 2) - carro / 2, l * 0.47 - carro / 2);
}
export const carroDe = ({ trato }: Niveles) => CARROS[trato ?? 0]!;
/** El dibujo de base de lo que cambia entero con el nivel: el rancho, la casa y el empaque. */
/** El nivel que se ve en el dibujo: el Recibo cambia con sus puestos o con su rapidez. */
export const nivelCara = (tipo: TipoEdificio, { ritmo, puestos, oficio }: Niveles) => (tipo === 'recibo' ? Math.max(puestos ?? 0, oficio ?? 0) : ritmo ?? 0);
export function baseDe(tipo: TipoEdificio, nivel: Niveles): string {
  const { gente, cupo, trato } = nivel;
  const n = tipo === 'casa' ? gente : tipo === 'bodega' ? cupo : tipo === 'muelle' ? trato : tipo in DISENOS ? nivelCara(tipo, nivel) : 0;
  return n ? `${tipo}-${n}` : tipo;
}
/** Lo que se le pone encima a una pieza según lo que se le ha mejorado. */
export function adornosDe({ alcance }: Niveles): string[] {
  return alcance ? [`mejora-alcance-${alcance}`] : [];
}
