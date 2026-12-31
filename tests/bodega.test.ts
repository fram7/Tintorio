import { cargar, guardar } from '../src/save/partida';
import { describe, expect, it } from 'vitest';
import { MUELLE, PRECIO, RECETAS, TRANSPORTES } from '../src/data/catalogo';
import { Mapa } from '../src/sim/mapa';
import { abonoMaximo } from '../src/sim/campos';
import { Avisos } from '../src/sim/avisos';
import { Mundo, type Banda, type Brazo, type Bodega, type Maquina, type Muelle } from '../src/sim/mundo';

const plano = () => { const p = new Mapa(48, 48, 1); p.altura.fill(1); p.suelo.fill(0); p.arbol.fill(0); p.zona.fill(0); const m = new Mundo(p); m.gratis = true; return m; };
const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
const mezcla = () => { const m = plano(), a = m.construir('bodega', 0, 0) as Bodega; a.contenido = { verde: 30, cisco: 10 }; a.total = 40; m.construir('brazo', 2, 0, 0); return { m, a, b: m.construir('bodega', 3, 0) as Bodega }; };

describe('una bodega, un producto', () => {
  it('se queda con lo primero que llega, aunque se vacíe', () => {
    const { m, a, b } = mezcla(); correr(m, 3000);
    expect(b.contenido).toEqual({ verde: 30 }); expect(b.filtro).toBe('verde'); expect(m.guarda(b)).toBe('verde');
    b.contenido = {}; b.total = 0; correr(m, 600); expect([b.total, m.guarda(b), b.filtro]).toEqual([0, null, 'verde']); expect(a.contenido.cisco).toBe(10);
  });
  it('dos brazos con cosas distintas no la revuelven ni se traban', () => {
    const m = plano(), a = m.construir('bodega', 0, 0) as Bodega, c = m.construir('bodega', 6, 0) as Bodega, b = m.construir('bodega', 3, 0) as Bodega;
    a.contenido = { verde: 20 }; a.total = 20; c.contenido = { pulpa: 20 }; c.total = 20; const z = [m.construir('brazo', 2, 0, 0)!, m.construir('brazo', 5, 0, 2)!];
    correr(m, 2500); expect(Object.keys(b.contenido)).toHaveLength(1); expect(b.total).toBe(20); expect(z.map((x) => (x as { mano: unknown }).mano)).toEqual([null, null]);
  });
  it('si se escoge otro producto, espera a que salga lo que tiene; vaciarla se deshace', () => {
    const { m, b } = mezcla(); correr(m, 3000); m.filtrar(b, 'cisco'); correr(m, 600); expect(b.contenido).toEqual({ verde: 30 });
    m.historial.abrir(); expect(m.vaciarBodega(b)).toBe(true); m.historial.cerrar(); expect([b.total, b.filtro]).toEqual([0, null]);
    m.historial.deshacer(); expect([b.total, b.filtro]).toEqual([30, 'cisco']); m.historial.rehacer(); correr(m, 1000); expect(b.contenido).toEqual({ cisco: 10 });
  });
});

it('el Willys, el camión y el avión llevan cada vez más costales', () => {
  const lleva = (n: number) => { const m = plano(), d = m.construir('muelle', 5, 5) as Muelle; d.nivel.trato = n; d.contenido.costalSeco = 20; d.total = 20; correr(m, 1); return 20 - d.total; };
  expect([0, 1, 2].map(lleva)).toEqual(TRANSPORTES.map((t) => t.carga)); expect(lleva(0)).toBe(MUELLE.carga);
});

describe('mesa de escogida', () => {
  it('deja selectos el honey, el natural y el anaeróbico, y pasa el excelso a supremo', () => {
    for (const [de, a] of [['verdeHoney', 'selHoney'], ['verdeNatural', 'selNatural'], ['verdeBio_geisha', 'selBio_geisha'], ['excelso', 'supremo']] as const) {
      const m = plano(), t = m.construir('escogida', 0, 0) as Maquina; t.entrada = { [de]: 10 }; correr(m, 340); expect(t.salida).toEqual({ [a]: 9, pasilla: 1 });
    }
  });
  it('escoger paga más por el mismo café, y a mano rinde más que la zaranda', () => {
    for (const t of ['Honey', 'Natural', 'Bio'] as const) expect(PRECIO[`costalSel${t}`] * 0.9).toBeGreaterThan(PRECIO[`costal${t}`] * 1.15);
    const saca = (q: 'zaranda' | 'escogida') => RECETAS[q].find((r) => r.entra.excelso)!; expect(saca('escogida').sale.supremo).toBeGreaterThan(saca('zaranda').sale.supremo!); expect(saca('escogida').ticks).toBeGreaterThan(saca('zaranda').ticks);
  });
});

describe('empaque', () => {
  const vende = (m: Mundo, d: Muelle, n: number) => { d.contenido.costalSeco = n; d.total = n; d.viaje = 0; const a = m.monedas; correr(m, 1); return m.monedas - a; };
  const empaca = (m: Mundo, nivel: number, tandas = 4) => { const e = m.construir('ensacadora', 0, 4 * nivel) as Maquina; e.nivel.ritmo = nivel; for (let i = 0; i < tandas; i++) { e.salida = {}; e.entrada = { seco: 20 }; correr(m, 400); } };
  it('un costal mejor empacado paga más, y el vacío más que el fique', () => {
    const gana = (n: number) => { const m = plano(), d = m.construir('muelle', 9, 9) as Muelle; empaca(m, n); return vende(m, d, 4); };
    expect([0, 1, 2].map(gana)).toEqual([400, 420, 440]);
  });
  const dos = () => {
    const m = plano(), a = m.construir('bodega', 0, 0) as Bodega, e = m.construir('ensacadora', 3, 0) as Maquina, b = m.construir('bodega', 6, 0) as Bodega;
    a.contenido = { seco: 30 }; a.total = 30; b.contenido = { verde: 200 }; b.total = 200; m.construir('brazo', 2, 0, 0); const z = m.construir('brazo', 5, 0, 2) as Brazo;
    return { m, a, b, e, z, sigue: (n: number) => { for (let i = 0; i < n; i++) { m.paso(); e.salida = {}; } } };
  };
  it('la ensacadora empaca un producto a la vez y no se tranca al cambiar', () => {
    const { m, b, e, z, sigue } = dos(); sigue(1000);
    expect([m.empacaDe(e), b.total, z.mano]).toEqual(['seco', 200, null]); // El otro ni siquiera sale de su bodega.
    sigue(30000); expect([m.producido.costalSeco, m.producido.costalVerde]).toEqual([1, 5]); expect(e.entrada).toMatchObject({ seco: 10, verde: 25 }); expect(m.empacaDe(e)).toBe('verde');
  });
  it('si se escoge qué empaca, lo demás no entra; se guarda y se deshace', () => {
    const { m, a, e, sigue } = dos(); m.historial.abrir(); m.filtrar(e, 'verde'); m.historial.cerrar(); sigue(20000);
    expect([a.total, m.producido.costalSeco, m.producido.costalVerde]).toEqual([30, undefined, 5]);
    m.historial.deshacer(); expect(e.filtro).toBeNull();
    const h = new Mundo(Mapa.de('huila')); h.gratis = true; const p = h.construir('ensacadora', 40, 80) as Maquina; h.filtrar(p, 'seco'); const g = new Mundo(Mapa.de('huila')); cargar(g, guardar(h, Mapa.de('huila'))); expect(g.empacaDe(g.en(40, 80) as Maquina)).toBe('seco');
  });
  it('un brazo que solo lleva lo que sobra deja que primero se llene el campo y después la compostera', () => {
    const m = new Mundo(Mapa.de('huila')); m.gratis = true; const c = m.campos[0]!; m.sembrar(c, 'castillo'); c.abono = 0;
    let k: Maquina | null = null, x = 0, y = 0;
    for (let j = c.y; j < c.y + c.h - 1 && !k; j++) if (![...Array(7).keys()].some((i) => m.impedimento('banda', c.x + c.w + i, j) || m.impedimento('banda', c.x + c.w + i, j + 1))) { x = c.x + c.w; y = j; k = m.construir('compostera', x + 1, y) as Maquina; }
    m.construir('brazo', x, y, 2); const v = m.construir('brazo', x + 3, y, 0) as Brazo, b = m.construir('bodega', x + 4, y) as Bodega;
    m.historial.abrir(); m.soloExceso(v, true); m.historial.cerrar(); m.historial.deshacer(); expect(v.exceso).toBe(false); m.historial.rehacer(); expect(v.exceso).toBe(true);
    const tope = abonoMaximo(c); let primero = -1;
    for (let i = 0; i < 90000 && primero < 0; i++) { k!.entrada.pulpa = 10; m.paso(); if (v.mano) primero = c.abono; }
    expect(primero).toBeGreaterThanOrEqual(tope - 1); correr(m, 3000); expect(b.contenido.abono).toBeGreaterThan(0);
    const g = new Mundo(Mapa.de('huila')); cargar(g, guardar(m, Mapa.de('huila'))); expect((g.en(x + 3, y) as Brazo).exceso).toBe(true);
  });
  it('desde una bodega, lo que sobra es lo que ya no cabe', () => {
    const { m, a, b } = mezcla(), z = m.en(2, 0) as Brazo; a.contenido = { verde: 999 }; a.total = 999; m.soloExceso(z, true); correr(m, 1000); expect(b.total).toBe(0);
    a.contenido.verde = a.total = 1000; correr(m, 1000); expect([a.total, b.total]).toEqual([999, 1]);
  });
  it('avisa si a una ensacadora le llegan productos mezclados', () => {
    const m = plano(), e = m.construir('ensacadora', 3, 0) as Maquina, a = m.construir('banda', 0, 0, 0) as Banda, av = new Avisos(m); m.construir('brazo', 2, 0, 0); m.construir('banda', 1, 0, 0); let i = 0;
    av.revisar(); for (let t = 0; t < 4000; t++) { if (!a.objetos.length) a.objetos.push({ tipo: i++ % 2 ? 'seco' : 'verde', pos: 0, desde: 0, tick: 0, avance: 0 }); m.paso(); e.salida = {}; }
    expect(av.revisar().map((x) => x.texto)).toContain('A la ensacadora le llegan productos distintos: pon una para cada uno');
  });
  it('se paga por lo que se empacó, no por la ensacadora que haya al vender, y se guarda', () => {
    const m = plano(), d = m.construir('muelle', 9, 9) as Muelle; empaca(m, 0, 2); empaca(m, 2, 2); expect(vende(m, d, 4)).toBe(420); expect(vende(m, d, 4)).toBe(400);
    const h = new Mundo(Mapa.de('huila')); h.empacados.costalSeco = { n: 4, suma: 0.4 }; const g = new Mundo(Mapa.de('huila')); cargar(g, guardar(h, Mapa.de('huila'))); expect(g.empacados).toEqual(h.empacados);
  });
});
