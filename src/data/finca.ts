export type IdFinca = 'almuerzo' | 'descanso' | 'canastos' | 'camarotes' | 'luna' | 'sombra' | 'mecanico' | 'fama';
export interface MejoraFinca {
  grupo: 'La gente' | 'El café' | 'El negocio';
  /** Cada nivel tiene su propio nombre y su cuento. */
  etapas: readonly (readonly [nombre: string, dice: string])[];
  /** Lo que vale en cada nivel; el primero es sin mejorar. */
  valores: readonly number[];
  precios: readonly number[];
  ver: (n: number) => string;
}
const mas = (que: string) => (n: number) => `${que} +${Math.round((n - 1) * 100)} %`;

/** Con buena comida y buen canasto se cuida la mata y se bota menos grano: parte más de café en cada nivel. */
export const CUIDA = { almuerzo: [0, 0.04, 0.08, 0.12], canastos: [0, 0.02, 0.05, 0.08] } as const;

/** Mejoras de toda la finca, que se compran en la casa. Son para siempre: por eso cuestan harto y no se devuelven. */
export const FINCA: Record<IdFinca, MejoraFinca> = {
  almuerzo: { grupo: 'La gente', valores: [1, 1.15, 1.3, 1.5], precios: [300, 1200, 3500], ver: (n) => `${mas('Cogen')(n)}, café +${Math.round(CUIDA.almuerzo[FINCA.almuerzo.valores.indexOf(n)]! * 100)} %`, etapas: [
    ['Sancocho con presa', 'Se acabó el sancocho de puro hueso.'], ['Asado huilense', 'Cerdo adobado toda la noche. Nadie falta el lunes.'], ['Lechona los viernes', 'Hasta los de la finca vecina piden trabajo.']] },
  descanso: { grupo: 'La gente', valores: [1, 1.3, 1.7, 2.2], precios: [100, 350, 1000], ver: mas('Caminan'), etapas: [
    ['Radio con carrilera', 'Caminan al ritmo de la música.'], ['Hamacas en el corredor', 'Diez minuticos, y quedan como nuevos.'], ['La siesta sagrada', 'Al que despierte a otro le toca lavar los platos.']] },
  canastos: { grupo: 'La gente', valores: [12, 16, 20, 24], precios: [200, 700, 2000], ver: (n) => `Cargan ${n} kg, café +${Math.round(CUIDA.canastos[FINCA.canastos.valores.indexOf(n)]! * 100)} %`, etapas: [
    ['Coco más grande', 'El canasto de la cintura, talla L.'], ['Correa acolchada', 'La espalda lo agradece.'], ['Faja del abuelo', 'Nadie sabe cómo funciona, pero funciona.']] },
  camarotes: { grupo: 'La gente', valores: [0, 1, 2], precios: [200, 600], ver: (n) => `+${n} por casa`, etapas: [
    ['Camarotes en el cuartel', 'Al de arriba le toca apagar la luz.'], ['Que vengan los primos', 'Llegaron con maleta, gallina y todo.']] },
  luna: { grupo: 'El café', valores: [1, 1.1, 1.2, 1.3], precios: [500, 2000, 6000], ver: mas('El café da'), etapas: [
    ['Sembrar en menguante', 'La abuela siempre lo dijo.'], ['Visita del agrónomo', 'Dijo lo mismo que la abuela, pero con gráficas.'], ['Hablarles a las matas', 'Buenos días, mijas. ¿Cómo amanecieron?']] },
  sombra: { grupo: 'El café', valores: [1, 0.75, 0.5, 0.25], precios: [250, 900, 2500], ver: (n) => `Roya −${Math.round((1 - n) * 100)} %`, etapas: [
    ['Sombrío de guamo', 'Sombra para el café y guamas para el camino.'], ['Sábila en la puerta', 'Para la mala energía y, de paso, la roya.'], ['Promesa a San Isidro', 'Se le prometió un costal. Del bueno.']] },
  mecanico: { grupo: 'El negocio', valores: [1, 1.1, 1.2, 1.3], precios: [200, 700, 2000], ver: mas('Máquinas'), etapas: [
    ['Alambre y cinta', 'Quedó mejor que de fábrica.'], ['Un primo que sabe', 'Le sobraron tres tornillos, pero anda más rápido.'], ['Repuestos originales', 'Llegaron en chiva, entre dos racimos de plátano.']] },
  fama: { grupo: 'El negocio', valores: [1, 1.05, 1.1, 1.15, 1.22, 1.3], precios: [600, 1800, 5000, 12000, 30000], ver: mas('Todos pagan'), etapas: [
    ['Tinto para el que llegue', 'Nadie regatea con un tinto en la mano.'], ['Cancha de tejo', 'Los negocios se cierran entre mechas.'], ['Reinado del café', 'La finca ya sale en la emisora del pueblo.'], ['Concurso de taza', 'Los jueces repitieron. Dizque para estar seguros.'], ['Subasta en el exterior', 'Pujaron desde Tokio. Hubo que buscar traductor.']] },
};
export const NOMBRE_INICIAL = 'La finca del abuelo';
export const LARGO_NOMBRE = 24;
