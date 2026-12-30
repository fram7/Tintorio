import { describe, expect, it } from 'vitest';
import { COMPRADORES, EDIFICIOS, ETAPAS, FINAS, precioCon, PRECIO, pesoDe, RECETAS, envaseDe, type IdComprador, type TipoCostal } from '../src/data/catalogo';
import { NIVELES, seAprende } from '../src/data/niveles';
import { cargar, guardar } from '../src/save/partida';
import { DISENOS } from '../src/render/maquinas';
import { Mapa } from '../src/sim/mapa';
import { Mundo, type Maquina } from '../src/sim/mundo';

const PROCESOS = ['Tostado', 'Honey', 'Natural', 'Bio', 'Cofer'] as const;
const nuevo = () => { const m = new Mundo(Mapa.de('huila')); m.gratis = true; return m; };
const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
describe('el tostado va en bolsa', () => {
  it('la ensacadora ya no lo recibe: va en la de kilo o en la de 250 g', () => {
    const come = (t: 'ensacadora' | 'empacadora' | 'dosificadora') => new Set(RECETAS[t].flatMap((r) => Object.keys(r.entra)));
    for (const t of ['tostado', 'tostHoney', 'tostNatural', 'tostBio', 'tostCofer', 'tostBio_geisha']) expect([come('ensacadora').has(t), come('empacadora').has(t), come('dosificadora').has(t)], t).toEqual([false, true, true]);
    expect([come('empacadora').has('corriente'), come('dosificadora').has('corriente')]).toEqual([true, false]);
  });
  it('la bolsa pequeña paga más por kilo a todo el que la compra, y es más lenta', () => {
    for (const p of PROCESOS) for (const v of ['', ...FINAS.map((f) => `_${f}`)]) for (const c of Object.keys(COMPRADORES) as IdComprador[]) {
      const kilo = `caja${p}${v}` as TipoCostal, media = `bolsa${p}${v}` as TipoCostal, a = precioCon(c, kilo) / pesoDe(kilo), b = precioCon(c, media) / pesoDe(media);
      expect(PRECIO[media]).toBeGreaterThan(0); if (a) { expect(b / a, `${media} ${c}`).toBeGreaterThan(1.27); expect(b / a).toBeLessThan(1.33); } else expect(b).toBe(0);
    }
    const ritmo = (t: 'empacadora' | 'dosificadora') => { const r = RECETAS[t][0]; return Object.values(r.entra)[0]! / r.ticks; };
    expect(ritmo('empacadora')).toBeGreaterThan(ritmo('dosificadora') * 2); expect(ritmo('dosificadora')).toBeGreaterThan(8 / 400); // Alcanza para un tostador.
    expect([envaseDe('cajaHoney'), envaseDe('bolsaHoney'), envaseDe('costalVerde')]).toEqual(['paca de 20 bolsas de un kilo', 'paca de 40 bolsas de 250 g', 'costal de 35 kg']);
  });
  it('las dos se aprenden en la Sierra y tienen tres versiones', () => {
    expect([seAprende('tostado').id, seAprende('marca').id]).toEqual(['sierra', 'sierra']);
    for (const t of ['empacadora', 'dosificadora'] as const) { expect(ETAPAS[t]).toHaveLength(3); expect(DISENOS[t]!.lado).toBe(EDIFICIOS[t].lado); }
  });
  it('empacan, un producto a la vez, y se vende', () => {
    for (const [t, sale] of [['empacadora', 'cajaNatural'], ['dosificadora', 'bolsaNatural']] as const) {
      const m = nuevo(), e = m.construir(t, 40, 80) as Maquina; m.construir('brazo', 42, 80, 0); m.construir('muelle', 43, 80); expect([e.filtro, e.empaca]).toEqual([null, null]);
      e.entrada.tostNatural = 40; correr(m, 3000); expect(m.vendido[sale], t).toBeGreaterThan(0); expect(m.empacaDe(e)).toBe('tostNatural'); expect(m.verdesVendidos()).toBeGreaterThan(0);
      m.filtrar(e, 'tostado'); expect(e.filtro).toBe('tostado');
    }
  });
  it('en una finca vieja, la ensacadora que empacaba tostado queda convertida', () => {
    const m = nuevo(); for (const x of ['cruces', 'seleccion', 'tostado'] as const) m.mejoras.add(x);
    m.construir('ensacadora', 40, 80); m.construir('ensacadora', 44, 80); const d = JSON.parse(guardar(m, Mapa.de('huila')));
    Object.assign(d.edificios[0], { entrada: { tostBio: 12 }, empaca: 'tostBio', nivel: { ritmo: 1 }, invertido: 60 }); Object.assign(d.edificios[1], { entrada: { verde: 5 }, empaca: 'verde' });
    const n = nuevo(); expect(cargar(n, JSON.stringify(d))).toBe(true); const [a, b] = [n.en(40, 80), n.en(44, 80)] as Maquina[];
    expect([a!.tipo, a!.entrada.tostBio, a!.nivel, a!.invertido, b!.tipo]).toEqual(['empacadora', 12, { ritmo: 1 }, 60, 'ensacadora']);
    correr(n, 40); a!.entrada.tostBio = 20; correr(n, 400); expect(n.producido.cajaBio).toBe(1);
    expect(NIVELES.at(-1)!.metas.some((q) => q.pide === 'marca')).toBe(true);
  });
});
