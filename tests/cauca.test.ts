import { expect, it } from 'vitest';
import { NIVELES } from '../src/data/niveles';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

it('el puente y la garrucha no se cumplen con solo instalarlos: tiene que llegar algo', () => {
  const v = new Mundo(Mapa.de('vallecito'), NIVELES[0]!); v.gratis = true; const p = NIVELES[0]!.metas.find((q) => q.pide === 'puente')!;
  v.construir('banda', 37, 49, 1); v.construir('puente', 37, 50, 1); v.construir('puente', 37, 51, 1); v.construir('banda', 37, 52, 1); expect(p.lleva(v)).toBe(0);
  [...v.bandas].find((b) => b.y === 49)!.objetos.push({ tipo: 'cereza', pos: 0 } as never); let t = 0; while (!p.lleva(v) && t++ < 600) v.paso(); expect(p.lleva(v)).toBe(1);
  const m = new Mundo(Mapa.de('cauca'), NIVELES[1]!); m.gratis = true; const g = NIVELES[1]!.metas.find((q) => q.pide === 'garrucha')!;
  m.sembrar(m.campos.find((c) => c.x > 66)!, 'castillo'); m.construir('garrucha', 70, 64, 2); m.construir('garrucha', 57, 64, 2);
  const [a, b] = [...m.bandas]; expect(a!.par).toBe(b); expect(g.lleva(m)).toBe(0);
  a!.objetos.push({ tipo: 'cereza', pos: 0 } as never); t = 0; while (!g.lleva(m) && t++ < 2400) m.paso(); expect(g.lleva(m)).toBe(1);
});
