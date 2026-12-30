import { describe, expect, it } from 'vitest';
import { COSTO, INSUMOS, pagoPedido, precioCon, precioHasta, todoEn } from '../src/data/catalogo';
import { NIVELES } from '../src/data/niveles';
import { cargar, guardar } from '../src/save/partida';
import { Mapa, Suelo } from '../src/sim/mapa';
import { Mundo, type Tienda } from '../src/sim/mundo';

const plano = (nivel?: (typeof NIVELES)[number]) => { const mapa = new Mapa(64, 32, 1); mapa.suelo.fill(Suelo.Pasto); mapa.altura.fill(0); mapa.arbol.fill(0); const m = new Mundo(mapa, nivel); m.monedas = 5000; return m; };

describe('nivel escogido en el menú', () => {
  it('cobra la pieza con su nivel y la devuelve completa', () => {
    const m = plano(); m.nace.despulpadora = 2;
    const nivel = m.naceCon('despulpadora'), cuesta = m.precioMenu('despulpadora');
    expect(nivel).toEqual({ ritmo: 2 }); expect(cuesta).toBe(m.precioDe('despulpadora') + precioHasta('despulpadora', nivel));
    expect(m.planos.ponerYa({ tipo: 'despulpadora', x: 10, y: 10, dir: 0, nivel })).toBe(true);
    expect(m.monedas).toBe(5000 - cuesta); expect(m.en(10, 10)!.nivel.ritmo).toBe(2);
    m.demoler(10, 10); expect(m.monedas).toBe(5000);
  });
  it('nunca pasa de lo que permite la finca', () => {
    for (const n of NIVELES) { const m = plano(n); m.nace.banda = 2; expect(m.naceCon('banda').paso ?? 0).toBe(n.piezas); }
  });
  it('sube todo lo del Recibo a la vez', () => expect(todoEn('recibo', 1)).toEqual({ puestos: 1, oficio: 1, alcance: 1 }));
  it('se guarda con la finca', () => {
    const m = plano(); m.nace = { brazo: 1 }; const o = plano(); expect(cargar(o, guardar(m, plano().mapa))).toBe(true); expect(o.nace).toEqual({ brazo: 1 });
  });
});

describe('abono premium en la Tienda', () => {
  it('llega, y cuesta más que el abono común y menos que el fertilizante', () => {
    const m = plano(), t = m.construir('tienda', 5, 5) as Tienda, antes = m.monedas; t.nivel.ritmo = 1; m.pedir(t, 'abonoPremium');
    for (let i = 0; i < 700; i++) m.paso();
    expect(t.salida.abonoPremium).toBeGreaterThan(0); expect(antes - m.monedas).toBeGreaterThanOrEqual(pagoPedido('abonoPremium'));
    expect(INSUMOS.abonoPremium.precio).toBeGreaterThan(INSUMOS.abono.precio); expect(INSUMOS.fertilizante.precio).toBeGreaterThan(INSUMOS.abonoPremium.precio); expect(COSTO.compostera).toBeLessThan(pagoPedido('abonoPremium'));
  });
  it('comprarlo para revenderlo siempre pierde plata', () => {
    const barato = INSUMOS.abonoPremium.precio * 40;
    for (const c of ['federacion', 'intermediario'] as const) expect(precioCon(c, 'bultoPremium')).toBeLessThan(barato);
  });
});
