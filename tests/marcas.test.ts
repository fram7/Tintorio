import { describe, expect, it } from 'vitest';
import { COMPRADORES, precioCon, PRECIO, type IdComprador, type TipoCostal } from '../src/data/catalogo';
import { COSAS } from '../src/data/casa';
import { EDIFICIOS } from '../src/data/catalogo';
import { NOVEDADES } from '../src/data/novedades';
import { SUENAN } from '../src/guia/suena';
import { NIVELES, type Nivel } from '../src/data/niveles';
import { cargar, guardar } from '../src/save/partida';
import { Mapa } from '../src/sim/mapa';
import { Mundo, type Muelle } from '../src/sim/mundo';

const sierra = NIVELES[3] as Nivel, nueva = () => { const m = new Mundo(Mapa.de(sierra.region), sierra); m.estrenar(sierra); m.monedas = 9999; return m; };
const puesto = (m: Mundo) => { for (let y = 40; y < 90; y++) for (let x = 40; x < 90; x++) { const d = m.construir('muelle', x, y); if (d) return d as Muelle; } throw new Error('sin sitio'); };
const quienes = Object.keys(COMPRADORES) as IdComprador[], compran = (t: TipoCostal) => quienes.filter((c) => precioCon(c, t));

describe('las marcas', () => {
  it('cada una compra lo suyo, y todo lo que se vende tiene quién lo compre', () => {
    expect(compran('bultoAbono')).toEqual(['federacion']); expect(compran('bultoPremium')).toEqual(['federacion']);
    expect(compran('costalCofer')).toEqual(['federacion', 'exportador']); expect(compran('costalSeco')).toEqual(['federacion', 'exportador']);
    expect(compran('costalCereza')).toEqual(['federacion', 'intermediario']); expect(compran('costalSupremo')).toContain('tostadora');
    for (const t of Object.keys(PRECIO) as TipoCostal[]) expect(compran(t), t).toContain('federacion');
  });
  it('avisa del récord solo cuando la venta es bastante más grande, y lo recuerda al guardar', () => {
    const m = nueva(), d = puesto(m), avisos: number[] = []; m.alRecord = (n) => avisos.push(n);
    const vende = (t: TipoCostal, n: number) => { d.contenido = { [t]: n }; d.total = n; d.viaje = 0; m.paso(); };
    vende('costalSeco', 1); vende('costalSeco', 1); vende('costalSeco', 4); vende('costalVerde', 1); expect(avisos).toEqual([100, 400]);
    const c = nueva(); expect(cargar(c, guardar(m, Mapa.de(sierra.region)))).toBe(true); expect(c.mejorVenta).toBe(400);
  });
  it('el domicilio paga lo de veinte segundos, mínimo cinco, y no cuenta como venta', () => {
    const m = nueva(), antes = m.monedas; expect(m.cobrarDomicilio()).toBe(5); expect(m.monedas).toBe(antes + 5);
    m.tick = 4800; m.ventas = [{ tick: 4000, monto: 1200 }]; const gana = m.gana(); expect(m.cobrarDomicilio()).toBe(Math.round(gana / 3)); expect(m.gana()).toBe(gana);
  });
  it('en una partida de antes, el Despacho que se trancaría cambia de comprador', () => {
    const abre = (c: IdComprador, t: TipoCostal) => { const m = nueva(), d = puesto(m); d.comprador = c; d.contenido[t] = 2; d.total = 2; const g = JSON.parse(guardar(m, Mapa.de(sierra.region))); delete g.mejorVenta; const n = nueva(); cargar(n, JSON.stringify(g)); return [...n.muelles][0]!.comprador; };
    expect(abre('intermediario', 'costalHumedo')).toBe('federacion'); expect(abre('tostadora', 'costalCofer')).toBe('exportador'); expect(abre('intermediario', 'costalCereza')).toBe('intermediario'); expect(abre('intermediario', 'bultoAbono')).toBe('federacion');
  });
  it('cada dibujo de las novedades existe', () => {
    const vale: Record<string, (k: string) => boolean> = { pieza: (k) => k.split('-')[0]! in EDIFICIOS, cosa: (k) => k in COSAS, casa: (k) => NIVELES.some((n) => n.region === k.split('-')[0]), local: (k) => k in COMPRADORES, icono: (k) => !!k, producto: (k) => !!k, carro: (k) => /^[0-2]$/.test(k), moto: () => true, suena: (k) => k in SUENAN, mecedora: () => true };
    for (const n of NOVEDADES) for (const [cual] of n.dibujos ?? []) { const [que, ...k] = cual.split('-'); expect(vale[que!]?.(k.join('-')), `${n.version} ${cual}`).toBe(true); }
  });
});
