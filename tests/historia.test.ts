import { llenadoDe } from '../src/sim/llenado';
import { describe, expect, it } from 'vitest';
import { COMPRADORES, EDIFICIOS, INSUMOS, PRECIO, RECETAS, RECIBO, VARIEDADES, type TipoEdificio } from '../src/data/catalogo';
import { FINCA, type IdFinca } from '../src/data/finca';
import { MEJORAS, requisitos } from '../src/data/mejoras';
import { aprendido, NIVELES, permitidas, seAprende, type Nivel } from '../src/data/niveles';
import { cargar, guardar } from '../src/save/partida';
import { areaDe } from '../src/sim/campos';
import { SIN_FONDO } from '../src/sim/mundo';
import { atraso, MAXIMO_SOLA } from '../src/save/fincas';
import type { Dir } from '../src/sim/direcciones';
import { Mapa, REGIONES, Suelo } from '../src/sim/mapa';
import { Mundo, type Maquina, type Muelle } from '../src/sim/mundo';

const nueva = (n: Nivel) => { const m = new Mundo(Mapa.de(n.region), n); m.estrenar(n); return m; };
const [valle, cauca, huila, sierra] = NIVELES as [Nivel, Nivel, Nivel, Nivel];

describe('modo historia', () => {
  it.each(NIVELES)('el mapa de $nombre es cultivable y tiene dónde construir', ({ region }) => {
    const m = Mapa.de(region), vistas = new Set<number>();
    for (const z of [...m.campos, ...m.adornos]) for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) {
      const i = m.indice(x, y); expect(vistas.has(i), `${x},${y}`).toBe(false); vistas.add(i);
      expect([m.suelo[i], m.arbol[i]], `${x},${y}`).toEqual([Suelo.Pasto, 0]);
    }
    const w = new Mundo(m), { x, y } = REGIONES[region].inicio; let libres = 0;
    for (let j = -8; j < 8; j++) for (let i = -8; i < 8; i++) if (!w.impedimento('banda', x + i, y + j)) libres++;
    expect(libres).toBeGreaterThan(110);
  });
  it('cada mejora se aprende una sola vez y después de lo que pide', () => {
    expect(NIVELES.flatMap((n) => n.ensena).sort()).toEqual(MEJORAS.map((x) => x.id).sort());
    for (const x of MEJORAS) for (const p of requisitos(x)) expect(NIVELES.indexOf(seAprende(p)), `${x.id} pide ${p}`).toBeLessThanOrEqual(NIVELES.indexOf(seAprende(x.id)));
  });
  it('las fincas crecen y cada una arranca con más plata', () => {
    const mapas = NIVELES.map((n) => Mapa.de(n.region).campos); expect(mapas.map((c) => c.length)).toEqual([2, 6, 12, 14]);
    // Nadie queda sin salida: aun sin una moneda se siembra un campo y se arma una línea que vende cereza.
    for (const n of NIVELES) { const m = nueva(n); m.monedas = 0; expect(m.campos.some((c) => m.costoSiembra(c, 'castillo') === 0), n.id).toBe(true); for (const t of ['recibo', 'casa', 'ensacadora', 'muelle'] as const) expect(m.precioDe(t), n.id).toBe(0); expect(m.porRegalar('brazo'), n.id).toBeGreaterThanOrEqual(2); }
    // Después del Valle la plata de llegada no alcanza para la primera mejora grande: hay que vender.
    for (const [n, id] of [[cauca, 'trilla'], [huila, 'seleccion'], [sierra, 'geisha']] as const) { const m = nueva(n); expect([m.comprar(id), m.precioDe('despulpadora')], n.id).toEqual([false, 20]); }
    for (const [a, b] of [[valle, cauca], [cauca, huila], [huila, sierra]] as const) expect(b.monedas).toBeGreaterThan(a.monedas);
    for (const c of mapas) expect(c.some((x) => areaDe({ ...x }) <= 30)).toBe(true); // Siempre hay un campo gratis.
  });
  it('se llega sin nada construido, con lo aprendido, y no se compra lo de otra finca', () => {
    const m = nueva(cauca); expect([m.existe('trilladora'), m.existe('camas'), nueva(valle).existe('loteCaturra')]).toEqual([true, false, false]);
    expect([m.monedas, m.entidades.size, m.disponible('marquesina'), m.disponible('trilladora'), m.disponible('camas')]).toEqual([250, 0, true, false, false]);
    m.monedas = 99999; expect(m.comprar('caturra')).toBe(true); expect(m.comprar('geisha')).toBe(false); for (const x of ['garrucha', 'gancho', 'trilla', 'honey'] as const) expect(m.comprar(x)).toBe(true); expect(m.ofertas()).toEqual([]); expect(m.comprar('camas')).toBe(false);
    const libre = new Mundo(Mapa.de('huila')); expect(libre.permite('geisha')).toBe(true);
  });
  it('compradores y mejoras de la casa llegan poco a poco', () => {
    const m = nueva(valle), d = m.construir('muelle', 38, 46) as Muelle; m.vendido.costalVerde = 99; expect(m.venderA(d, 'exportador')).toBe(false); expect(m.venderA(d, 'intermediario')).toBe(true);
    m.monedas = 99999; m.casa.tamano = 4; for (const id of Object.keys(FINCA) as IdFinca[]) expect([m.mejorarFinca(id), m.topada(id)]).toEqual([false, true]);
    const k = nueva(cauca); k.monedas = 99999; k.casa.tamano = 2; for (const id of Object.keys(FINCA) as IdFinca[]) expect([k.mejorarFinca(id), k.mejorarFinca(id), k.topada(id)], id).toEqual([cauca.adentro!.includes(id), false, true]);
    // Lo que ya se había comprado antes de repartirlas se conserva.
    const v = nueva(cauca); v.finca.almuerzo = 1; const w = new Mundo(Mapa.de('cauca'), cauca); cargar(w, guardar(v, Mapa.de('cauca'))); expect(w.finca.almuerzo).toBe(1);
    const hu = nueva(huila); hu.monedas = 99999; hu.casa.tamano = 3; for (const id of Object.keys(FINCA) as IdFinca[]) expect(hu.mejorarFinca(id), id).toBe(true);
    const h = nueva(huila), e = h.construir('muelle', 40, 78) as Muelle; expect(h.venderA(e, 'tostadora')).toBe(true); expect(h.venderA(e, 'exportador')).toBe(false); expect(h.fama()).toBeGreaterThanOrEqual(COMPRADORES.tostadora.pide);
  });
  it('las piezas se mejoran según la finca: nada en el Valle, nivel 2 en el Cauca y 3 después', () => {
    const sube = (m: Mundo) => { m.monedas = 99999; const e = m.construir('ensacadora', REGIONES[m.mapa.region].inicio.x, REGIONES[m.mapa.region].inicio.y)!; let n = 0; while (m.mejorar(e, 'ritmo')) n++; return [n, m.piezaTopada(e, 'ritmo')]; };
    expect(NIVELES.map((n) => sube(nueva(n)))).toEqual([[0, true], [1, true], [2, false], [2, false]]); expect(sube(new Mundo(Mapa.de('huila')))).toEqual([2, false]);
  });
  it('los cafetales crecen de una finca a otra', () => {
    const media = NIVELES.map((n) => { const c = nueva(n).campos; return c.reduce((s, x) => s + areaDe(x), 0) / c.length; });
    for (let i = 1; i < 4; i++) expect(media[i]!).toBeGreaterThan(media[i - 1]! * 1.2);
  });
  it('una finca sola sigue produciendo, sin que la roya avance, y en pruebas la plata no se acaba', () => {
    const m = nueva(huila), c = m.campos[0]!; m.monedas = 9999; m.sembrar(c, 'caturra'); const { x, y } = { x: 41, y: 77 };
    m.construir('casa', x - 3, y); m.construir('recibo', x, y); m.construir('brazo', x + 2, y, 0); m.construir('ensacadora', x + 3, y); m.construir('brazo', x + 5, y, 0); m.construir('muelle', x + 6, y);
    expect(m.ponerAlDia(12000)).toBeGreaterThan(0); expect([c.roya, m.sola, m.tick]).toEqual([0, false, 12000]); expect(m.gana()).toBeGreaterThan(0);
    m.sinFondo = true; m.paso(); expect(m.monedas).toBe(SIN_FONDO);
    expect([atraso(5000, 2000), atraso(5000, null), atraso(9e9, 0), atraso(10, 50)]).toEqual([3000, 0, MAXIMO_SOLA, 0]);
  });
  it('se guarda y se abre con su avance', () => {
    const m = nueva(cauca); m.sembrar(m.campos[0]!, 'castillo'); m.construir('recibo', 38, 62); const n = new Mundo(Mapa.de('cauca'), cauca);
    expect(cargar(n, guardar(m, Mapa.de('cauca')))).toBe(true); expect([n.nombre, n.monedas, n.recibos.size, n.mejoras.has('secado'), n.permite('geisha')]).toEqual(['La finca del Cauca', 250, 1, true, false]);
  });
  it('todo lo que piden las metas se puede hacer con lo que se enseña hasta ahí', () => {
    const hace = (n: Nivel) => {
      const sabe = permitidas(n), libre = (t: TipoEdificio) => !MEJORAS.some((x) => x.abre.includes(t) && !sabe.has(x.id)), hay = new Set<string>(['cereza']);
      if (libre('tienda')) for (const t of Object.keys(INSUMOS)) hay.add(t);
      for (const v of ['caturra', 'sl28', 'geisha'] as const) if (sabe.has(VARIEDADES[v].mejora!)) hay.add(`cereza_${v}`);
      for (let k = 0; k < 12; k++) for (const t of Object.keys(RECETAS) as (keyof typeof RECETAS)[]) if (libre(t)) for (const r of RECETAS[t]) if ((!r.mejora || sabe.has(r.mejora)) && Object.keys(r.entra).every((x) => hay.has(x))) for (const x of Object.keys(r.sale)) hay.add(x);
      return hay;
    };
    const v = hace(valle), c = hace(cauca), h = hace(huila);
    expect([v.has('costalSeco'), v.has('costalVerde'), c.has('costalVerde_caturra'), c.has('costalHoney'), c.has('costalNatural'), h.has('costalBio'), h.has('costalVerde_sl28'), h.has('costalSupremo_sl28'), h.has('costalVerde_geisha'), h.has('costalCofer')]).toEqual([true, false, true, true, false, true, true, true, false, false]);
    const s = hace(sierra);
    for (const t of Object.keys(PRECIO)) expect(s.has(t), t).toBe(true);
    expect(aprendido(huila)).toHaveLength(11); expect(aprendido(sierra)).toHaveLength(16); expect(RECIBO.minimo).toBeGreaterThan(0); expect(EDIFICIOS.camas).toBeDefined();
  });
  it('si cualquiera de sus salidas se llena, la máquina para', () => {
    for (const [t, entra, cafe, resto] of [['despulpadora', 'cereza', 'baba', 'pulpa'], ['trilladora', 'seco', 'verde', 'cisco'], ['zaranda', 'verde', 'excelso', 'pasilla']] as const) for (const [saca, queda] of [[cafe, resto], [resto, cafe]] as const) {
      const m = new Mundo(Mapa.de('huila')); m.gratis = true; const e = m.construir(t, 40, 76) as Maquina;
      for (let i = 0; i < 6000; i++) { e.entrada[entra] = 20; e.salida[saca] = 0; m.paso(); }
      expect([e.estado, m.llenaDe(e)], `${t}: sale ${saca}`).toEqual(['salida-llena', queda]);
      e.salida[queda] = 0; m.paso(); expect(e.estado).toBe('trabajando');
    }
  });
  it('antes de tener bodega o compostera, la pulpa se bota y no tranca la primera línea', () => {
    const m = nueva(valle); m.monedas = 999; const e = m.construir('despulpadora', 33, 45) as Maquina, saca = () => { for (let i = 0; i < 6000; i++) { e.entrada.cereza = 20; e.salida.baba = 0; m.paso(); } };
    saca(); expect([e.estado, m.llenaDe(e)]).toEqual(['trabajando', null]);
    e.salida.pulpa = 6; expect(llenadoDe(e, (t) => m.seBota(t)).salida!.cantidad, 'lo que se bota no se ve lleno').toBe(e.salida.baba);
    expect(m.comprar('abono')).toBe(true); saca(); expect([e.estado, m.llenaDe(e)]).toEqual(['salida-llena', 'pulpa']);
  });
  it('con la bodega ya no se bota: la máquina para hasta que un brazo saque la pulpa', () => {
    const m = nueva(valle); m.monedas = 999; const e = m.construir('despulpadora', 33, 45) as Maquina, anda = () => { for (let i = 0; i < 6000; i++) { e.entrada.cereza = 20; e.salida.baba = 0; m.paso(); } };
    expect(m.comprar('bodega')).toBe(true); anda(); expect([e.estado, m.llenaDe(e)]).toEqual(['salida-llena', 'pulpa']);
    m.construir('brazo', 33, 47, 1); const b = m.construir('bodega', 32, 48) as unknown as { contenido: Record<string, number> }; expect(b).toBeTruthy(); anda();
    expect(m.llenaDe(e)).toBeNull(); expect(Object.keys(b.contenido)).toEqual(['pulpa']); expect(b.contenido.pulpa).toBeGreaterThan(20);
  });
  it('la compostera recibe cisco solo, y con pulpa hace premium', () => {
    const m = new Mundo(Mapa.de('huila')); m.gratis = true; const c = m.construir('compostera', 40, 76) as Maquina;
    c.entrada.cisco = 10; for (let i = 0; i < 900; i++) m.paso(); expect(c.salida).toEqual({ abono: 2 });
    c.entrada.cisco = 10; c.entrada.pulpa = 10; for (let i = 0; i < 100; i++) m.paso(); expect(c.receta.sale).toEqual({ abonoPremium: 4 });
  });
  it('en el Valle la plata inicial solo alcanza para el cafetal pequeño', () => {
    const m = nueva(valle), [chico, grande] = m.campos as [typeof m.campos[0], typeof m.campos[0]];
    expect([m.costoSiembra(chico, 'castillo'), m.sembrar(grande, 'castillo'), m.sembrar(chico, 'castillo'), m.sembrar(grande, 'castillo'), m.monedas]).toEqual([0, false, true, false, 85]);
    m.monedas = 150; expect(m.sembrar(grande, 'castillo')).toBe(true); expect(m.monedas).toBe(0); m.demoler(grande.x, grande.y, true); expect(m.monedas).toBe(150);
  });
  it('el Valle se completa desde cero, sin trampas y en un rato', () => {
    const m = nueva(valle), linea: [string, number][] = [], y = 45;
    const pon = (t: TipoEdificio, x: number, j: number, d?: Dir) => () => !!m.construir(t, x, j, d) || (/^Te falta/.test(m.impedimento(t, x, j) ?? 'Te falta') ? false : expect.fail(`${t} ${x},${j}: ${m.impedimento(t, x, j)}`));
    const quita = (x: number, j: number) => () => m.demoler(x, j);
    const cruza = (x: number, d: Dir) => [pon('puente', x, 50, d), pon('puente', x, 51, d)];
    const pasos: (() => boolean)[] = [
      () => m.sembrar(m.campos[0]!, 'castillo'), pon('recibo', 30, y), pon('casa', 30, 47), pon('brazo', 32, y, 0),
      // De una al café lavado: nada de lo que se arma hay que quitarlo.
      pon('despulpadora', 33, y), pon('brazo', 35, y, 0), pon('tanque', 36, y), pon('brazo', 38, y, 0), pon('lavadora', 39, y), pon('brazo', 41, y, 0), pon('ensacadora', 42, y), pon('brazo', 42, 47, 1), pon('banda', 42, 48, 1), pon('brazo', 41, 48, 2), pon('muelle', 38, 47),
      () => (m.vendido.costalHumedo ?? 0) >= 1, () => { expect(t / 1200, 'la primera venta no se hace esperar').toBeLessThan(8); return true; },
      pon('casa', 27, 47),
      // El Samán queda al otro lado de la quebrada: su cereza vuelve por un puente.
      () => m.sembrar(m.campos[1]!, 'castillo'), pon('recibo', 37, 53), () => m.comprar('cruces'), () => m.comprar('puente'), pon('casa', 37, 55), pon('brazo', 37, 52, 3), ...cruza(37, 3), pon('banda', 37, 49, 3), ...[37, 36, 35, 34].map((x) => pon('banda', x, 48, 2)), pon('brazo', 34, 47, 3),
      pon('casa', 39, 57),
      // Y la pulpa cruza hacia allá hecha abono.
      () => m.comprar('abono'), pon('brazo', 33, 47, 1), pon('compostera', 32, 48), pon('brazo', 34, 49, 0), pon('banda', 35, 49, 1), ...cruza(35, 1), pon('brazo', 35, 52, 1),
      () => m.comprar('secado'), () => m.monedas >= 60,
      quita(42, y), quita(42, 48), pon('marquesina', 42, 44), pon('ensacadora', 42, 48),
    ];
    let t = 0;
    for (const paso of pasos) { while (!paso()) { m.paso(); if (++t > 20 * 60 * 90) expect.fail(`trancado en el paso ${linea.length} con ${m.monedas}, ${[...m.entidades.values()].map((e) => e.tipo + e.x + "," + e.y + ("estado" in e ? e.estado : ""))} ${JSON.stringify(linea.map((x) => x[1]))}`); } linea.push([paso.toString().slice(0, 40), Math.round(t / 1200)]); }
    while (!valle.metas.every((x) => x.lleva(m) >= x.total)) { m.paso(); if (++t > 20 * 60 * 90) expect.fail(`no termina ${Math.round(t / 1200)} ${JSON.stringify(linea.map((x) => x[1]))} $: ${m.monedas} ${[...m.entidades.values()].map((e) => e.tipo + ("estado" in e ? e.estado : ""))}: ${valle.metas.map((x) => x.lleva(m))} ${JSON.stringify(m.producido)}`); }
    console.log('minutos', t / 1200, JSON.stringify(linea.map((x) => x[1])), m.monedas);
    expect(t / 1200).toBeLessThan(80);
  });
});
