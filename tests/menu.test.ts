import { describe, expect, it } from 'vitest';
import { EDIFICIOS, NOMBRE_OBJETO, type TipoEdificio, type TipoObjeto } from '../src/data/catalogo';
import { FAMILIAS, familiaDe, GRUPOS, grupoDe, sinPestana } from '../src/data/menu';
import { ARBOL, MEJORAS, requisitos } from '../src/data/mejoras';
import { figuraMoviles } from './moviles';
import { Mundo } from '../src/sim/mundo';
import { Mapa } from '../src/sim/mapa';
import { cargar, guardar } from '../src/save/partida';

describe('el menú', () => {
  it('toda pieza tiene su pestaña, y ninguna sale dos veces en la misma', () => {
    expect(sinPestana()).toEqual([]);
    for (const g of Object.values(GRUPOS)) expect(new Set(g.piezas).size, g.nombre).toBe(g.piezas.length);
    for (const t of Object.values(GRUPOS).flatMap((g) => g.piezas)) { expect(t in EDIFICIOS, t).toBe(true); expect(GRUPOS[grupoDe(t)].piezas).toContain(t); }
  });
  it('cada mejora tiene su casilla en el árbol, el reactor va después del natural y el cofermentado de último', () => {
    expect(new Set(MEJORAS.map((m) => ARBOL[m.id].join(','))).size).toBe(MEJORAS.length);
    expect(requisitos(MEJORAS.find((m) => m.id === 'bio')!)).toEqual(['natural']);
    expect(requisitos(MEJORAS.find((m) => m.id === 'cofer')!)).toEqual(['tienda', 'natural']);
    expect(ARBOL.natural[1], 'natural antes del reactor').toBeLessThan(ARBOL.bio[1]);
    expect(ARBOL.tienda[1], 'tienda antes del cofermentado').toBeLessThan(ARBOL.cofer[1]);
    expect(ARBOL.cofer[1], 'cofermentado de último').toBe(Math.max(...MEJORAS.map((m) => ARBOL[m.id][1])));
  });
  it('el cofermentado no se ofrece hasta tener Tienda y Natural', () => {
    const m = new Mundo(Mapa.de('huila')); m.monedas = 99999;
    m.mejoras.add('tienda'); expect(m.ofertas().some((x) => x.id === 'cofer')).toBe(false);
    m.mejoras.add('natural'); expect(m.ofertas().some((x) => x.id === 'cofer')).toBe(true);
  });
  it('la bodega va en Campo, junto a la casa y la compostera', () => {
    expect(GRUPOS.campo.piezas).toContain('bodega'); expect(GRUPOS.mover.piezas).not.toContain('bodega');
  });
  it('todo producto cae en una familia del selector', () => {
    const ids = new Set(Object.keys(FAMILIAS)); for (const t of Object.keys(NOMBRE_OBJETO) as TipoObjeto[]) expect(ids.has(familiaDe(t)), t).toBe(true);
  });
});

describe('lo que se mueve', () => {
  it('cada máquina de proceso tiene algo en movimiento en sus tres niveles, y sus piezas caben en su cuadro', () => {
    for (const t of ['despulpadora', 'despulpadoraHoney', 'tanque', 'lavadora', 'secadora', 'trilladora', 'zaranda', 'escogida', 'ensacadora', 'empacadora', 'dosificadora', 'tostador', 'compostera', 'cofermentador', 'biorreactor'] as TipoEdificio[])
      for (const n of [0, 1, 2]) expect(figuraMoviles(t, n), `${t} ${n}`).toBeGreaterThan(0);
  });
});

describe('girar el Despacho', () => {
  it('se gira, se deshace, se guarda, y los de antes salen por la derecha', () => {
    const m = new Mundo(Mapa.de('huila')); m.gratis = true;
    let q: [number, number] | null = null; for (let y = 20; y < 100 && !q; y++) for (let x = 20; x < 100 && !q; x++) if (!m.impedimento('muelle', x, y)) q = [x, y];
    const [x, y] = q!, e = m.construir('muelle', x, y)!; m.gratis = false; expect(e).toMatchObject({ dir: 0 });
    m.historial.abrir(); expect(m.rotar(x + 2, y + 2)).toBe(true); m.historial.cerrar(); expect(e).toMatchObject({ dir: 1 });
    m.historial.deshacer(); expect(e).toMatchObject({ dir: 0 }); m.historial.rehacer(); expect(e).toMatchObject({ dir: 1 });
    const texto = guardar(m, Mapa.de('huila')), otra = new Mundo(Mapa.de('huila')); expect(cargar(otra, texto)).toBe(true); expect(otra.en(x, y)).toMatchObject({ dir: 1 });
    const d = JSON.parse(texto); for (const z of d.edificios) delete z.dir; const vieja = new Mundo(Mapa.de('huila')); expect(cargar(vieja, JSON.stringify(d))).toBe(true); expect(vieja.en(x, y)).toMatchObject({ dir: 0 });
  });
  it('quien no tiene puesto espera en su casa', () => {
    const m = new Mundo(Mapa.de('huila')); m.gratis = true;
    let q: [number, number] | null = null; for (let y = 20; y < 100 && !q; y++) for (let x = 20; x < 100 && !q; x++) if (!m.impedimento('casa', x, y) && !m.impedimento('recibo', x + 3, y)) q = [x, y];
    const [x, y] = q!, c = m.construir('casa', x, y)!; m.repartirGente(); expect([...m.enCasa.entries()]).toEqual([[c, m.vivenEn(c as never)]]); expect(m.sinPuesto).toBe(0);
    m.construir('recibo', x + 3, y); m.repartirGente(); expect(m.enCasa.size).toBe(0);
  });
});
