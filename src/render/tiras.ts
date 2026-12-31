import { CanvasSource, Rectangle, Texture } from 'pixi.js';
import type { TipoEdificio } from '../data/catalogo';
import { DISENOS } from './maquinas';

/** Lado de una casilla en el lienzo y aire entre cuadros, para que uno no manche al vecino. */
const RES = 64, AIRE = 4, COLUMNAS = 8;
/** En el celular, menos cuadros: gasta menos memoria y no se nota. */
const POR_SEGUNDO = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 10 : 15;
/** Parte de la vuelta en que el final se funde con el comienzo, para que no brinque. */
const EMPALME = 0.12;
/** Milisegundos por cuadro del juego que se gastan preparando tiras. */
const PRESUPUESTO = 3;

/** Los momentos de una vuelta: qué segundo se dibuja y cuánto se mezcla ya del comienzo. */
export function cuadrosDe(vuelta: number, porSegundo = POR_SEGUNDO): { t: number; mezcla: number }[] {
  const n = Math.round(vuelta * porSegundo), desde = 1 - EMPALME;
  return Array.from({ length: n }, (_, i) => ({ t: vuelta * (1 + i / n), mezcla: Math.max(0, (i / n - desde) / EMPALME) }));
}
/** Cuál cuadro toca a esos segundos de trabajo. */
export const cuadroEn = (t: number, vuelta: number, n: number) => Math.floor((((t / vuelta) % 1) + 1) % 1 * n) % n;

interface Tira { tipo: TipoEdificio; nivel: number; vuelta: number; lado: number; momentos: { t: number; mezcla: number }[]; hechos: number; lienzo: HTMLCanvasElement; g: CanvasRenderingContext2D; cuadros: Texture[] | null }

/** La animación de las máquinas nuevas: se dibuja una sola vez por tipo y nivel, poco a poco, y todas las iguales la comparten. */
export class Tiras {
  private readonly tiras = new Map<string, Tira>();
  private readonly cola: Tira[] = [];

  /** El cuadro de esa máquina, o null mientras se prepara. */
  cuadro(tipo: TipoEdificio, nivel: number, t: number): Texture | null {
    const d = DISENOS[tipo];
    if (!d?.vivo) return null;
    const clave = `${tipo}-${nivel}`; let tira = this.tiras.get(clave);
    if (!tira) {
      const vuelta = d.vuelta![nivel]!, momentos = cuadrosDe(vuelta), lado = d.lado * RES, paso = lado + AIRE, lienzo = document.createElement('canvas');
      lienzo.width = paso * COLUMNAS; lienzo.height = paso * Math.ceil(momentos.length / COLUMNAS);
      tira = { tipo, nivel, vuelta, lado, momentos, hechos: 0, lienzo, g: lienzo.getContext('2d')!, cuadros: null };
      this.tiras.set(clave, tira); this.cola.push(tira);
    }
    return tira.cuadros && tira.cuadros[cuadroEn(t, tira.vuelta, tira.cuadros.length)]!;
  }

  /** Adelanta la tira que sigue sin frenar el juego: unos pocos dibujos cada vez. */
  preparar() {
    const fin = performance.now() + PRESUPUESTO;
    do {
      const tira = this.cola[0];
      if (!tira) return;
      if (tira.hechos < tira.momentos.length) this.pintar(tira, tira.hechos++);
      else { this.cola.shift(); this.terminar(tira); return; }
    } while (performance.now() < fin);
  }

  private pintar({ tipo, nivel, vuelta, lado, momentos, g }: Tira, i: number) {
    const { t, mezcla } = momentos[i]!, paso = lado + AIRE, x = (i % COLUMNAS) * paso, y = Math.floor(i / COLUMNAS) * paso;
    if (!mezcla) { this.suelta(g, x, y, lado, () => DISENOS[tipo]!.vivo!(g, nivel, t)); return; }
    // Una parte de cada imagen: sumadas dan la mezcla justa, también en las sombras.
    for (const [momento, alfa] of [[t, 1 - mezcla], [t - vuelta, mezcla]] as const) {
      const c = document.createElement('canvas'), h = c.getContext('2d')!; c.width = c.height = lado; DISENOS[tipo]!.vivo!(h, nivel, momento);
      g.save(); g.globalAlpha = alfa; g.globalCompositeOperation = 'lighter'; g.drawImage(c, x, y); g.restore();
    }
  }
  private suelta(g: CanvasRenderingContext2D, x: number, y: number, lado: number, dibuja: () => void) {
    g.save(); g.beginPath(); g.rect(x, y, lado, lado); g.clip(); g.translate(x, y); dibuja(); g.restore();
  }

  private terminar(tira: Tira) {
    const paso = tira.lado + AIRE, source = new CanvasSource({ resource: tira.lienzo, autoGenerateMipmaps: true, scaleMode: 'linear' });
    tira.cuadros = tira.momentos.map((_, i) => new Texture({ source, frame: new Rectangle((i % COLUMNAS) * paso, Math.floor(i / COLUMNAS) * paso, tira.lado, tira.lado) }));
  }
}
