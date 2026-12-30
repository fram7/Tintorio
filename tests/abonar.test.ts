import { describe, expect, it } from 'vitest';
import { LECCIONES } from '../src/data/escuela';
import { NIVELES } from '../src/data/niveles';
import { loDelAbono } from '../src/sim/linea';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

const valle = NIVELES[0]!, meta = valle.metas.find((x) => x.clave === 'abona')!;
describe('el abono llega a las matas', () => {
  it('después del tutorial brilla dónde va la compostera y su brazo, y con eso sale abono', () => {
    const m = new Mundo(Mapa.de('vallecito'), valle); m.estrenar(valle); m.monedas = 999; m.sembrar(m.campos[0]!, 'castillo');
    for (const { pieza, modo, sitio: s, dir, id } of LECCIONES) if (modo === 'pon') m.construir(pieza as 'recibo', s!.x, s!.y, id === 'otro-brazo' ? 1 : id === 'ultimo-brazo' ? 2 : dir); else if (modo === 'traza') for (let i = 0; i < s!.w; i++) m.construir('banda', s!.x + i, s!.y, 0);
    m.comprar('abono');
    for (const tipo of ['compostera', 'brazo'] as const) { const s = loDelAbono(m, false)!; expect(s.tipo).toBe(tipo); expect(s.sitio, tipo).toBeTruthy(); expect(m.construir(tipo, s.sitio!.x, s.sitio!.y, tipo === 'brazo' ? m.sugerirDir(s.sitio!.x, s.sitio!.y)! : undefined)).toBeTruthy(); }
    expect(loDelAbono(m, false)).toBeNull(); expect(loDelAbono(m, true)?.tipo).toBe('brazo');
    let t = 0; while (m.totalDe(m.producido, 'abono') < 8 && t++ < 20_000) m.paso(); expect(t).toBeLessThan(20_000); expect(meta.lleva(m)).toBe(0);
  });
  it('con la compostera al lado del cafetal señala el brazo, y al regar se cumple la meta', () => {
    const m = new Mundo(Mapa.de('vallecito'), valle); m.estrenar(valle); m.gratis = true; m.sembrar(m.campos[0]!, 'castillo'); m.mejoras.add('abono');
    const c = m.construir('compostera', 27, 42)!; expect(c).toBeTruthy(); m.construir('despulpadora', 24, 42); m.construir('brazo', 26, 42, 0);
    const s = loDelAbono(m, true)!; expect(s.sitio).toMatchObject({ x: 29 }); m.construir('brazo', s.sitio!.x, s.sitio!.y, m.sugerirDir(s.sitio!.x, s.sitio!.y)!);
    expect(loDelAbono(m, true)).toBeNull(); (c as unknown as { salida: object }).salida = { abono: 5 }; for (let t = 0; t < 4000; t++) m.paso(); expect(meta.lleva(m)).toBe(1);
  });
});
