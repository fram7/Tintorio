import { describe, expect, it } from 'vitest';
import { DERECHO, LECCIONES, RECIBO } from '../src/data/escuela';
import { NIVELES } from '../src/data/niveles';
import { cargar, guardar } from '../src/save/partida';
import { sinTocar } from '../src/save/fincas';
import { loQueSigue } from '../src/sim/linea';
import { Mapa } from '../src/sim/mapa';
import { Mundo, type Brazo } from '../src/sim/mundo';

const valle = NIVELES[0]!, nueva = () => { const m = new Mundo(Mapa.de('vallecito'), valle); m.estrenar(valle); return m; };
describe('la escuelita y la primera línea', () => {
  it('siguiendo cada lección al pie de la letra queda una finca que lava y vende, sin gastar', () => {
    let m = nueva();
    for (const { id, pieza, modo, sitio: s, dir } of LECCIONES) {
      if (id === 'siembra') { expect(m.sembrar(m.campos[0]!, 'castillo')).toBe(true); m.campos[0]!.edad = 1200; m.campos[0]!.matas.fill(1); }
      else if (id in DERECHO) { const b = m.en(s!.x, s!.y) as Brazo; expect(m.malPuesto(b), `${id}: el juego también lo ve al revés`).toBe(DERECHO[id]); m.orientar(b, DERECHO[id]!); expect(m.malPuesto(b)).toBeNull(); }
      else if (modo === 'pon') expect(m.construir(pieza as 'recibo', s!.x, s!.y, dir), `${id}: ${m.impedimento(pieza as 'recibo', s!.x, s!.y)}`).toBeTruthy();
      else if (modo === 'traza') for (let i = 0; i < s!.w; i++) expect(m.construir('banda', s!.x + i, s!.y, 0)).toBeTruthy();
      else if (id === 'recogen') { let t = 0; while (!(m.en(RECIBO.x, RECIBO.y) as { salida: { cereza?: number } }).salida.cereza && t++ < 3000) m.paso(); expect(t).toBeLessThan(3000); }
      else if (id === 'vende') { expect(m.monedas, 'todo va por cuenta del abuelo').toBe(85); let t = 0; while (!m.vendido.costalHumedo && t++ < 12_000) m.paso(); expect(m.vendido.costalHumedo).toBeGreaterThan(0); }
      else if (modo === 'quita') { expect(m.construir('banda', s!.x, s!.y, 0)).toBeTruthy(); expect(m.demoler(s!.x, s!.y)).toBe(true); }
      // En cualquier lección se puede cerrar y seguir después.
      const o = nueva(); expect(cargar(o, guardar(m, Mapa.de('vallecito'))), id).toBe(true); expect(o.entidades.size).toBe(m.entidades.size); m = o;
    }
    expect(loQueSigue(m, 'muelle'), 'la línea queda completa').toBeNull();
    for (let t = 0; valle.metas.slice(0, 4).some((x) => x.lleva(m) < x.total); m.paso()) expect(t++, 'sigue vendiendo sola').toBeLessThan(20 * 60 * 12);
  });
  it('una finca apenas abierta se puede estrenar con lo del tutorial; una empezada, nunca', () => {
    const m = nueva(), g = () => guardar(m, Mapa.de('vallecito')); m.paso(); m.paso(); expect([sinTocar(null), sinTocar(g()), sinTocar('{dañada')]).toEqual([true, true, false]);
    m.sembrar(m.campos[0]!, 'castillo'); expect(sinTocar(g())).toBe(false);
    const n = nueva(); n.construir('recibo', 30, 45); expect(sinTocar(guardar(n, Mapa.de('vallecito')))).toBe(false);
  });
  it('la marquesina cabe justo donde iba la banda, sin tocar lo demás', () => {
    const m = nueva(); m.gratis = true; m.mejoras.add('secado'); m.sembrar(m.campos[0]!, 'castillo');
    for (const { pieza, modo, sitio: s, dir, id } of LECCIONES) if (modo === 'pon') m.construir(pieza as 'recibo', s!.x, s!.y, id === 'otro-brazo' ? 1 : id === 'ultimo-brazo' ? 2 : dir);
    expect(m.construir('marquesina', 42, 44), m.impedimento('marquesina', 42, 44) ?? '').toBeTruthy();
    let t = 0; while (!m.vendido.costalSeco && t++ < 40_000) { m.paso(); for (const e of m.maquinas) e.salida.pulpa = 0; } expect(m.vendido.costalSeco).toBeGreaterThan(0);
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
