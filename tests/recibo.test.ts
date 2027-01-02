import { describe, expect, it } from 'vitest';
import { MATA } from '../src/data/catalogo';
import { cargar, guardar } from '../src/save/partida';
import { camposCerca, filtroRecibo, variedadesCerca } from '../src/sim/campos';
import { Mapa } from '../src/sim/mapa';
import { Mundo, type Recibo } from '../src/sim/mundo';

function montar() {
  const m = new Mundo(Mapa.de('huila')); m.monedas = 99999;
  const r = m.construir('recibo', 36, 77) as Recibo; m.construir('casa', 33, 77);
  const cs = camposCerca(m, r);
  expect(cs.length).toBeGreaterThanOrEqual(3);
  m.sembrar(cs[0]!, 'castillo'); m.sembrar(cs[1]!, 'sl28'); m.sembrar(cs[2]!, 'caturra');
  for (const c of cs) { c.edad = MATA.crece + 5; c.matas = c.matas.map(() => 1); c.roya = 0; }
  return { m, r, cs };
}

describe('el Recibo y las variedades', () => {
  it('corta solo lo escogido y deja quietas las otras variedades', () => {
    const { m, r, cs } = montar();
    expect(variedadesCerca(m, r)).toEqual(['castillo', 'caturra', 'sl28']);
    m.historial.abrir(); m.recibeVariedades(r, ['sl28']); m.historial.cerrar();
    expect(filtroRecibo(m, r)).toEqual(new Set(['sl28']));
    for (let i = 0; i < 5000; i++) m.paso();
    expect(Object.keys(r.salida)).toEqual(['cereza_sl28']);
    expect(r.salida.cereza_sl28!).toBeGreaterThan(0);
    expect([cs[0]!.cogido, cs[2]!.cogido]).toEqual([0, 0]);
    expect(cs[1]!.cogido).toBeGreaterThan(0);
  });
  it('si la variedad escogida se acaba, se acomoda y corta lo que hay', () => {
    const { m, r, cs } = montar();
    m.recibeVariedades(r, ['sl28']);
    expect(filtroRecibo(m, r)).toEqual(new Set(['sl28']));
    m.sembrar(cs[1]!, 'castillo'); cs[1]!.edad = MATA.crece + 5; cs[1]!.matas = cs[1]!.matas.map(() => 1);
    expect(variedadesCerca(m, r)).not.toContain('sl28');
    expect(filtroRecibo(m, r)).toBeNull();
  });
  it('se deshace, se rehace y se guarda con la partida', () => {
    const { m, r } = montar();
    m.historial.abrir(); m.recibeVariedades(r, ['castillo']); m.historial.cerrar();
    expect(r.recibe).toEqual(['castillo']);
    m.historial.deshacer(); expect(r.recibe).toBeUndefined();
    m.historial.rehacer(); expect(r.recibe).toEqual(['castillo']);
    const n = new Mundo(Mapa.de('huila')); expect(cargar(n, guardar(m, Mapa.de('huila')))).toBe(true);
    expect([...n.recibos][0]!.recibe).toEqual(['castillo']);
  });
  it('las partidas viejas sin filtro cortan todas las variedades', () => {
    const { m } = montar(); const d = JSON.parse(guardar(m, Mapa.de('huila')));
    for (const e of d.edificios) delete e.recibe;
    const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true);
    const r = [...n.recibos][0]!; expect(r.recibe).toBeUndefined(); expect(filtroRecibo(n, r)).toBeNull();
  });
});
