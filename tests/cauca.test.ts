import { expect, it } from 'vitest';
import { NIVELES } from '../src/data/niveles';
import { loDelCauca } from '../src/sim/linea';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

it('siguiendo lo que brilla en el Cauca se llega a la primera venta con la plata de llegada', () => {
  const n = NIVELES[1]!, m = new Mundo(Mapa.de('cauca'), n); m.estrenar(n);
  const metas = n.metas.slice(0, 4), puestas: string[] = [];
  expect(metas.map((q) => q.clave)).toEqual(['siembra', 'gente', 'lavado', 'seco']);
  expect(m.sembrar(m.campos[0]!, 'castillo')).toBe(true);
  let t = 0;
  while (t++ < 40_000) {
    const q = metas.find((x) => x.lleva(m) < x.total); if (!q) break;
    const s = loDelCauca(m, q.clave);
    if (s) {
      expect(s.sitio, `${s.tipo} tras ${puestas.join()}`).toBeTruthy();
      const { x, y } = s.sitio!;
      expect(m.construir(s.tipo, x, y, s.tipo === 'brazo' ? m.sugerirDir(x, y)! : undefined), `${s.tipo}: ${m.impedimento(s.tipo, x, y)}`).toBeTruthy(); puestas.push(s.tipo);
      expect(puestas.length).toBeLessThan(25);
    }
    m.paso();
  }
  expect(t / 1200, 'minutos').toBeLessThan(25); expect(m.monedas).toBeGreaterThan(0);
  expect(metas.every((q) => q.lleva(m) >= q.total)).toBe(true);
  expect(puestas).toEqual(expect.arrayContaining(['compostera', 'bodega']));
});
