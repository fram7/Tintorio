import { describe, expect, it } from 'vitest';
import { EDIFICIOS, ETAPAS, type TipoEdificio } from '../src/data/catalogo';
import { DISENOS } from '../src/render/maquinas';
import { NUEVAS } from '../src/render/maquinas/nuevas';
import { cuadroEn, cuadrosDe } from '../src/render/tiras';
import { dibujado } from './moviles';

describe('la animación por tiras', () => {
  it('el final de cada vuelta se va fundiendo con el comienzo, y ningún segundo se sale', () => {
    const c = cuadrosDe(3, 10);
    expect(c).toHaveLength(30); expect(c[0]).toEqual({ t: 3, mezcla: 0 }); expect(c[20]!.mezcla).toBe(0);
    expect(c.at(-1)!.mezcla).toBeGreaterThan(0.6); expect(c.at(-1)!.mezcla).toBeLessThan(1);
    expect(c.every((x, i) => !i || x.mezcla >= c[i - 1]!.mezcla)).toBe(true);
  });
  it('pasa los cuadros en orden y vuelve a empezar', () => {
    expect([0, 0.1, 1.5, 2.999, 3, 6.15, -0.05].map((t) => cuadroEn(t, 3, 30))).toEqual([0, 1, 15, 29, 0, 1, 29]);
  });
  it('las máquinas nuevas ocupan su lugar, dicen cada cuánto repiten y se dibujan bien en cualquier momento', () => {
    for (const [t, d] of Object.entries(NUEVAS) as [TipoEdificio, (typeof NUEVAS)['tanque']][]) {
      expect(DISENOS[t]).toBe(d); expect(d.lado).toBe(EDIFICIOS[t].lado); expect(ETAPAS[t]).toHaveLength(3); expect(d.vuelta).toHaveLength(3);
      for (const n of [0, 1, 2]) for (const s of [-0.7, 0, 1.7, 3.3, 9.2]) expect(dibujado(t, n, s).length).toBeGreaterThan(500);
    }
  });
});
