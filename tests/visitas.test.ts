import { describe, expect, it, vi } from 'vitest';
import type { Vista } from '../src/render/vista';
import type { Mundo } from '../src/sim/mundo';
import { AvisoPlata, Domicilio } from '../src/ui/visitas';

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

describe('el aviso de Nequi', () => {
  it('espera un minuto de reloj entre avisos, no de juego, y muestra el último récord', () => {
    vi.useFakeTimers();
    const textos: Record<string, string> = {}, clases = new Set<string>();
    const marco = {
      className: '', hidden: true, innerHTML: '',
      classList: { add: (c: string) => clases.add(c), remove: (c: string) => clases.delete(c) },
      setAttribute() {},
      querySelector: (q: string) => ({ set textContent(v: string) { textos[q] = v; }, get textContent() { return textos[q] ?? ''; } }),
      get offsetWidth() { return 0; },
    };
    vi.stubGlobal('document', { createElement: () => marco });
    try {
      const a = new AvisoPlata(() => false);
      a.mostrar(100, 'federacion'); expect(a.marco.hidden).toBe(false); expect(textos['.monto']).toBe('$ 100');
      vi.advanceTimersByTime(3900); expect(a.marco.hidden).toBe(true);
      a.mostrar(200, 'federacion'); expect(a.marco.hidden).toBe(true);
      vi.advanceTimersByTime(10000); a.mostrar(300, 'exportador'); expect(a.marco.hidden).toBe(true);
      vi.advanceTimersByTime(46000); expect(a.marco.hidden).toBe(true); // 59,9 s desde el primero: todavía no.
      vi.advanceTimersByTime(100); expect(a.marco.hidden).toBe(false); expect(textos['.monto']).toBe('$ 300'); expect(textos['.de']).toBe('De un exportador');
      vi.advanceTimersByTime(3900); expect(a.marco.hidden).toBe(true);
    } finally { vi.useRealTimers(); vi.unstubAllGlobals(); }
  });
});
