import { describe, expect, it } from 'vitest';
import { COMPRADORES, EDIFICIOS, precioCon, type IdComprador, type TipoCostal } from '../src/data/catalogo';
import { CLASES, IDS_CLASE } from '../src/data/clases';
import { completarPaso, terrenoDeClase } from '../src/sim/clases';
import { malDestino } from '../src/sim/destinos';
import { esBrazo, type Maquina } from '../src/sim/mundo';

describe('las clases de los cafés especiales', () => {
  for (const id of IDS_CLASE) it(`${CLASES[id].nombre}: siguiendo los pasos se vende el primer costal, y pronto`, () => {
    const c = CLASES[id], m = terrenoDeClase();
    for (const p of c.pasos) if (p.modo === 'pon') {
      expect(m.construir(p.pieza as 'recibo', p.sitio!.x, p.sitio!.y), `${p.id}: ${m.impedimento(p.pieza as 'recibo', p.sitio!.x, p.sitio!.y)}`).toBeTruthy();
      expect(p.sitio!.w, p.id).toBe(EDIFICIOS[p.pieza as 'recibo'].lado);
      completarPaso(m, id, p); for (const [x, y] of p.brazos ?? []) expect(m.en(x, y)?.tipo, `${p.id}: brazo en ${x},${y}`).toBe('brazo');
      for (let i = 0; i < 80; i++) m.paso();
    }
    for (const b of m.entidades.values()) if (esBrazo(b)) { expect(m.malPuesto(b)).toBeNull(); expect(malDestino(m, b)).toBeNull(); }
    let t = 0; while (!m.vendido[c.costal] && t++ < 4000) m.paso();
    console.log(id, 'espera al final, s', (t / 140).toFixed(1)); expect(t / 140, 'a la velocidad de la clase').toBeLessThan(15);
    // Y sin el empujón también camina: lo que se enseña es una línea de verdad.
    const n = terrenoDeClase(); for (const p of c.pasos) if (p.modo === 'pon') { n.construir(p.pieza as 'recibo', p.sitio!.x, p.sitio!.y); completarPaso(n, id, p, false); }
    const saca = c.pasos.find((x) => x.id === 'ensacadora')!.sitio!, verde = c.seco.replace('seco', 'verde'), llega = () => (n.en(saca.x, saca.y) as Maquina).entrada[verde as 'verde'] ?? 0;
    let u = 0; while (!llega() && u++ < 12_000) n.paso(); expect(llega(), 'de la mata a la ensacadora').toBeGreaterThan(0);
  });
  it('lo que dice de los compradores es cierto', () => {
    for (const id of IDS_CLASE) {
      const c = CLASES[id], paga = (k: IdComprador) => precioCon(k, c.costal as TipoCostal);
      expect(paga('intermediario'), `${id}: Starbucks`).toBe(0); expect(paga(c.comprador), id).toBeGreaterThan(0);
      console.log(id, (Object.keys(COMPRADORES) as IdComprador[]).map((k) => `${k} ${paga(k)}`).join(', '));
    }
    expect(precioCon('tostadora', 'costalCofer')).toBe(0);
  });
});
