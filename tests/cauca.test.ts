import { expect, it } from 'vitest';
import { NIVELES } from '../src/data/niveles';
import { deLaMano } from '../src/sim/linea';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

for (const [i, claves] of [[1, ['siembra', 'gente', 'lavado', 'seco']], [2, ['siembra', 'cuadrilla', 'linea', 'verde']]] as const) it(`siguiendo lo que brilla en ${NIVELES[i]!.nombre} se llega a la primera venta con la plata de llegada`, () => {
  const n = NIVELES[i]!, m = new Mundo(Mapa.de(n.region), n); m.estrenar(n);
  const metas = n.metas.slice(0, 4), puestas: string[] = [];
  expect(metas.map((q) => q.clave)).toEqual(claves);
  expect(m.sembrar(m.campos[0]!, 'castillo')).toBe(true);
  let t = 0, armada = 0;
  while (t++ < 40_000) {
    const q = metas.find((x) => x.lleva(m) < x.total); if (!q) break;
    const s = deLaMano(m, q.clave);
    if (s) {
      expect(s.sitio, `${s.tipo} tras ${puestas.join()}`).toBeTruthy();
      const { x, y } = s.sitio!;
      expect(m.construir(s.tipo, x, y, s.tipo === 'brazo' ? m.sugerirDir(x, y)! : undefined), `${s.tipo}: ${m.impedimento(s.tipo, x, y)}`).toBeTruthy(); puestas.push(s.tipo); armada = t;
      expect(puestas.length).toBeLessThan(25);
    }
    m.paso();
  }
  console.log(n.id, puestas.join(' '), 'armada', armada / 1200, 'fin', t / 1200, m.monedas);
  expect(t / 1200, 'minutos').toBeLessThan(25); expect(m.monedas).toBeGreaterThan(0);
  expect(metas.every((q) => q.lleva(m) >= q.total)).toBe(true);
  expect(puestas).toEqual(expect.arrayContaining(['compostera', 'bodega']));
});

it('el puente y la garrucha no se cumplen con solo instalarlos: tiene que llegar algo', () => {
  const v = new Mundo(Mapa.de('vallecito'), NIVELES[0]!); v.gratis = true; const p = NIVELES[0]!.metas.find((q) => q.pide === 'puente')!;
  v.construir('banda', 37, 49, 1); v.construir('puente', 37, 50, 1); v.construir('puente', 37, 51, 1); v.construir('banda', 37, 52, 1); expect(p.lleva(v)).toBe(0);
  [...v.bandas].find((b) => b.y === 49)!.objetos.push({ tipo: 'cereza', pos: 0 } as never); let t = 0; while (!p.lleva(v) && t++ < 600) v.paso(); expect(p.lleva(v)).toBe(1);
  const m = new Mundo(Mapa.de('cauca'), NIVELES[1]!); m.gratis = true; const g = NIVELES[1]!.metas.find((q) => q.pide === 'garrucha')!;
  m.sembrar(m.campos.find((c) => c.x > 66)!, 'castillo'); m.construir('garrucha', 70, 64, 2); m.construir('garrucha', 57, 64, 2);
  const [a, b] = [...m.bandas]; expect(a!.par).toBe(b); expect(g.lleva(m)).toBe(0);
  a!.objetos.push({ tipo: 'cereza', pos: 0 } as never); t = 0; while (!g.lleva(m) && t++ < 2400) m.paso(); expect(g.lleva(m)).toBe(1);
});
