import { describe, expect, it } from 'vitest';
import { TAMANO_DE, cajaDe, chocan, COSAS, cosasPara, CUARTOS, encanto, esMascota, fijosDe, gastado, hitosDe, MUESTRA_MEJORA, PRECIO_PINTURA, puestasEn, TAMANOS, topeCasa, type Cuarto, type IdCosa, type IdPuesto } from '../src/data/casa';
import { FINCA, type IdFinca } from '../src/data/finca';
import { topeFinca, NIVELES } from '../src/data/niveles';
import { casaEnMapa, fachada, fondo, mueble } from '../src/render/casona';
import { cargar, guardar } from '../src/save/partida';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

type N = typeof NIVELES[number];
const [valle, , huila, sierra] = NIVELES as unknown as [N, N, N, N];
const nueva = (n = valle, plata = 1_000_000, orgullo = 10_000) => { const m = new Mundo(Mapa.de(n.region), n); m.estrenar(n); m.monedas = plata; m.casa.regalo = orgullo; return m; };
const FINCAS = Object.keys(FINCA) as IdFinca[], TODOS = Object.keys(CUARTOS) as Cuarto[];
/** Compra absolutamente todo lo que hay en la finca. */
const llenar = (m: Mundo) => { while (m.ampliarCasa()); for (const id of cosasPara(m.nivel)) expect(m.comprarCosa(id), id).toBe(true); for (const id of FINCAS) while (m.mejorarFinca(id)); for (let k = 0; k < 4; k++) m.pintar(k); };
/** Las parejas que se tapan en toda la casa. */
const choques = (m: Mundo) => TODOS.flatMap((c) => {
  const p = puestasEn(m.casa, m.finca, c).map((q) => ({ id: q.id as string, c: cajaDe(q.id, q.x, q.y) })), f = fijosDe(c, m.mapa.region).map((q, i) => ({ id: `fijo${i}`, c: q }));
  return p.flatMap((a, i) => [...p.slice(i + 1), ...f].filter((b) => chocan(a.c, b.c)).map((b) => `${c}: ${a.id} con ${b.id}`));
});

describe('la casa principal', () => {
  it('con todo comprado nada se tapa, en ninguna finca', () => {
    for (const n of NIVELES) { const m = nueva(n); llenar(m); expect(choques(m), n.id).toEqual([]); for (const id of cosasPara(n)) expect(m.casa.cosas[id], id).toEqual({ x: COSAS[id].x, y: COSAS[id].y }); }
  });
  it('tampoco al mover las cosas a la loca, ni al comprar con todo ya movido', () => {
    let s = 7; const azar = (n: number) => (s = (s * 16807) % 2147483647) % n;
    for (const n of NIVELES) {
      const m = nueva(n); while (m.ampliarCasa()); const compras = [...cosasPara(n).map((id) => () => m.comprarCosa(id)), ...FINCAS.flatMap((id) => FINCA[id].precios.map(() => () => m.mejorarFinca(id)))].sort(() => azar(3) - 1);
      for (const c of compras) { c(); for (let k = 0; k < 3; k++) { const hay = TODOS.flatMap((q) => puestasEn(m.casa, m.finca, q)); if (hay.length) m.correrCosa(hay[azar(hay.length)]!.id, azar(480), azar(400)); } expect(choques(m), n.id).toEqual([]); }
      expect(TODOS.flatMap((q) => puestasEn(m.casa, m.finca, q))).toHaveLength(cosasPara(n).filter((id) => !esMascota(id)).length + FINCAS.reduce((a, id) => a + topeFinca(n, id), 0));
    }
  });
  it('soltar una cosa sobre otra la deja al lado, y guardar y sacar no cuesta', () => {
    const m = nueva(); m.comprarCosa('materas'); m.comprarCosa('banca'); const antes = m.orgullo, a = m.casa.cosas.materas!;
    expect(m.correrCosa('banca', a.x, a.y)).toBe(true); expect(m.casa.cosas.banca).not.toEqual(a); expect(choques(m)).toEqual([]);
    m.guardarCosa('materas', true); m.correrCosa('banca', a.x, a.y); expect(m.casa.cosas.banca).toMatchObject({ x: a.x, y: a.y }); m.guardarCosa('materas', false); expect(choques(m)).toEqual([]); expect(m.orgullo).toBe(antes);
    m.correrCosa('willys', 100, 300); expect(m.casa.cosas.willys).toBeUndefined();
  });
  it('por fuera solo se gasta orgullo, y por dentro solo monedas', () => {
    const m = nueva(huila, 50_000, 500); m.ampliarCasa(); m.comprarCosa('farol'); m.pintar(1); expect([m.monedas, m.orgullo]).toEqual([50_000, 500 - 20 - 12 - 5]);
    m.pintar(0); m.pintar(1); expect(m.orgullo).toBe(463); m.mejorarFinca('almuerzo'); expect([m.monedas, m.orgullo]).toEqual([49_700, 463]);
    const pobre = nueva(huila, 50_000, 4); expect([pobre.ampliarCasa(), pobre.comprarCosa('materas'), pobre.pintar(1), pobre.mejorarFinca('luna'), pobre.mejorarFinca('almuerzo')]).toEqual([false, false, false, false, true]);
  });
  it('adentro solo hay mejoras que cambian la finca, y los cuartos se abren al ampliar la casa', () => {
    for (const c of TODOS.filter((q) => q !== 'afuera')) expect(FINCAS.some((f) => MUESTRA_MEJORA[f].cuarto === c), c).toBe(true);
    for (const id of FINCAS) { expect(MUESTRA_MEJORA[id].cuarto).not.toBe('afuera'); expect(MUESTRA_MEJORA[id].sitios, id).toHaveLength(FINCA[id].precios.length); }
    const m = nueva(sierra), hay = () => FINCAS.filter((id) => m.cuartoAbierto(id)); expect(hay()).toEqual(['almuerzo']); expect(m.mejorarFinca('fama')).toBe(false);
    const van = [1]; while (m.ampliarCasa()) van.push(hay().length); expect(van).toEqual([1, 4, 7, 8, 8]);
    for (const id of FINCAS) while (m.mejorarFinca(id)); expect(puestasEn(m.casa, m.finca, 'sala')).toHaveLength(5);
    // Cada finca alcanza a abrir todo lo que vende, y lo ya comprado no se cierra.
    for (const n of NIVELES) for (const id of FINCAS) if (topeFinca(n, id)) expect(TAMANO_DE[MUESTRA_MEJORA[id].cuarto], `${n.id} ${id}`).toBeLessThanOrEqual(topeCasa(n));
    const v = nueva(sierra); v.finca.fama = 1; expect(v.mejorarFinca('fama')).toBe(true);
  });
  it('el orgullo de cada finca alcanza para todo lo de afuera, sin que sobre desde el comienzo', () => {
    for (const n of NIVELES) {
      const m = nueva(n); llenar(m); const cuesta = gastado(m.casa), da = hitosDe(n).reduce((a, h) => a + h.vale, 0), sinVentas = hitosDe(n).filter((h) => !h.id.startsWith('vende')).reduce((a, h) => a + h.vale, 0);
      expect(da, n.id).toBeGreaterThanOrEqual(cuesta); expect(sinVentas, n.id).toBeGreaterThan(cuesta * 0.6); expect(da, n.id).toBeLessThan(cuesta * 1.4);
      const cero = new Mundo(Mapa.de(n.region), n); cero.estrenar(n); cero.revisarLogros(); expect(cero.orgullo, n.id).toBe(0);
    }
    const libre = hitosDe(null).reduce((a, h) => a + h.vale, 0), todo = TAMANOS.reduce((a, t) => a + t.precio, 0) + PRECIO_PINTURA.reduce((a, n) => a + n, 0) + cosasPara(null).reduce((a, id) => a + COSAS[id].precio, 0); expect(libre).toBeGreaterThanOrEqual(todo);
  });
  it('las mascotas son de lo último, andan sueltas, y quien ya tenía el perro no queda debiendo', () => {
    for (const n of NIVELES) expect(cosasPara(n).filter(esMascota)).toEqual(['gallo', 'mula', 'gato', 'perro'].slice(0, NIVELES.indexOf(n) + 1));
    // La que se estrena en cada finca es lo más caro de su patio.
    for (const n of NIVELES) { const hay = cosasPara(n), suya = hay.filter(esMascota).at(-1)!; expect(hay.filter((id) => id !== suya && COSAS[id].precio >= COSAS[suya].precio), n.id).toEqual([]); }
    const m = nueva(sierra); m.comprarCosa('perro'); m.comprarCosa('gato'); expect(puestasEn(m.casa, m.finca, 'afuera', true)).toEqual([]); expect(m.correrCosa('gato', 200, 300)).toBe(false);
    const c = new Mundo(Mapa.de('sierra'), sierra); cargar(c, guardar(m, Mapa.de('sierra'))); expect(Object.keys(c.casa.cosas)).toEqual(['perro', 'gato']); expect(c.orgullo).toBe(m.orgullo);
    const v = nueva(valle, 100, 12); v.casa.cosas.perro = { x: 180, y: 372 }; const d = JSON.parse(guardar(v, Mapa.de('valle'))); delete d.mascotas;
    const w = new Mundo(Mapa.de('valle'), valle); cargar(w, JSON.stringify(d)); expect(w.orgullo).toBe(0); expect(w.casa.cosas.perro).toBeTruthy(); const z = new Mundo(Mapa.de('valle'), valle); cargar(z, guardar(w, Mapa.de('valle'))); expect(z.orgullo).toBe(0);
  });
  it('el perro cuesta más que el gato, y a quien lo compró a 50 no se le cobra la diferencia', () => {
    expect(COSAS.perro.precio).toBeGreaterThan(COSAS.gato.precio);
    const m = nueva(sierra); m.casa.regalo = 50; m.casa.cosas.perro = { x: 180, y: 372 }; const d = JSON.parse(guardar(m, Mapa.de('sierra'))); delete d.perro90;
    const c = new Mundo(Mapa.de('sierra'), sierra); cargar(c, JSON.stringify(d)); expect(c.orgullo).toBe(0); const z = new Mundo(Mapa.de('sierra'), sierra); cargar(z, guardar(c, Mapa.de('sierra'))); expect(z.orgullo).toBe(0);
  });
  it('cada finca tiene la bandera de su departamento, y cada una cuesta más', () => {
    const b = NIVELES.map((n) => cosasPara(n).filter((id) => /^bandera[A-Z]/.test(id))); expect(b).toEqual([['banderaValle'], ['banderaCauca'], ['banderaHuila'], ['banderaMagdalena']]);
    const precios = b.map(([id]) => COSAS[id!].precio); expect(precios).toEqual([...precios].sort((x, y) => x - y)); expect(new Set(precios).size).toBe(4);
    expect(nueva(huila).comprarCosa('banderaValle')).toBe(false);
  });
  it('un logro da orgullo una sola vez y no se pierde', () => {
    const m = nueva(valle, 1000, 0); m.comprar('bodega'); m.revisarLogros(); const o = m.orgullo; expect(o).toBe(3); m.revisarLogros(); expect(m.orgullo).toBe(o);
    m.vendido.costalCereza = 5; m.vendido.abono = 500; m.revisarLogros(); expect(m.orgullo).toBe(o + 4); m.vendido.costalCereza = 0; m.revisarLogros(); expect(m.orgullo).toBe(o + 4);
  });
  it('se guarda con la partida, y lo que no exista se ignora', () => {
    const m = nueva(huila); m.ampliarCasa(); m.comprarCosa('willys'); m.correrCosa('willys', 300, 380); m.pintar(1); m.mejorarFinca('fama'); m.guardarCosa('fama-1', true); m.revisarLogros();
    const d = JSON.parse(guardar(m, Mapa.de('huila'))); d.casa.cosas.trono = { x: 1, y: 1 };
    const c = new Mundo(Mapa.de('huila'), huila); expect(cargar(c, JSON.stringify(d))).toBe(true); expect(c.casa).toEqual(m.casa); expect(c.orgullo).toBe(m.orgullo);
    delete d.casa; const vieja = new Mundo(Mapa.de('huila'), huila); expect(cargar(vieja, JSON.stringify(d))).toBe(true); expect(vieja.casa.tamano).toBe(0);
  });
  it('una casa comprada con monedas las devuelve, conserva lo de afuera y no queda debiendo orgullo', () => {
    const m = nueva(huila, 100, 0), d = JSON.parse(guardar(m, Mapa.de('huila')));
    d.casa = { tamano: 2, pintura: 1, piso: 2, tiene: ['pintura-1', 'piso-2'], cosas: { perro: { x: 200, y: 250 }, sofa: { x: 1, y: 1 }, naranjo: { x: 74, y: 236 }, 'almuerzo-1': { x: 30, y: 200 } } }; d.finca = { almuerzo: 1 };
    const c = new Mundo(Mapa.de('huila'), huila); expect(cargar(c, JSON.stringify(d))).toBe(true);
    expect(c.monedas).toBe(100 + 150 + 1200 + 40 + 150 + 60 + 160 + 700); expect(c.casa).toMatchObject({ tamano: 2, pintura: 1, tiene: [1] }); expect(Object.keys(c.casa.cosas).sort()).toEqual(['naranjo', 'perro']);
    expect(c.orgullo).toBe(0); expect(c.finca.almuerzo).toBe(1); expect(choques(c)).toEqual([]);
    const otra = new Mundo(Mapa.de('huila'), huila); cargar(otra, guardar(c, Mapa.de('huila'))); expect(otra.monedas).toBe(c.monedas);
  });
  it('cada cosa tiene su dibujo, y las tres arquitecturas son distintas', () => {
    const ids = [...Object.keys(COSAS) as IdCosa[], ...FINCAS.flatMap((f) => FINCA[f].precios.map((_, i) => `${f}-${i + 1}`))] as IdPuesto[];
    for (const id of ids) expect(mueble(id), id).not.toMatch(/undefined|NaN/);
    for (let t = 0; t < 5; t++) expect(new Set(['cauca', 'huila', 'sierra'].map((r) => fachada(r as 'cauca', t, 1))).size).toBe(3);
    const m = nueva(sierra); llenar(m); for (const c of TODOS) expect(fondo('sierra', c, m.casa).replace(/data:[^"]+/g, '')).not.toMatch(/undefined|NaN/); expect(casaEnMapa('huila', m.casa)).not.toMatch(/undefined|NaN/);
  });
  it('la casa queda de postal cuando tiene todo lo de afuera', () => {
    expect(NIVELES.map(topeCasa)).toEqual([1, 2, 3, 4]); const m = nueva(); expect(encanto(m.casa, valle)).toMatchObject({ tiene: 0, puesto: 0 }); llenar(m); expect(encanto(m.casa, valle).puesto).toBe(4);
  });
});
