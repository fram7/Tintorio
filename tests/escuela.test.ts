import { describe, expect, it } from 'vitest';
import { LECCIONES } from '../src/data/escuela';
import { NIVELES } from '../src/data/niveles';
import { cargar, guardar } from '../src/save/partida';
import { loQueSigue } from '../src/sim/linea';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

const valle = NIVELES[0]!, nueva = () => { const m = new Mundo(Mapa.de('vallecito'), valle); m.estrenar(valle); return m; };
describe('la escuelita y la primera línea', () => {
  it('siguiendo cada lección al pie de la letra se vende un costal', () => {
    const m = new Mundo(Mapa.de('escuela')); m.gratis = true;
    for (const { id, pieza, modo, sitio: s, dir } of LECCIONES) {
      if (id === 'siembra') { expect(m.sembrar(m.campos[0]!, 'castillo')).toBe(true); m.campos[0]!.edad = 1200; m.campos[0]!.matas.fill(1); }
      else if (id === 'gira') { m.rotar(s!.x, s!.y); m.rotar(s!.x, s!.y); expect((m.en(s!.x, s!.y) as { dir: number }).dir).toBe(0); }
      else if (modo === 'pon') expect(m.construir(pieza as 'recibo', s!.x, s!.y, dir), `${id}: ${m.impedimento(pieza as 'recibo', s!.x, s!.y)}`).toBeTruthy();
      else if (modo === 'traza') for (let i = 0; i < s!.w; i++) expect(m.construir('banda', s!.x + i, s!.y, 0)).toBeTruthy();
      else if (id === 'vende') { let t = 0; while (!m.vendido.costalCereza && t++ < 12_000) m.paso(); expect(m.vendido.costalCereza).toBeGreaterThan(0); }
      else if (modo === 'quita') { expect(m.construir('banda', s!.x, s!.y, 0)).toBeTruthy(); expect(m.demoler(s!.x, s!.y)).toBe(true); }
    }
  });
  it('en el Valle, poner cada pieza donde brilla arma una línea que vende café lavado', () => {
    const m = nueva(); m.sembrar(m.campos[0]!, 'castillo'); let t = 0, puestas = 0;
    for (const meta of ['recibo', 'casa', 'despulpadora', 'tanque', 'lavadora', 'muelle'] as const) for (let s = loQueSigue(m, meta); s; s = loQueSigue(m, meta)) {
      expect(s.sitio, `${meta}: ${s.tipo}`).toBeTruthy();
      expect(m.construir(s.tipo, s.sitio!.x, s.sitio!.y, s.tipo === 'brazo' ? m.sugerirDir(s.sitio!.x, s.sitio!.y)! : undefined), `${s.tipo}`).toBeTruthy(); expect(++puestas).toBeLessThan(20);
    }
    expect(m.monedas, 'la primera línea es regalada').toBe(85);
    while (!m.vendido.costalHumedo && t++ < 20_000) m.paso();
    console.log('primera venta, min', t / 1200); expect(t / 1200).toBeLessThan(6);
  });
  it('a quien ya había comprado el Beneficio se le devuelve, y conserva su orgullo', () => {
    const m = nueva(); m.casa.hitos = ['meta-0', 'aprende-beneficio', 'meta-despulpa']; m.tick = 500;
    const d = JSON.parse(guardar(m, Mapa.de('vallecito'))); d.mejoras.push('beneficio');
    const n = new Mundo(Mapa.de('vallecito'), valle); expect(cargar(n, JSON.stringify(d))).toBe(true);
    expect([n.monedas, n.orgullo, n.casa.hitos]).toEqual([175, 19, ['meta-despulpa']]);
    const o = new Mundo(Mapa.de('vallecito'), valle); cargar(o, guardar(n, Mapa.de('vallecito'))); expect([o.monedas, o.orgullo]).toEqual([175, 19]);
  });
});
