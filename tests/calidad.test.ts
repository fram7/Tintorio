import { describe, expect, it } from 'vitest';
import { INSUMOS, RECETAS, mueve, precioCon } from '../src/data/catalogo';
import type { Dir } from '../src/sim/direcciones';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';
import { cargar, guardar } from '../src/save/partida';

const nuevo = (monedas = 0) => { const m = new Mundo(Mapa.de('huila')); m.monedas = monedas; return m; };
const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
const casa = (x: number) => ({ tipo: 'casa' as const, x, y: 78, dir: 0 as Dir });

describe('calidad de vida', () => {
  it('sin plata queda en borrador y espera; en automático se compra al juntarla', () => {
    const m = nuevo(10); expect([m.planos.ponerYa(casa(40)), m.planos.ponerYa(casa(42))]).toEqual([true, false]);
    expect([m.casas.size, m.monedas, m.planos.lista.length, m.planos.activo]).toEqual([1, 10, 1, false]);
    m.monedas = 45; correr(m, 40); expect(m.casas.size).toBe(1); m.planos.activo = true; correr(m, 10); expect([m.casas.size, m.monedas, m.planos.lista.length]).toEqual([2, 5, 0]);
  });
  it('comprar todo pone lo que alcance, salta lo que no, y es un solo paso', () => {
    const m = nuevo(0); m.construir('casa', 40, 78); m.planos.ponerYa({ tipo: 'trilladora', x: 40, y: 82, dir: 0 }); for (const x of [42, 44, 46]) m.planos.ponerYa(casa(x));
    m.monedas = 90; m.historial.abrir(); expect(m.planos.comprarTodo()).toBe(2); m.historial.cerrar(); expect([m.casas.size, m.monedas, m.planos.lista.length]).toEqual([3, 10, 2]);
    m.historial.deshacer(); correr(m, 40); expect([m.casas.size, m.monedas, m.planos.lista.length]).toEqual([1, 90, 4]);
  });
  it('mover un pedazo lleva todo junto, aunque se cruce consigo mismo', () => {
    const m = nuevo(900), es = [m.construir('banda', 40, 80, 0)!, m.construir('banda', 41, 80, 0)!, m.construir('casa', 42, 80)!]; m.mejoras.add('cruces'); es.push(m.construir('subterraneo', 40, 84, 0, 'entra')!, m.construir('subterraneo', 43, 84, 0, 'sale')!); m.mejorar(es[2]!, 'gente'); const plata = m.monedas, estorbo = m.construir('recibo', 48, 80)!;
    m.historial.abrir(); expect([m.mudar(es, 5, 0), m.mudar(es, 1, 0)]).toEqual([false, true]); m.historial.cerrar();
    expect([m.en(40, 80), m.en(41, 80), m.en(42, 80), m.en(43, 80)?.nivel.gente, m.monedas]).toEqual([null, es[0], es[1], 1, plata]); expect(es[0]).toMatchObject({ siguiente: { x: 42 } }); expect(es[3]).toMatchObject({ par: { x: 44 }, boca: 'entra' }); expect(m.en(48, 80)).toBe(estorbo);
    m.historial.deshacer(); expect([m.en(40, 80), m.en(44, 80), (es[3] as { par: { x: number } }).par.x]).toEqual([es[0], null, 43]);
  });
  it('lo que espera plata se guarda con la partida', () => {
    const m = nuevo(0); m.construir('casa', 40, 78); m.planos.ponerYa(casa(42)); m.planos.activo = true;
    const n = new Mundo(Mapa.de('huila')); cargar(n, guardar(m, Mapa.de('huila'))); expect(n.planos.activo).toBe(true); n.monedas = 40; correr(n, 10); expect(n.casas.size).toBe(2);
  });
  it('mover lleva las mejoras y se deshace', () => {
    const m = nuevo(500), e = m.construir('casa', 40, 78)!; m.construir('recibo', 46, 78); m.mejorar(e, 'gente'); const plata = m.monedas, gente = [...m.recibos][0]!.recolectores.length;
    m.historial.abrir(); expect([m.mudar([e], 6, 0), m.mudar([e], 1, 0)]).toEqual([false, true]); m.historial.cerrar();
    expect([m.en(40, 78), m.en(42, 79) === e, e.nivel.gente, m.monedas, [...m.recibos][0]!.recolectores.length]).toEqual([null, true, 1, plata, gente]);
    m.historial.deshacer(); expect([m.en(40, 78) === e, m.en(42, 78)]).toEqual([true, null]); m.historial.rehacer(); expect(m.en(42, 78)).toBe(e);
  });
  it('mover una banda la conecta en el sitio nuevo', () => {
    const m = nuevo(500), a = m.construir('banda', 40, 80, 0)!, b = m.construir('banda', 44, 80, 0)!; m.mudar([b], -3, 0); expect(a).toMatchObject({ siguiente: { x: 41 } }); expect(m.en(44, 80)).toBeNull();
    m.mudar([b], 3, 0); expect(a).toMatchObject({ siguiente: null });
  });
  it('mudar el Recibo no pierde gente', () => {
    const m = nuevo(500), r = m.construir('recibo', 46, 78)!; m.construir('casa', 40, 78); m.mudar([r], 0, 3); expect([...m.recibos][0]!.recolectores).toHaveLength(2); correr(m, 200); expect(m.en(46, 81)).toBe(r);
  });
  it('sabe cuáles van iguales y cuánto falta para juntar', () => {
    const m = nuevo(500), a = m.construir('casa', 40, 78)!, b = m.construir('casa', 42, 78)!; m.construir('casa', 44, 78); m.mejorar(b, 'gente'); expect([m.suben(a, 'gente', true).length, m.suben(b, 'gente', true).length]).toEqual([2, 1]);
    expect(m.demora(100)).toBeNull(); const d = m.construir('muelle', 40, 82)!; if (d.tipo !== 'muelle') throw 0; d.contenido.costalCereza = d.total = 4; m.tick = 1200 * 6; m.paso(); expect(m.demora(80)).toBeCloseTo(5, 0);
  });
  it('banda y brazo tienen tres velocidades, y cada una dobla', () => {
    const cuenta = (n: number) => { const m = nuevo(9999); m.construir('casa', 60, 90); const a = m.construir('bodega', 40, 80)!, b = m.construir('brazo', 42, 80, 0)!, c = m.construir('bodega', 43, 80)!; if (a.tipo !== 'bodega' || c.tipo !== 'bodega') throw 0;
      a.contenido.cereza = a.total = 900; for (let i = 0; i < n; i++) expect(m.mejorar(b, 'paso')).toBe(true); correr(m, 1200); return c.total; };
    expect([0, 1, 2].map(cuenta)).toEqual([mueve('brazo', 0), mueve('brazo', 1), mueve('brazo', 2)]); expect([0, 1, 2].map((n) => mueve('brazo', n))).toEqual([30, 60, 120]);
    const pasa = (n: number) => { const m = nuevo(9999), fila = Array.from({ length: 6 }, (_, i) => m.construir('banda', 40 + i, 80, 0)!); for (const f of fila) for (let i = 0; i < n; i++) m.mejorar(f, 'paso');
      const [a, z] = [fila[0]!, fila[5]!]; if (a.tipo !== 'banda' || z.tipo !== 'banda') throw 0; let k = 0;
      for (let i = 0; i < 2400; i++) { const u = a.objetos.at(-1); if (!u || u.pos >= 10) a.objetos.push({ tipo: 'cereza', pos: 0, desde: 0, avance: 0, tick: -1 } as never); m.paso(); if (z.objetos[0] && z.objetos[0].pos >= 19 - 1) { z.objetos.shift(); if (i >= 1200) k++; } } return k; };
    [30, 60, 120].forEach((n, i) => expect(Math.abs(pasa(i) - n)).toBeLessThanOrEqual(3));
  });
  it('mejorar una banda alcanza a toda su línea, y no a las otras', () => {
    const m = nuevo(500), a = m.construir('banda', 40, 80, 0)!; m.construir('banda', 41, 80, 1); m.construir('banda', 41, 81, 1); m.construir('banda', 50, 80, 0); expect(m.suben(a, 'paso', true)).toHaveLength(3);
  });
  it('lo que ya estaba construido conserva su velocidad', () => {
    const m = nuevo(500); m.construir('banda', 40, 80, 0); m.construir('brazo', 42, 80, 0); m.construir('casa', 44, 80); const d = JSON.parse(guardar(m, Mapa.de('huila'))) as Record<string, unknown>; const abrir = (x: unknown) => { const n = new Mundo(Mapa.de('huila')); cargar(n, JSON.stringify(x)); return [n.en(40, 80)!.nivel.paso, n.en(42, 80)!.nivel.paso, n.en(44, 80)!.nivel.paso]; };
    expect(abrir(d)).toEqual([undefined, undefined, undefined]); delete d.pasos; expect(abrir(d)).toEqual([1, 1, undefined]);
  });
  it('el pincel compra un borrador si alcanza', () => {
    const m = nuevo(0); m.construir('casa', 40, 78); m.planos.poner(casa(42)); expect(m.planos.comprar(m.planos.lista[0]!)).toBe(false); m.monedas = 40; expect(m.planos.comprar(m.planos.lista[0]!)).toBe(true); expect([m.casas.size, m.planos.lista.length]).toEqual([2, 0]);
  });
  it('el abono que sobra se empaca y se vende, sin repetir recetas ni quitarle el puesto al café', () => {
    const m = nuevo(900), e = m.construir('ensacadora', 40, 80)!, d = m.construir('muelle', 43, 80)!; m.construir('brazo', 42, 80, 0); if (e.tipo !== 'ensacadora' || d.tipo !== 'muelle') throw 0;
    expect(RECETAS.ensacadora.filter((r) => 'bultoAbono' in r.sale)).toHaveLength(1);
    e.entrada.abono = 40; e.entrada.cereza = 40; const plata = m.monedas; m.paso(); expect(e.receta.sale).toHaveProperty('costalCereza');
    correr(m, 1200); expect(m.vendido).toMatchObject({ costalCereza: 1, bultoAbono: 1 }); expect(m.monedas - plata).toBe(35);
    expect((['federacion', 'intermediario', 'tostadora', 'exportador'] as const).map((c) => precioCon(c, 'bultoAbono'))).toEqual([15, 0, 0, 0]);
    expect(INSUMOS.abono.precio * 40).toBeGreaterThan(18); // Comprarlo para revenderlo no puede dejar plata.
  });
  it('vaciar bota lo que llevan la banda y el brazo, y deshacer lo devuelve', () => {
    const m = nuevo(900), b = m.construir('banda', 40, 80, 0)!, z = m.construir('brazo', 40, 82, 0)!; if (b.tipo !== 'banda' || z.tipo !== 'brazo') throw 0;
    b.objetos.push({ tipo: 'abono', pos: 5, desde: 0, avance: 0, tick: -1 }); z.mano = 'pulpa'; z.fase = 'soltar';
    m.historial.abrir(); expect([m.vaciar(b), m.vaciar(z)]).toEqual([true, true]); m.historial.cerrar(); expect([m.lleva(b), m.lleva(z), m.vaciar(b)]).toEqual([[], [], false]);
    correr(m, 60); expect(z.fase).toBe('tomar'); expect(m.en(40, 80)).toBe(b);
    m.historial.deshacer(); expect([m.lleva(b), m.lleva(z), z.fase]).toEqual([['abono'], ['pulpa'], 'soltar']);
  });
  it('copiar conserva el nivel y cobra la pieza más sus mejoras', () => {
    const m = nuevo(900), pon = (x: number, tipo: 'banda' | 'brazo', n: number) => ({ tipo, x, y: 80, dir: 0 as Dir, nivel: { paso: n } });
    for (let i = 0; i < 100; i++) m.construir('banda', 40 + i % 20, 90 + Math.floor(i / 20), 0); for (let i = 0; i < 6; i++) m.construir('brazo', 40 + i, 86, 0);
    m.monedas = 4; expect(m.planos.costo([pon(40, 'banda', 2)])).toBe(5); expect(m.planos.ponerYa(pon(40, 'banda', 2))).toBe(false); expect([m.en(40, 80), m.monedas]).toEqual([null, 4]);
    m.monedas = 30; m.historial.abrir(); expect(m.planos.comprar(m.planos.lista[0]!)).toBe(true); m.historial.cerrar(); const e = m.en(40, 80)!; expect([e.nivel.paso, m.monedas, m.vale(e)]).toEqual([2, 25, 5]);
    m.historial.deshacer(); expect([m.en(40, 80), m.monedas, m.planos.lista.length]).toEqual([null, 30, 1]); m.historial.rehacer(); expect([m.en(40, 80)!.nivel.paso, m.monedas]).toEqual([2, 25]);
    expect(m.planos.ponerYa(pon(42, 'brazo', 1))).toBe(true); expect([m.en(42, 80)!.nivel.paso, m.monedas]).toEqual([1, 17]);
    m.construir('banda', 45, 80, 0); const antes = m.monedas; expect(m.planos.ponerYa(pon(45, 'banda', 1))).toBe(true); expect(antes - m.monedas).toBe(1); // Sobre otra igual solo se paga lo que le falta.
    const n = new Mundo(Mapa.de('huila')); m.planos.poner(pon(47, 'banda', 2)); cargar(n, guardar(m, Mapa.de('huila'))); expect(n.planos.lista[0]!.nivel).toEqual({ paso: 2 });
  });
});
