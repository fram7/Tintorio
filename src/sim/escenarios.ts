import type { TipoEdificio } from '../data/catalogo';
import type { Dir } from './direcciones';
import { MEJORAS } from '../data/mejoras';
import { Mapa, Suelo } from './mapa';
import { esBrazo, Mundo, esBanda, type Brazo } from './mundo';

/** Circuitos llenos de café para medir rendimiento: más de 5.000 objetos en movimiento. */
export function escenarioCarga(m: Mundo) {
  m.gratis = true;
  for (let k = 0; k < 40; k++) {
    const x0 = k % 2 ? 77 : 28, y0 = 2 + Math.floor(k / 2) * 6, x1 = x0 + 43;
    const ruta: [number, number, Dir][] = [];
    for (let x = x0; x < x1; x++) ruta.push([x, y0, 0]);
    ruta.push([x1, y0, 1]);
    for (let x = x1; x > x0; x--) ruta.push([x, y0 + 1, 2]);
    ruta.push([x0, y0 + 1, 3]);
    ruta.forEach(([x, y, d], i) => {
      const b = m.construir('banda', x, y, d);
      if (!esBanda(b)) throw new Error(`No se pudo trazar en ${x},${y}`);
      for (const pos of i % 2 ? [5] : [15, 5]) b.objetos.push({ tipo: 'cereza', pos, desde: d, tick: 0, avance: 0 });
    });
  }
  m.gratis = false;
}

/** Línea base del diseño: de 6 lotes a 15 kg de pergamino seco por minuto, y de ahí al costal de café verde. */
export function escenarioLinea(): Mundo {
  const mapa = new Mapa(128, 128, 7);
  mapa.altura.fill(0); mapa.arbol.fill(0);
  for (let i = 0; i < mapa.suelo.length; i++) if (mapa.suelo[i] !== Suelo.Agua) mapa.suelo[i] = Suelo.Pasto;
  const m = new Mundo(mapa);
  m.gratis = true;
  for (const x of MEJORAS) m.mejoras.add(x.id);
  const ox = 26, oy = 50;
  const poner = (t: TipoEdificio, x: number, y: number, d: Dir = 0) => {
    const e = m.construir(t, x, y, d);
    if (!e) throw new Error(`${t} en ${x},${y}: ${m.impedimento(t, x, y)}`);
    return e;
  };
  const p = (t: TipoEdificio, x: number, y: number, d: Dir = 0) => poner(t, ox + x, oy + y, d);
  const banda = (x0: number, x1: number, y: number) => { for (let x = x0; x <= x1; x++) p('banda', x, y, 0); };
  for (const x of [5, 14]) {
    for (const [lx, ly] of [[x, 7], [x + 5, 7], [x + 2, 4]] as const) {
      const l = p('lote', lx, ly);
      if (l.tipo === 'lote') l.abono = 1000; // La prueba mide el beneficio, no el reparto de abono.
    }
    p('recibo', x + 3, 8); const c = p('casa', x, 4); m.mejorar(c, 'gente'); m.mejorar(c, 'gente'); p('brazo', x + 3, 10, 1);
  }
  banda(8, 25, 11);
  p('despulpadora', 24, 8);
  for (const x of [24, 25]) { p('brazo', x, 10, 3); p('brazo', x, 7, 3); }
  banda(24, 42, 6);
  for (const x of [27, 30]) { p('compostera', x, 3); p('brazo', x, 5, 3); p('brazo', x, 2, 3); }
  banda(27, 33, 1); p('brazo', 34, 1, 0); p('bodega', 35, 1);
  for (const x of [33, 36, 39]) { p('tanque', x, 8); p('brazo', x, 7, 1); p('brazo', x, 10, 1); }
  banda(33, 47, 11);
  p('lavadora', 46, 8); p('brazo', 46, 10, 3); p('brazo', 46, 7, 3);
  banda(46, 60, 6);
  for (const x of [49, 53, 57]) { p('marquesina', x, 8); p('brazo', x + 1, 7, 1); p('brazo', x + 1, 11, 1); }
  banda(50, 62, 12); p('brazo', 63, 12, 0); p('bodega', 64, 12);
  // Exportación: el cisco sale aparte, para que no tranque la trilladora.
  p('brazo', 66, 12, 0); p('trilladora', 67, 12); p('brazo', 69, 12, 0); p('bodega', 70, 12);
  m.filtrar(p('gancho', 67, 14, 1) as Brazo, 'cisco'); p('bodega', 67, 15);
  p('brazo', 72, 12, 0); p('ensacadora', 73, 12); p('brazo', 75, 12, 0); p('muelle', 76, 12);
  m.gratis = false;
  for (const e of [...m.bandas, ...m.brazos]) if (e.tipo === 'banda' || esBrazo(e)) e.nivel.paso = 1;
  return m;
}
