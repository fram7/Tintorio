import { describe, expect, it } from 'vitest';
import type { TipoEdificio } from '../src/data/catalogo';
import { NIVELES } from '../src/data/niveles';
import type { Dir } from '../src/sim/direcciones';
import { Mapa, Suelo } from '../src/sim/mapa';
import { armarMuestra } from '../src/sim/muestra';
import { Mundo, type Brazo } from '../src/sim/mundo';

const nuevo = () => { const p = new Mapa(48, 48, 1); p.altura.fill(1); p.suelo.fill(Suelo.Pasto); p.arbol.fill(0); p.zona.fill(0); const m = new Mundo(p); m.monedas = 9999; for (const x of ['trilla', 'secado', 'gancho', 'abono', 'bio', 'camas'] as const) m.mejoras.add(x); return m; };
const pon = (m: Mundo, t: TipoEdificio, x: number, y: number, d: Dir = 0) => { const e = m.construir(t, x, y, d)!; expect(e, `${t}: ${m.impedimento(t, x, y)}`).toBeTruthy(); return e as Brazo; };
describe('los brazos se acomodan', () => {
  it('entre dos máquinas va de la que produce a la que recibe, en cualquier sentido', () => {
    for (const [a, b] of [['despulpadora', 'tanque'], ['tanque', 'lavadora'], ['despulpadora', 'compostera']] as const) for (const d of [0, 1, 2, 3] as Dir[]) {
      const m = nuevo(), [dx, dy] = [[3, 0], [0, 3], [-3, 0], [0, -3]][d]!; pon(m, a, 20, 20); pon(m, b, 20 + dx!, 20 + dy!);
      const [x, y] = [[22, 20], [20, 22], [19, 20], [20, 19]][d]!; expect(m.sugerirDir(x!, y!), `${a} → ${b} hacia ${d}`).toBe(d);
    }
  });
  it('el que se puso antes que la máquina se voltea solo, y deshacer lo devuelve', () => {
    const m = nuevo(); pon(m, 'recibo', 20, 20); const b = pon(m, 'brazo', 19, 20, 0); expect(m.malPuesto(b)).toBeNull(); // Todavía no se sabe.
    m.historial.abrir(); pon(m, 'despulpadora', 17, 20); expect(m.malPuesto(b)).toBe(2); expect(m.acomodarBrazos(17, 20, 2)).toEqual([b]); m.historial.cerrar();
    expect([b.dir, m.malPuesto(b)]).toEqual([2, null]); m.historial.deshacer(); expect([b.dir, m.en(17, 20)]).toEqual([0, null]);
  });
  it('el que se giró a mano se respeta, pero se avisa si no sirve', () => {
    const m = nuevo(); pon(m, 'recibo', 20, 20); const b = pon(m, 'brazo', 19, 20, 3); expect(m.giradoAMano(b)).toBe(false); m.rotar(19, 20); expect(b.dir).toBe(0); expect(m.giradoAMano(b)).toBe(true);
    pon(m, 'despulpadora', 17, 20); expect(m.acomodarBrazos(17, 20, 2)).toEqual([]); expect([b.dir, m.malPuesto(b)]).toEqual([0, 2]);
  });
  it('el que se pone con la dirección escogida a mano tampoco se acomoda solo', () => {
    const m = nuevo(); pon(m, 'recibo', 20, 20); const b = pon(m, 'brazo', 19, 20, 3); m.marcarAMano(b);
    pon(m, 'despulpadora', 17, 20); expect(m.acomodarBrazos(17, 20, 2)).toEqual([]); expect(b.dir).toBe(3);
  });
  it('de una bodega a una banda funciona en los dos sentidos y no se marca como torcido', () => {
    for (const dir of [0, 2] as Dir[]) {
      const m = nuevo(); pon(m, 'bodega', 20, 20); const b = pon(m, 'brazo', 22, 20, dir); m.construir('banda', 23, 20, 0);
      expect(m.puntas(b).origen && m.puntas(b).destino, `dir ${dir}`).toBeTruthy(); expect(m.malPuesto(b), `dir ${dir}`).toBeNull();
    }
  });
  it('en las fincas de muestra, que andan bien, no se marca ninguno', () => {
    for (const n of NIVELES) { const m = new Mundo(Mapa.de(n.region), n); m.estrenar(n); armarMuestra(m); expect([...m.brazos].filter((b) => m.malPuesto(b) !== null).map((b) => `${n.id} ${b.tipo} ${b.x},${b.y}`)).toEqual([]); }
  });
});
