import { describe, expect, it } from 'vitest';
import { NIVELES } from '../src/data/niveles';
import { ROYA } from '../src/data/catalogo';
import { Mapa } from '../src/sim/mapa';
import { Avisos } from '../src/sim/avisos';
import { armarMuestra } from '../src/sim/muestra';
import { Mundo, type Maquina, type Muelle } from '../src/sim/mundo';
import { Tips } from '../src/sim/tips';

const cauca = () => { const m = new Mundo(Mapa.de('cauca'), NIVELES[1]!); m.estrenar(NIVELES[1]!); m.gratis = true; for (const k of ['trilla', 'gancho'] as const) m.mejoras.add(k); return m; };
/** Una despulpadora que saca baba y pulpa a una banda que lleva a un tanque. */
const linea = (m: Mundo, saca: 'brazo' | 'gancho') => {
  const e = m.construir('despulpadora', 36, 60) as Maquina, b = m.construir(saca, 38, 60, 0)!; if (saca === 'gancho') (b as { filtro: unknown }).filtro = 'baba';
  for (let x = 39; x < 43; x++) m.construir('banda', x, 60, 0); m.construir('brazo', 43, 60, 0); m.construir('tanque', 44, 60);
  const t = new Tips(m); let hay = t.revisar();
  for (let i = 0; i < 9000 && !hay; i++) { e.entrada.cereza = 20; m.paso(); if (i % 20 === 0) hay = t.revisar(); }
  return { t, hay, b };
};
it('si un brazo tranca la banda con dos cosas, el abuelo muestra el gancho filtro, y una sola vez', () => {
  const { t, hay, b } = linea(cauca(), 'brazo'); expect(hay).toMatchObject({ id: 'gancho', pieza: 'gancho', x: b.x, y: b.y });
  t.dicho(hay!); expect(t.revisar()).toBeNull();
});
it('con el gancho filtro puesto no dice nada', () => expect(linea(cauca(), 'gancho').hay).toBeNull());
it('con roya y sin abono, dice que el abono la quita; ya abonado, se calla', () => {
  const m = cauca(); m.sembrar(m.campos[1]!, 'caturra'); const c = m.campos[1]!; expect(new Tips(m).revisar()).toBeNull();
  c.roya = ROYA.ticks * 0.3; expect(new Tips(m).revisar()).toMatchObject({ id: 'roya', pieza: 'compostera', x: c.x }); c.efecto = 100; expect(new Tips(m).revisar()).toBeNull();
});
describe('un brazo que lleva el café adonde no lo reciben', () => {
  const huila = () => { const m = new Mundo(Mapa.de('huila'), NIVELES[2]!); m.estrenar(NIVELES[2]!); m.gratis = true; for (const k of ['secado', 'trilla', 'honey', 'natural', 'camas', 'bio'] as const) m.mejoras.add(k); return m; };
  /** Un sitio libre para una máquina de dos, un brazo y otra de tres. */
  const sitio = (m: Mundo) => { for (let y = 5; y < m.mapa.alto - 5; y++) for (let x = 5; x < m.mapa.ancho - 12; x++) if (!m.impedimento('biorreactor', x, y) && !m.impedimento('brazo', x + 2, y) && !m.impedimento('camas', x + 3, y)) return { x, y }; throw new Error('no cabe'); };
  const busca = (m: Mundo, t: Tips, n = 400) => { for (let i = 0; i < n; i++) { m.paso(); if (i % 20 === 0) { const h = t.revisar(); if (h) return h; } } return null; };
  const con = (tipo: 'marquesina' | 'camas' | 'ensacadora') => { const m = huila(), { x, y } = sitio(m), e = m.construir('biorreactor', x, y) as Maquina; e.entrada.cereza = 20; m.construir('brazo', x + 2, y, 0); m.construir(tipo, x + 3, y); return { m, x, y, t: new Tips(m) }; };
  it('del biorreactor a la marquesina: dice que va en las camas africanas, y una sola vez', () => {
    const { m, t, x, y } = con('marquesina'), h = busca(m, t)!;
    expect(h).toMatchObject({ id: 'destino', pieza: 'camas', x: x + 2, y }); expect(h.dice).toBe('La marquesina no recibe cereza de biorreactor. Eso va en las camas africanas');
    t.dicho(h); expect(busca(m, t)).toBeNull();
  });
  it('directo a la ensacadora, también; a las camas africanas, no dice nada', () => { const a = con('ensacadora'); expect(busca(a.m, a.t)).toMatchObject({ pieza: 'camas' }); const b = con('camas'); expect(busca(b.m, b.t, 3000)).toBeNull(); });
  it('a quien pone y quita no lo hace esperar', () => {
    const { m, t, x, y } = con('marquesina'); let h = null, k = 0;
    while (!h && k++ < 6) { m.demoler(x + 2, y); m.construir('brazo', x + 2, y, 0); m.paso(); h = t.revisar(); }
    expect(h).toMatchObject({ id: 'destino' }); expect(k).toBeLessThan(5);
  });
  it('si el comprador no lo quiere, dice quién sí', () => {
    const m = huila(), { x, y } = sitio(m), e = m.construir('ensacadora', x, y) as Maquina; m.construir('brazo', x + 2, y, 0); const d = m.construir('muelle', x + 3, y) as Muelle; d.comprador = 'intermediario'; e.salida.costalBio = 1;
    const t = new Tips(m); expect(busca(m, t)?.dice).toContain('Starbucks no compra eso'); d.comprador = 'federacion'; expect(busca(m, new Tips(m))).toBeNull();
  });
  it('el aviso ya no dice que «no alcanza a recibir»', () => {
    const { m } = con('marquesina'), a = new Avisos(m), dicho = new Set<string>(); for (let i = 0; i < 9000; i++) { const e = [...m.maquinas][0]!; e.entrada.cereza = 20; m.paso(); if (i % 20 === 0) for (const v of a.revisar()) dicho.add(v.texto); }
    expect([...dicho].some((x) => x.includes('Eso va en las camas africanas'))).toBe(true); expect([...dicho].some((x) => x.includes('no alcanza a recibir'))).toBe(false);
  });
  it('las fincas de muestra, que funcionan, no reciben ningún consejo de estos', () => {
    for (const n of NIVELES) { const m = new Mundo(Mapa.de(n.region), n); m.estrenar(n); armarMuestra(m); const t = new Tips(m); for (let i = 0; i < 6000; i++) { m.paso(); if (i % 20 === 0) { const h = t.revisar(); expect(h?.id === 'destino' ? `${n.id}: ${h.dice}` : '').toBe(''); if (h) t.dicho(h); } } }
  });
});
