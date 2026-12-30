import { expect, it } from 'vitest';
import { cargar, guardar } from '../src/save/partida';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

it('los productos fijados y vistos viajan con la partida, y en las viejas nada sale como nuevo', () => {
  const m = new Mundo(Mapa.de('huila')); m.producido.seco = 5; m.producido.verde_caturra = 3; m.fijados = ['verde', 'cereza']; m.vistos.add('seco');
  const d = JSON.parse(guardar(m, Mapa.de('huila'))) as Record<string, unknown>, abre = () => { const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true); return n; };
  expect(abre().fijados).toEqual(['verde', 'cereza']); expect([...abre().vistos]).toEqual(['cereza', 'seco']);
  delete d.fijados; delete d.vistos; expect(abre().fijados).toBeNull(); expect([...abre().vistos].sort()).toEqual(['cereza', 'seco', 'verde']);
  d.fijados = ['algo-raro', 'seco']; expect(abre().fijados).toEqual(['seco']);
});
