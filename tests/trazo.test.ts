import { describe, expect, it } from 'vitest';
import type { Dir } from '../src/sim/direcciones';
import { rutaEnL } from '../src/controles';
import { cargar, guardar } from '../src/save/partida';
import { Mapa } from '../src/sim/mapa';
import { LARGO, Mundo, SEPARACION, type Banda } from '../src/sim/mundo';
import { conTuneles } from '../src/trazo';

const plano = () => { const p = new Mapa(48, 48, 1); p.altura.fill(1); p.suelo.fill(0); p.arbol.fill(0); p.zona.fill(0); const m = new Mundo(p); m.gratis = true; return m; };
const traza = (m: Mundo, x: number, y: number, x2: number, y2: number, porX = true) => conTuneles(m, rutaEnL({ x, y }, { x: x2, y: y2 }, porX, 0));
const pone = (m: Mundo, r: ReturnType<typeof traza>) => r.map((p) => m.construir(p.boca ? 'subterraneo' : 'banda', p.x, p.y, p.dir, p.boca) as Banda).map((b, i) => { b.nivel = { ...r[i]!.nivel }; return b; });
const bocas = (r: ReturnType<typeof traza>) => r.filter((p) => p.boca).map((p) => `${p.boca} ${p.x},${p.y}${p.nivel ? ` n${p.nivel.paso}` : ''}`);
const fila = (m: Mundo, x: number, y: number, y2: number) => { for (let j = y; j <= y2; j++) m.construir('banda', x, j, 1); };

describe('la banda pasa sola por debajo de lo que encuentra', () => {
  it('cruza una línea atravesada sin cortarla, y el café llega', () => {
    const m = plano(); fila(m, 10, 2, 9); const r = traza(m, 5, 5, 15, 5); expect(bocas(r)).toEqual(['entra 9,5', 'sale 11,5']);
    const v = pone(m, r); m.reenlazar(); expect(m.en(10, 5)).toMatchObject({ tipo: 'banda', dir: 1 }); let n = 0;
    for (let i = 0; i < 4800; i++) { const a = v[0]!, z = v.at(-1)!; if (!a.objetos.length || a.objetos.at(-1)!.pos >= SEPARACION) a.objetos.push({ tipo: 'cereza', pos: 0, desde: 0, tick: 0, avance: 0 }); m.paso(); if (z.objetos[0] && z.objetos[0].pos >= LARGO / 2) { z.objetos.shift(); n++; } }
    expect(n).toBeGreaterThan(95); expect((m.en(10, 6) as Banda).objetos).toHaveLength(0);
  });
  it('dos líneas seguidas van en un solo tramo, y entre dos separadas vuelve a salir', () => {
    const m = plano(); fila(m, 10, 2, 9); fila(m, 11, 2, 9); fila(m, 15, 2, 9); expect(bocas(traza(m, 5, 5, 20, 5))).toEqual(['entra 9,5', 'sale 12,5', 'entra 14,5', 'sale 16,5']);
    const n = plano(); fila(n, 10, 2, 9); fila(n, 12, 2, 9); expect(bocas(traza(n, 5, 5, 20, 5))).toEqual(['entra 9,5', 'sale 13,5']);
  });
  it('pasa bajo edificios y se alarga subiendo de nivel solo si la finca lo permite', () => {
    const m = plano(); for (const x of [8, 10, 12]) m.construir('casa', x, 5); expect(bocas(traza(m, 4, 5, 20, 5))).toEqual(['entra 7,5 n1', 'sale 14,5 n1']);
    m.construir('casa', 14, 5); expect(bocas(traza(m, 4, 5, 20, 5))).toEqual(['entra 7,5 n2', 'sale 16,5 n2']); m.construir('casa', 16, 5); expect(bocas(traza(m, 4, 5, 20, 5))).toEqual([]);
  });
  it('al terminar en otra línea se une; en una esquina o yendo al mismo lado no se entierra', () => {
    const m = plano(); fila(m, 10, 2, 9); expect(bocas(traza(m, 5, 5, 10, 5))).toEqual([]); expect(bocas(traza(m, 10, 2, 10, 9, false))).toEqual([]); expect(bocas(traza(m, 5, 12, 10, 4))).toEqual([]);
    const n = plano(); fila(n, 10, 2, 9); expect(bocas(traza(n, 9, 9, 12, 5, false))).toEqual([]); // La entrada caería en la curva.
  });
  it('cada nivel llega 2 casillas más lejos, y al guardar y abrir sigue unida', () => {
    for (const [paso, k] of [[0, 6], [1, 8], [2, 10]] as const) {
      const m = plano(), a = m.construir('subterraneo', 2, 5, 0, 'entra') as Banda, b = m.construir('subterraneo', 2 + k, 5, 0, 'sale') as Banda, c = m.construir('subterraneo', 2, 8, 0, 'entra') as Banda, d = m.construir('subterraneo', 3 + k, 8, 0, 'sale') as Banda;
      for (let i = 0; i < paso; i++) for (const e of [a, b, c, d]) m.mejorar(e, 'paso');
      expect(a.par).toBe(b); expect(c.par).toBeNull(); expect(a.largo).toBe(LARGO * k);
    }
    const h = new Mundo(Mapa.de('huila')); h.gratis = true; let x = 0, y = 0; for (let j = 60; j < 100 && !x; j++) for (let i = 30; i < 60 && !x; i++) if (!h.impedimento('subterraneo', i, j, true) && !h.impedimento('subterraneo', i + 10, j, true) && !h.noCruza('subterraneo', i, j, 0 as Dir, 10)) { x = i; y = j; }
    const a = h.construir('subterraneo', x, y, 0, 'entra')!, b = h.construir('subterraneo', x + 10, y, 0, 'sale')!; for (const e of [a, b]) { h.mejorar(e, 'paso'); h.mejorar(e, 'paso'); } expect((a as Banda).par).toBe(b);
    const g = new Mundo(Mapa.de('huila')); expect(cargar(g, guardar(h, Mapa.de('huila')))).toBe(true); expect((g.en(x, y) as Banda).par).toBe(g.en(x + 10, y));
  });
});
