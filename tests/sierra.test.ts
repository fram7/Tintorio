import { describe, expect, it } from 'vitest';
import { POZO, COMPRADORES, RECETAS, precioCon, type IdComprador } from '../src/data/catalogo';
import { NIVELES } from '../src/data/niveles';
import { camposAlOtroLado, camposCerca } from '../src/sim/campos';
import { Mapa, Suelo, type Region } from '../src/sim/mapa';
import { cargar, guardar } from '../src/save/partida';
import { esBanda, LARGO, Mundo, SEPARACION, type Banda } from '../src/sim/mundo';

const nuevo = (r: Region) => { const m = new Mundo(Mapa.de(r)); m.gratis = true; for (const x of ['cruces', 'garrucha', 'trilla', 'seleccion', 'tostado'] as const) m.mejoras.add(x); return m; };
const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
const suelo = (m: Mundo, x: number, y: number) => m.mapa.suelo[m.mapa.indice(x, y)];
/** Primer sitio donde una fila de `largo` casillas empieza y acaba en tierra libre y cruza lo que se pide. */
function cruce(m: Mundo, que: Suelo, largo: number) {
  for (let y = 4; y < m.mapa.alto - 4; y++) for (let x = 4; x < m.mapa.ancho - largo - 4; x++) {
    const fila = Array.from({ length: largo }, (_, i) => suelo(m, x + i, y));
    if (fila.includes(que) && [x - 1, x, x + largo - 1, x + largo].every((i) => !m.impedimento('banda', i, y))) return { x, y };
  }
  throw new Error('No hay cruce');
}

describe('caminos, agua y barrancos', () => {
  it('sobre el agua va puente, por el camino pasa solo la banda y el barranco no se cruza así', () => {
    const m = nuevo('cauca'); m.gratis = false; m.monedas = 999; const busca = (s: Suelo) => { const k = m.mapa.suelo.findIndex((v, i) => v === s && !m.mapa.arbol[i] && !m.mapa.zona[i] && i % m.mapa.ancho > 5); return [k % m.mapa.ancho, Math.floor(k / m.mapa.ancho)] as const; };
    const [ax, ay] = busca(Suelo.Agua), [cx, cy] = busca(Suelo.Camino); expect(m.impedimento('banda', ax, ay)).toBeTruthy(); expect(m.impedimento('puente', ax, ay)).toBeNull();
    expect(m.impedimento('banda', cx, cy)).toBeNull(); expect(m.impedimento('brazo', cx, cy)).toBeTruthy(); expect(m.impedimento('puente', cx, cy)).toBeTruthy();
    const [x, y] = busca(Suelo.Barranco); expect([m.impedimento('banda', x, y), m.impedimento('puente', x, y)].every(Boolean)).toBe(true);
  });
  it('puente y subterránea van como la banda, suben con toda la línea y cada uno paga lo suyo', () => {
    const m = nuevo('sierra'); m.mejoras.add('puente'); const { x, y } = cruce(m, Suelo.Agua, 7), pon = (i: number, boca?: 'entra' | 'sale') => m.construir(boca ? 'subterraneo' : suelo(m, i, y) === Suelo.Agua ? 'puente' : 'banda', i, y, 0, boca)!;
    const fila = Array.from({ length: 7 }, (_, i) => pon(x + i)), puentes = fila.filter((e) => e.tipo === 'puente'); expect(puentes.length).toBeGreaterThan(0);
    const mide = () => { const a = fila[0] as Banda, z = fila.at(-1) as Banda; let n = 0; const paso = () => { if (!a.objetos.length || a.objetos.at(-1)!.pos >= SEPARACION) a.objetos.push({ tipo: 'cereza', pos: 0, desde: a.dir, tick: 0, avance: 0 }); m.paso(); if (z.objetos[0] && z.objetos[0].pos >= LARGO / 2) { z.objetos.shift(); return 1; } return 0; }; for (let i = 0; i < 1200; i++) paso(); for (let i = 0; i < 1200; i++) n += paso(); return n; };
    expect(mide()).toBeGreaterThan(27); expect(mide()).toBeLessThan(33);
    const todas = m.suben(fila[0]!, 'paso', true); expect(new Set(todas)).toEqual(new Set(fila)); expect(m.suben(puentes[0]!, 'paso', true)).toHaveLength(7); m.gratis = false; m.monedas = 5000;
    const antes = m.monedas; for (const e of todas) m.mejorar(e, 'paso'); expect(antes - m.monedas).toBe(puentes.length * 12 + (7 - puentes.length)); expect(mide()).toBeGreaterThan(57);
  });
  it('las dos bocas de una subterránea suben juntas, y las de partidas viejas no se vuelven lentas ni devuelven de más', () => {
    const m = nuevo('sierra'); let a: Banda | null = null, b: Banda | null = null;
    for (let y = 4; y < 100 && !b; y++) for (let x = 4; x < 100 && !b; x++) if ([0, 1, 2, 3, 4].every((i) => !m.impedimento('banda', x + i, y))) { a = m.construir('subterraneo', x, y, 0, 'entra') as Banda; b = m.construir('subterraneo', x + 4, y, 0, 'sale') as Banda; }
    m.paso(); expect(new Set(m.suben(a!, 'paso', false))).toEqual(new Set([a, b]));
    const d = JSON.parse(guardar(m, Mapa.de('sierra'))) as Record<string, unknown>, abre = () => { const n = new Mundo(Mapa.de('sierra')); expect(cargar(n, JSON.stringify(d))).toBe(true); return n.en(a!.x, a!.y)!; };
    expect(abre().nivel.paso).toBeUndefined(); delete d.tramos; expect(abre()).toMatchObject({ nivel: { paso: 2 }, invertido: 0, pagado: a!.pagado });
  });
  it('la garrucha lleva café por encima del barranco, y la subterránea no pasa', () => {
    const m = nuevo('cauca'), { x, y } = cruce(m, Suelo.Barranco, 12);
    expect(m.noCruza('garrucha', x, y, 0, 11)).toBeNull(); expect(m.noCruza('subterraneo', x, y, 0, 11)).toBeTruthy();
    const b = m.construir('banda', x - 1, y, 0)!, a = m.construir('garrucha', x, y, 0)!, z = m.construir('garrucha', x + 11, y, 0)!, fin = m.construir('banda', x + 12, y, 0)!; if (fin.tipo !== 'banda') throw 0;
    expect((a as { par: unknown }).par).toBe(z);
    if (b.tipo !== 'banda') throw 0; b.objetos.push({ tipo: 'cereza', pos: 5, desde: 0, avance: 0, tick: -1 });
    correr(m, 1200); expect(m.lleva(fin)).toEqual(['cereza']);
  });
  it('la garrucha dobla la velocidad en cada nivel, sube con todo el cable, y la de partidas viejas queda en el segundo', () => {
    const m = nuevo('huila'), i = m.mapa.suelo.findIndex((_, k) => { const x = k % m.mapa.ancho, y = Math.floor(k / m.mapa.ancho); return x > 4 && y > 4 && [0, 6].every((a) => !m.impedimento('garrucha', x + a, y)) && !m.impedimento('garrucha', x + 6, y + 6); }), x = i % m.mapa.ancho, y = Math.floor(i / m.mapa.ancho);
    const a = m.construir('garrucha', x, y, 0, 'entra') as Banda, p = m.construir('garrucha', x + 6, y, 0, 'sale', 1) as Banda, z = m.construir('garrucha', x + 6, y + 6, 1, 'sale') as Banda;
    const mide = () => { let n = 0; const paso = () => { if (!a.objetos.length || a.objetos.at(-1)!.pos >= SEPARACION) a.objetos.push({ tipo: 'cereza', pos: 0, desde: 0, tick: 0, avance: 0 }); m.paso(); if (z.objetos[0] && z.objetos[0].pos >= LARGO / 2) { z.objetos.shift(); return 1; } return 0; }; for (let k = 0; k < 3000; k++) paso(); for (let k = 0; k < 1200; k++) n += paso(); return n; };
    m.gratis = false; m.monedas = 5000;
    for (const [van, cuesta] of [[30, 60], [60, 180], [120, 0]] as const) {
      const n = mide(); expect(n).toBeGreaterThan(van * 0.93); expect(n).toBeLessThan(van * 1.07);
      const suben = m.suben(z, 'paso', false), antes = m.monedas; expect(new Set(suben)).toEqual(new Set([a, p, z])); for (const e of suben) m.mejorar(e, 'paso'); expect(antes - m.monedas).toBe(cuesta);
    }
    const v = nuevo('huila'); v.construir('garrucha', x, y, 0, 'entra'); const d = JSON.parse(guardar(v, Mapa.de('huila'))) as Record<string, unknown>, abre = () => { const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true); return n.en(x, y)!; };
    expect(abre().nivel.paso).toBeUndefined(); delete d.cables; expect(abre()).toMatchObject({ nivel: { paso: 1 }, invertido: 0 });
  });
  it('el cable se cobra por distancia, el precio avisado es el que se cobra, y al quitar vuelve todo', () => {
    const m = nuevo('huila'); m.gratis = false; m.monedas = 5000; const i = m.mapa.suelo.findIndex((_, k) => { const x = k % m.mapa.ancho, y = Math.floor(k / m.mapa.ancho); return x > 4 && y > 4 && x < 70 && [[0, 0], [5, 0], [10, 0], [10, 6]].every(([a, b]) => !m.impedimento('garrucha', x + a!, y + b!, true)); }), x = i % m.mapa.ancho, y = Math.floor(i / m.mapa.ancho);
    const L = [{ x, y, dir: 0, boca: 'entra' }, { x: x + 10, y, dir: 0, boca: 'sale', sigue: 1 }, { x: x + 10, y: y + 6, dir: 1, boca: 'sale' }] as const, pon = (p: { x: number; y: number; dir: 0 | 1; boca: 'entra' | 'sale'; sigue?: 0 | 1 }) => m.construir('garrucha', p.x, p.y, p.dir, p.boca, p.sigue ?? null) as Banda;
    expect(m.costoDe('garrucha', L)).toEqual([40, 100, 152]);
    m.historial.abrir(); L.forEach(pon); m.historial.cerrar(); expect(m.monedas).toBe(5000 - 152); expect(m.costoDe('garrucha', L)).toEqual([0, 0, 0]);
    L.forEach(pon); expect(m.monedas).toBe(5000 - 152); m.mejorar(m.en(x, y)!, 'paso'); L.forEach(pon); expect([m.en(x, y)!.nivel.paso, m.monedas]).toEqual([1, 5000 - 172]);
    // Quitar la primera devuelve también el cable que pagó la otra, y volver a ponerla cuesta lo mismo.
    m.historial.abrir(); m.demoler(x, y); m.historial.cerrar(); expect(m.monedas).toBe(5000 - 92); m.historial.deshacer(); expect([m.monedas, (m.en(x + 10, y) as Banda).hilo]).toEqual([5000 - 172, 10]); m.historial.rehacer(); pon(L[0]); expect(m.monedas).toBe(5000 - 152);
    for (const p of [L[1], L[0], L[2]]) m.demoler(p.x, p.y); expect(m.monedas).toBe(5000);
    // Sin plata para el cable no se pone, y en borrador se cobra igual al comprar.
    pon(L[0]); m.monedas = 59; expect(pon(L[1])).toBeNull(); m.planos.poner({ tipo: 'garrucha', ...L[1] }); expect(m.planos.comprarTodo()).toBe(0); expect(m.planos.lista).toHaveLength(1); m.monedas = 60; expect(m.planos.comprarTodo()).toBe(1); expect(m.monedas).toBe(0);
    const c = new Mundo(Mapa.de('huila')); expect(cargar(c, guardar(m, Mapa.de('huila')))).toBe(true); c.demoler(x, y); c.demoler(x + 10, y); expect(c.monedas).toBe(100);
  });
  it('una garrucha le pasa el café a otra y arma la L, y se le puede sumar café en la esquina', () => {
    const m = nuevo('cauca'), sirve = (x: number, y: number) => [[-1, 0], [0, 0], [8, 0], [8, -1], [8, 7], [8, 8]].every(([a, b]) => !m.impedimento('garrucha', x + a!, y + b!)), i = m.mapa.suelo.findIndex((_, k) => sirve(k % m.mapa.ancho, Math.floor(k / m.mapa.ancho))), x = i % m.mapa.ancho, y = Math.floor(i / m.mapa.ancho);
    const b = m.construir('banda', x - 1, y, 0)!; m.construir('garrucha', x, y, 0, 'entra'); const p = m.construir('garrucha', x + 8, y, 0, 'sale', 1)!, z = m.construir('garrucha', x + 8, y + 7, 1, 'sale')!, fin = m.construir('banda', x + 8, y + 8, 1)!, arrima = m.construir('banda', x + 8, y - 1, 1)!;
    if (!esBanda(b) || !esBanda(p) || !esBanda(z) || !esBanda(fin) || !esBanda(arrima)) throw 0;
    expect([p.otra, z.par, p.entradas.length]).toEqual([z, p, 2]);
    b.objetos.push({ tipo: 'cereza', pos: 5, desde: 0, avance: 0, tick: -1 }); arrima.objetos.push({ tipo: 'pulpa', pos: 5, desde: 1, avance: 0, tick: -1 });
    correr(m, 1800); expect(m.lleva(fin).sort()).toEqual(['cereza', 'pulpa']);
    const texto = guardar(m, Mapa.de('cauca')), c = nuevo('cauca'); expect(cargar(c, texto)).toBe(true); const q = c.en(x + 8, y)!; expect(esBanda(q) && q.otra).toBe(c.en(x + 8, y + 7));
    // Sin la última torre, la de la esquina entrega ahí mismo, y nada se pierde.
    m.historial.abrir(); m.demoler(x + 8, y + 7); m.historial.cerrar(); expect([p.otra, p.largo]).toEqual([null, LARGO]); m.historial.deshacer(); expect(p.otra).toBe(m.en(x + 8, y + 7));
  });
  it('la gente no cruza: el campo del otro lado pide su propio Recibo', () => {
    const m = nuevo('cauca'); let visto = 0;
    for (let y = 2; y < m.mapa.alto - 3; y += 3) for (let x = 2; x < m.mapa.ancho - 3; x += 3) for (const c of camposAlOtroLado(m, { x, y })) { visto++; expect(camposCerca(m, { x, y })).not.toContain(c); }
    expect(visto).toBeGreaterThan(0);
  });
});

describe('selección, tueste y pozo', () => {
  it('dos zarandas seguidas dan supremo, y el tostador lo tuesta', () => {
    const m = nuevo('sierra'), x = 48, y = 57;
    const z = m.construir('zaranda', x, y)!; m.construir('brazo', x + 2, y, 0); const w = m.construir('zaranda', x + 3, y)!; m.construir('brazo', x + 5, y, 0); const t = m.construir('tostador', x + 6, y)!; m.construir('brazo', x + 8, y, 0); const b = m.construir('bodega', x + 9, y)!;
    expect([z, w, t, b].every(Boolean)).toBe(true); if (!('entrada' in z)) throw 0;
    for (let i = 0; i < 40; i++) { z.entrada.verde = 40; correr(m, 100); }
    expect(m.producido.excelso).toBeGreaterThan(0); expect(m.producido.supremo).toBeGreaterThan(0); expect(m.producido.tostado).toBeGreaterThan(0);
  });
  it('cada paso paga más por la misma cereza', () => {
    const vale = [['costalVerde', 18.75, 35], ['costalExcelso', 15, 35], ['costalSupremo', 12, 35], ['cajaTostado', 9.6, 20]] as const, plata = vale.map(([t, kg, pesa]) => Math.max(...(Object.keys(COMPRADORES) as IdComprador[]).map((c) => precioCon(c, t))) * kg / pesa);
    expect(plata).toEqual([...plata].sort((a, b) => a - b)); expect(plata[0]).toBeGreaterThan(0);
  });
  it('tostar un selecto o un cofermentado paga más que venderlo verde, en todas las variedades', () => {
    const mejor = (t: Parameters<typeof precioCon>[1]) => Math.max(...(Object.keys(COMPRADORES) as IdComprador[]).map((c) => precioCon(c, t)));
    for (const [verde, caja] of [['costalSelHoney', 'cajaHoney'], ['costalSelNatural', 'cajaNatural'], ['costalSelBio', 'cajaBio'], ['costalCofer', 'cajaCofer']] as const) for (const v of ['', '_caturra', '_sl28', '_geisha'] as const) {
      const sube = mejor(`${caja}${v}`) / 20 * 0.8 / (mejor(`${verde}${v}`) / 35); expect(sube, caja + v).toBeGreaterThan(1.15); expect(sube, caja + v).toBeLessThan(2.6);
    }
    for (const de of ['selHoney', 'selNatural', 'selBio', 'verdeCofer'] as const) expect(RECETAS.tostador.some((r) => r.entra[de])).toBe(true);
  });
  it('junto al pozo se fermenta más rápido', () => {
    const m = nuevo('sierra'), p = m.mapa.pozos[0]!; let cerca = 0;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (m.conPozo({ tipo: 'tanque', x: p.x + i, y: p.y + j })) cerca++;
    expect(cerca).toBeGreaterThan(0); expect(m.conPozo({ tipo: 'tanque', x: p.x + POZO.alcance + 12, y: p.y })).toBe(false); expect(m.conPozo({ tipo: 'trilladora', x: p.x + 2, y: p.y })).toBe(false);
    expect(RECETAS.zaranda.length).toBeGreaterThan(3);
  });
});

it('la Sierra es la cuarta finca y sus metas empiezan en cero', () => {
  expect(NIVELES.map((n) => n.id)).toEqual(['valle', 'cauca', 'huila', 'sierra']);
  const m = new Mundo(Mapa.de('sierra')); for (const meta of NIVELES[3]!.metas) expect(meta.lleva(m)).toBeLessThan(meta.total ?? 1);
});
