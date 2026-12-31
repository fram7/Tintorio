import { describe, expect, it } from 'vitest';
import type { Vista } from '../src/render/vista';
import type { Mundo } from '../src/sim/mundo';
import { Domicilio } from '../src/ui/visitas';

function armar() {
  let motos = 0;
  const mundo = {
    tick: 999_999,
    mapa: { adornos: [{ tipo: 'casa', x: 10, y: 10, w: 4, h: 3 }] },
    gana: () => 100,
    cobrarDomicilio: () => 5,
  } as unknown as Mundo;
  const vista = { ponerMoto: (p: unknown) => { if (p) motos++; } } as unknown as Vista;
  const d = new Domicilio(mundo, vista, () => {}, () => false);
  return { d, motos: () => motos };
}

describe('la moto de Rappi', () => {
  it('llega cada seis minutos de reloj, no de juego', () => {
    const { d, motos } = armar();
    d.avanzar(359); expect(motos()).toBe(0);
    d.avanzar(1); expect(motos()).toBe(1);
  });

  it('a 3× no se adelanta: el reloj no usa mundo.tick', () => {
    const { d, motos } = armar();
    d.avanzar(120); expect(motos()).toBe(0); // 2 min de reloj, aunque a 3× ya sean 6 min de juego.
    d.avanzar(240); expect(motos()).toBe(1);
  });
});
