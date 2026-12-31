import { expect, it } from 'vitest';
import { NIVELES } from '../src/data/niveles';
import { ROYA } from '../src/data/catalogo';
import { Mapa } from '../src/sim/mapa';
import { Mundo, type Maquina } from '../src/sim/mundo';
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
