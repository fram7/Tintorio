import { describe, expect, it } from 'vitest';
import { BRAZO, COSTO, EDIFICIOS, ETAPAS, type TipoBrazo } from '../src/data/catalogo';
import { cargar, guardar } from '../src/save/partida';
import type { Dir } from '../src/sim/direcciones';
import { Mapa } from '../src/sim/mapa';
import { Mundo, type Bodega, type Brazo, type Giro, type Maquina } from '../src/sim/mundo';

const nuevo = () => { const m = new Mundo(Mapa.de('huila')); m.gratis = true; return m; };
const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], libre = (() => { // Un cuadro despejado de 9 × 9.
  const m = nuevo(); for (let y = 6; y < m.mapa.alto - 6; y++) for (let x = 6; x < m.mapa.ancho - 6; x++) { let si = true; for (let j = -4; j < 5 && si; j++) for (let i = -4; i < 5 && si; i++) si = !m.impedimento('bodega', x + i, y + j); if (si) return [x, y] as const; }
  throw new Error('No hay campo libre');
})(), [X, Y] = libre;
/** Bodega llena detrás y vacía donde debe entregar. */
const armar = (tipo: TipoBrazo, dir: Dir, dobla: Giro) => {
  const m = nuevo(), r = BRAZO[tipo].alcance, s = (dir + dobla) % 4, l = EDIFICIOS.bodega.lado, en = (d: number) => [X + DX[d]! * r - (DX[d]! < 0 ? l - 1 : 0), Y + DY[d]! * r - (DY[d]! < 0 ? l - 1 : 0)] as const;
  const o = (dir + 2) % 4, [x, y] = en(s); // Las bodegas son de 2 × 2: la que recibe se corre para no montarse en la otra.
  const a = m.construir('bodega', ...en(o)) as Bodega, b = m.construir('bodega', x - (s % 2 && o === 0 ? 1 : 0), y - (s % 2 === 0 && o === 1 ? 1 : 0)) as Bodega, e = m.construir(tipo, X, Y, dir) as Brazo;
  expect(a && b && e, `${tipo} ${dir} ${dobla}`).toBeTruthy(); m.doblar(e, dobla); a.contenido.verde = 20; a.total = 20; a.filtro = null;
  return { m, a, b, e };
};
describe('brazos que doblan', () => {
  it('los cuatro toman por detrás y entregan derecho, a la derecha o a la izquierda, en cualquier sentido', () => {
    for (const t of ['brazo', 'largo', 'gancho', 'ganchoLargo'] as const) for (const d of [0, 1, 2, 3] as const) for (const g of [0, 1, 3] as const) {
      const { m, b } = armar(t, d, g); correr(m, 400); expect(b.contenido.verde, `${t} ${d} ${g}`).toBeGreaterThan(5);
    }
  });
  it('doblado va igual de rápido', () => {
    const [r, l] = ([0, 1] as const).map((g) => { const { m, b } = armar('brazo', 0, g); correr(m, 500); return b.contenido.verde; }); expect(l).toBe(r);
  });
  it('se deshace, se guarda y aguanta girar y cambiar de brazo', () => {
    const { m, e } = armar('brazo', 0, 0); m.historial.abrir(); m.doblar(e, 3); m.historial.cerrar(); expect(e.dobla).toBe(3);
    m.historial.deshacer(); expect(e.dobla ?? 0).toBe(0); m.historial.rehacer(); expect(e.dobla).toBe(3);
    m.rotar(X, Y); expect([e.dir, e.dobla]).toEqual([1, 3]); m.rotar(X, Y, 3);
    const g = m.construir('gancho', X, Y, 0) as Brazo; expect([g.tipo, g.dobla]).toEqual(['gancho', 3]);
    const n = nuevo(); expect(cargar(n, guardar(m, Mapa.de('huila')))).toBe(true); expect(n.en(X, Y)).toMatchObject({ tipo: 'gancho', dir: 0, dobla: 3 });
  });
  it('un borrador o una copia conservan el doblez, y uno derecho lo quita', () => {
    const m = nuevo(); m.planos.ponerYa({ tipo: 'largo', x: X, y: Y, dir: 2, dobla: 1 }); expect(m.en(X, Y)).toMatchObject({ dir: 2, dobla: 1 });
    m.planos.ponerYa({ tipo: 'brazo', x: X, y: Y, dir: 2 }); expect((m.en(X, Y) as Brazo).dobla ?? 0).toBe(0);
  });
  it('se dobla solo hacia la máquina que queda al lado, y si derecho hay a dónde ir, sigue derecho', () => {
    const m = nuevo(); m.construir('banda', X, Y - 1, 0); expect(m.sugerir(X, Y)).toBeNull();
    const t = m.construir('trilladora', X + 1, Y) as Maquina; expect(t).toBeTruthy(); expect(m.sugerir(X, Y)).toEqual({ dir: 1, dobla: 3 }); // Toma de arriba y entrega a la derecha: como en la foto.
    const b = m.construir('brazo', X, Y, 1) as Brazo; m.doblar(b, 3); expect(m.puntas(b).destino).toBe(t);
    m.retirar(b); m.construir('ensacadora', X - 1, Y + 1); expect(m.sugerir(X, Y)).toEqual({ dir: 1, dobla: 0 });
  });
});
describe('gancho filtro largo', () => {
  it('se aprende con el gancho, tiene tres versiones y lleva solo lo escogido pasando sobre una banda', () => {
    const m = nuevo(); m.gratis = false; m.monedas = 9999; expect(m.disponible('ganchoLargo')).toBe(false); m.comprar('reparto'); m.comprar('gancho'); expect(m.disponible('ganchoLargo')).toBe(true);
    expect(ETAPAS.ganchoLargo).toHaveLength(3); expect(COSTO.ganchoLargo).toBeGreaterThan(COSTO.gancho);
    const { m: n, a, b, e } = armar('ganchoLargo', 0, 0); a.contenido = { verde: 10, seco: 10 }; a.total = 20; n.construir('banda', X + 1, Y, 1); n.filtrar(e, 'seco'); correr(n, 600);
    expect([b.contenido.seco, b.contenido.verde ?? 0, a.contenido.verde]).toEqual([10, 0, 10]);
  });
});
