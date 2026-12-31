import { describe, expect, it } from 'vitest';
import type { TipoEdificio } from '../src/data/catalogo';
import { cargar, guardar } from '../src/save/partida';
import { Mapa } from '../src/sim/mapa';
import { LARGO, Mundo, SEPARACION, type Banda, type Bodega, type Boca } from '../src/sim/mundo';

const plano = () => { const p = new Mapa(48, 48, 1); p.altura.fill(1); p.suelo.fill(0); p.arbol.fill(0); p.zona.fill(0); const m = new Mundo(p); m.gratis = true; return m; };
/** Bodega, brazo hacia abajo y la pieza en (10, 10), que mira a la derecha. */
const arma = (tipo: TipoEdificio, boca?: Boca) => {
  const m = plano(), b = m.construir('bodega', 10, 7) as Bodega; b.contenido = { seco: 60 }; b.total = 600;
  const z = m.construir(tipo, 10, 10, 0, boca) as Banda, a = m.construir('brazo', 10, 9, 1)!; for (let i = 0; i < 2; i++) m.mejorar(a, 'paso');
  return { m, b, z };
};
const llegan = (m: Mundo, fines: Banda[], pasos = 2400) => { const n = fines.map(() => 0); for (let t = 0; t < pasos; t++) { m.paso(); fines.forEach((f, i) => { if (f.objetos[0] && f.objetos[0].pos >= LARGO / 2) { f.objetos.shift(); n[i]!++; } }); } return n; };
const enOrden = (b: Banda) => b.objetos.every((o, i) => !i || b.objetos[i - 1]!.pos - o.pos >= SEPARACION - 1e-6);

describe('un brazo suelta en cualquier pieza que mueva café', () => {
  for (const tipo of ['subterraneo', 'garrucha'] as const) {
    it(`${tipo}: en la entrada y en la salida, sin saltarse lo que ya va adelante`, () => {
      const { m, z } = arma(tipo, 'entra'), s = m.construir(tipo, 16, 10, 0, 'sale') as Banda, fin = m.construir('banda', 17, 10, 0) as Banda; expect(z.par).toBe(s);
      let bien = true, n = 0; for (let t = 0; t < 2400; t++) { m.paso(); bien &&= enOrden(z); if (fin.objetos[0] && fin.objetos[0].pos >= LARGO / 2) { fin.objetos.shift(); n++; } }
      expect(bien).toBe(true); expect(n).toBeGreaterThan(40);
      const q = plano(), b = q.construir('bodega', 16, 7) as Bodega; b.contenido = { seco: 20 }; b.total = 200; q.construir(tipo, 10, 10, 0, 'entra'); q.construir(tipo, 16, 10, 0, 'sale'); q.construir('brazo', 16, 9, 1); expect(llegan(q, [q.construir('banda', 17, 10, 0) as Banda])[0]).toBeGreaterThan(15);
    });
  }
  it('divisor: reparte lo que le suelta el brazo', () => { const { m } = arma('divisor'), n = llegan(m, [m.construir('banda', 11, 10, 0) as Banda, m.construir('banda', 10, 11, 1) as Banda]); expect(n[0]! + n[1]!).toBeGreaterThan(50); expect(Math.abs(n[0]! - n[1]!)).toBeLessThan(3); });
  it('filtro: lo escogido sigue derecho y lo demás sale por el lado', () => {
    for (const [f, i] of [['seco', 0], ['cereza', 1]] as const) { const { m, z } = arma('filtro'); m.filtrar(z, f); const n = llegan(m, [m.construir('banda', 11, 10, 0) as Banda, m.construir('banda', 10, 11, 1) as Banda]); expect(n[i]).toBeGreaterThan(50); expect(n[1 - i]).toBe(0); }
  });
  it('si no hay salida se llena y el brazo espera sin perder nada', () => { const { m, b, z } = arma('divisor'); for (let i = 0; i < 1200; i++) m.paso(); const mano = [...m.brazos].filter((x) => x.mano).length; expect(b.contenido.seco! + z.objetos.length + mano).toBe(60); });
});

describe('un brazo toma de cualquier pieza que mueva café', () => {
  for (const tipo of ['garrucha', 'subterraneo'] as const) it(`${tipo}: de la salida, aunque no siga ninguna banda, y de la entrada solo lo que está a la vista`, () => {
    const saca = (x: number) => {
      const m = plano(), a = m.construir('banda', 9, 10, 0) as Banda; m.construir(tipo, 10, 10, 0, 'entra'); m.construir(tipo, 16, 10, 0, 'sale'); const z = m.construir('brazo', x, 9, 3)!; m.mejorar(z, 'paso'); m.mejorar(z, 'paso'); const b = m.construir('bodega', x, 7) as Bodega;
      let lejos = false; for (let t = 0; t < 2400; t++) { if (!a.objetos.length || a.objetos.at(-1)!.pos >= SEPARACION) a.objetos.push({ tipo: 'seco', pos: 0, desde: 0, tick: 0, avance: 0 }); const e = m.en(10, 10) as Banda, antes = e.objetos.filter((o) => o.pos > LARGO + 2).length; m.paso(); if (x === 10 && e.objetos.filter((o) => o.pos > LARGO).length < antes && !(m.en(16, 10) as Banda).objetos.some((o) => o.tick === m.tick)) lejos = true; }
      return { n: b.contenido.seco ?? 0, lejos };
    };
    expect(saca(16).n).toBeGreaterThan(40); const e = saca(10); expect(e.n).toBeGreaterThan(25); expect(e.lejos).toBe(false);
  });
  it('subterráneo: el brazo toma de la salida aunque las bocas se hayan puesto solas, una por una', () => {
    const m = plano(), c = m.construir('banda', 9, 10, 0) as Banda;
    m.construir('subterraneo', 10, 10, 0); m.construir('subterraneo', 16, 10, 0);
    const b = m.construir('bodega', 18, 9) as Bodega; m.construir('brazo', 17, 10, 0);
    for (let t = 0; t < 2400; t++) { if (!c.objetos.length || c.objetos.at(-1)!.pos >= SEPARACION) c.objetos.push({ tipo: 'cereza', pos: 0, desde: 0, tick: 0, avance: 0 }); m.paso(); }
    expect(b.total).toBeGreaterThan(0);
  });
  for (const tipo of ['divisor', 'filtro'] as const) it(`${tipo}: también`, () => { const m = plano(), z = m.construir(tipo, 10, 10, 0) as Banda; z.objetos.push({ tipo: 'seco', pos: 4, desde: 0, tick: 0, avance: 0 }); m.construir('brazo', 10, 9, 3); const b = m.construir('bodega', 10, 7) as Bodega; for (let i = 0; i < 200; i++) m.paso(); expect(b.contenido.seco).toBe(1); });
});

describe('girar torres y bocas', () => {
  const echa = (b: Banda, n = 1) => { for (let i = 0; i < n; i++) b.objetos.push({ tipo: 'seco', pos: 40 - i * 10, desde: b.dir, tick: 0, avance: 0 }); };
  it('la torre de llegada entrega al frente, a la derecha o a la izquierda, y se deshace', () => {
    const m = plano(); m.construir('banda', 9, 10, 0); m.construir('garrucha', 10, 10, 0, 'entra'); const z = m.construir('garrucha', 16, 10, 0, 'sale') as Banda, lados = [m.construir('banda', 17, 10, 0), m.construir('banda', 16, 11, 1), m.construir('banda', 16, 9, 3)] as Banda[];
    const llega = () => { const a = m.en(9, 10) as Banda; echa(a); const n = lados.map(() => 0); for (let i = 0; i < 900; i++) { m.paso(); lados.forEach((f, k) => { if (f.objetos.length) { f.objetos = []; n[k]!++; } }); } return n; };
    expect(llega()).toEqual([1, 0, 0]); m.historial.abrir(); expect(m.girarPar(z)).toBe('lado'); m.historial.cerrar(); expect(llega()).toEqual([0, 1, 0]); m.girarPar(z); expect(llega()).toEqual([0, 0, 1]); m.girarPar(z); expect(llega()).toEqual([1, 0, 0]);
    m.girarPar(z); expect(z.sigue).toBe(1); m.historial.deshacer(); expect(z.sigue).toBeNull(); m.historial.rehacer(); expect([z.sigue, z.par]).toEqual([1, m.en(10, 10)]);
  });
  it('invertir voltea un cable en L con lo que lleva, y dos veces lo deja igual', () => {
    const m = plano(), a = m.construir('garrucha', 10, 10, 0, 'entra') as Banda, p = m.construir('garrucha', 16, 10, 0, 'sale', 1) as Banda, z = m.construir('garrucha', 16, 15, 1, 'sale') as Banda, T = [a, p, z];
    a.objetos = [90, 60, 30, 5].map((pos) => ({ tipo: 'seco', pos, desde: 0, tick: 0, avance: 0 })); p.objetos = [70, 50, 12].map((pos) => ({ tipo: 'cereza', pos, desde: 1, tick: 0, avance: 0 })); z.objetos = [{ tipo: 'pulpa', pos: 8, desde: 1, tick: 0, avance: 0 }];
    const foto = () => T.map((t) => [t.boca, t.dir, t.sigue, t.largo, t.objetos.map((o) => `${o.tipo}${o.pos}`).join()]), antes = foto(), cuantos = () => T.reduce((n, t) => n + t.objetos.length, 0);
    m.historial.abrir(); expect(m.girarPar(a)).toBe('fija'); expect(m.invertirPar(a)).toBe(true); m.historial.cerrar(); expect(cuantos()).toBe(8); expect([z.boca, z.dir, z.par, p.sigue, p.otra, a.boca, a.par]).toEqual(['entra', 3, p, 2, a, 'sale', p]); expect(T.every(enOrden)).toBe(true);
    m.historial.deshacer(); expect(foto()).toEqual(antes); m.historial.rehacer();
    const fin = m.construir('banda', 9, 10, 2) as Banda; expect(llegan(m, [fin])).toEqual([8]);
  });
  it('subterránea: se invierte; suelta, gira; y si hay otra en la línea no se enreda', () => {
    const m = plano(), a = m.construir('subterraneo', 10, 10, 0, 'entra') as Banda, z = m.construir('subterraneo', 14, 10, 0, 'sale') as Banda; echa(m.construir('banda', 15, 10, 2) as Banda);
    expect(m.invertirPar(z)).toBe(true); expect([z.boca, z.dir, z.par, a.boca]).toEqual(['entra', 2, a, 'sale']); expect(llegan(m, [m.construir('banda', 9, 10, 2) as Banda])).toEqual([1]);
    const s = m.construir('garrucha', 30, 30, 0, 'entra') as Banda; expect(m.girarPar(s)).toBe('suelta'); expect(s.dir).toBe(1);
  });
  it('se guarda el lado, y en partidas viejas la torre sigue entregando al frente', () => {
    const h = new Mundo(Mapa.de('huila')); h.gratis = true; let x = 0, y = 0; for (let j = 40; j < 100 && !x; j++) for (let i = 30; i < 60 && !x; i++) if (!h.impedimento('garrucha', i, j, true) && !h.impedimento('garrucha', i + 8, j, true)) { x = i; y = j; }
    h.construir('garrucha', x, y, 0, 'entra'); const z = h.construir('garrucha', x + 8, y, 0, 'sale') as Banda; h.girarPar(z); const d = JSON.parse(guardar(h, Mapa.de('huila'))) as Record<string, unknown>, abre = () => { const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true); return (n.en(x + 8, y) as Banda).sigue; };
    expect(abre()).toBe(1); delete d.rumbos; expect(abre()).toBeNull();
  });
});
