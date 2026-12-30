import { expect, it } from 'vitest';
import { version } from '../package.json';
import { NOVEDADES } from '../src/data/novedades';
it('la guía cuenta lo nuevo de la versión actual, y las demás van en orden y sin repetir', () => {
  expect(NOVEDADES[0]!.version).toBe(version);
  const n = NOVEDADES.map((v) => v.version.split('.').reduce((s, x) => s * 100 + +x, 0));
  expect([...new Set(n)].sort((a, b) => b - a)).toEqual(n);
  for (const v of NOVEDADES) expect(v.cambios.length, v.version).toBeGreaterThan(0);
});
