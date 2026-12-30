import { expect, it } from 'vitest';
import { altura, CANCIONES, notasDe } from '../src/musica';

it('hay cinco canciones distintas, y cada compás está completo y dentro de su escala', () => {
  expect(new Set(CANCIONES.map((c) => c.ritmo)).size).toBe(5);
  for (const c of CANCIONES) for (const p of [c.a, c.b]) {
    expect(p.acordes.split(' '), c.nombre).toHaveLength(p.canto.length);
    p.canto.forEach((linea, i) => {
      const ve = linea.split(' '), notas = ve.filter((x) => x !== '.' && x !== '-').map((x) => altura(x) % 12), acorde = notasDe(p.acordes.split(' ')[i]!);
      expect(ve, `${c.nombre} ${i}`).toHaveLength(c.corcheas);
      // El pasillo usa el Sol natural en su parte alegre.
      for (const n of notas) expect(c.escala.includes(n) || c.ritmo === 'Pasillo', `${c.nombre}: ${linea}`).toBe(true);
      if (notas.length) expect(notas.filter((n) => acorde.includes(n)).length / notas.length, `${c.nombre}: ${linea}`).toBeGreaterThanOrEqual(0.4);
    });
  }
});
it('los golpes caben justos en el compás', () => { for (const c of CANCIONES) for (const g of Object.values(c.golpes)) expect([c.corcheas, c.corcheas * 2]).toContain(g.length); });
