import { describe, expect, it } from 'vitest';
import { cargar, guardar } from '../src/save/partida';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';
import type { Plano } from '../src/sim/planos';
import { subirBajarNiveles } from '../src/sim/planos';

const nuevo = (monedas = 0) => { const m = new Mundo(Mapa.de('huila')); m.monedas = monedas; return m; };
const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
const p = (tipo: Plano['tipo'], x: number, y = 78, dir: Plano['dir'] = 0): Plano => ({ tipo, x, y, dir });

describe('planos', () => {
  it('dibujar no gasta ni ocupa, y se puede dibujar lo que falta por desbloquear', () => {
    const m = nuevo(); expect(m.planos.poner(p('trilladora', 40))).toBe(true);
    expect([m.monedas, m.entidades.size, m.en(40, 78), m.planos.en(41, 79)?.tipo]).toEqual([0, 0, null, 'trilladora']);
    expect(m.planos.poner(p('casa', 41, 79))).toBe(true); expect(m.planos.lista).toHaveLength(1); // Reemplaza lo de abajo.
    expect(m.planos.poner(p('banda', 37, 73))).toBe(false); // Un campo no se tapa.
  });
  it('construye en orden hasta donde alcanza y sigue solo cuando entra la plata', () => {
    const m = nuevo(20); for (let i = 0; i < 2; i++) m.planos.poner(p('casa', 40 + i * 2)); m.planos.poner(p('recibo', 44)); m.planos.poner(p('recibo', 46));
    expect(m.planos.costo()).toBe(70); // La primera casa y el primer recibo son gratis.
    m.planos.activo = true; m.planos.avanzar(); expect([m.casas.size, m.recibos.size, m.monedas, m.planos.espera]).toEqual([1, 0, 20, 'plata']);
    m.monedas = 40; correr(m, 10); expect([m.casas.size, m.recibos.size, m.monedas]).toEqual([2, 1, 0]);
    m.monedas = 30; correr(m, 10); expect([m.recibos.size, m.planos.lista.length, m.planos.activo]).toEqual([2, 0, true]);
  });
  it('salta lo bloqueado y lo pone al desbloquearlo, con su filtro', () => {
    const m = nuevo(5000); m.planos.poner({ ...p('gancho', 40), dir: 1, filtro: 'cereza' }); m.planos.poner(p('casa', 42)); m.planos.activo = true; m.planos.avanzar();
    expect([m.casas.size, m.planos.lista.length, m.planos.espera]).toEqual([1, 1, 'mejora']); m.comprar('reparto'); m.comprar('gancho'); correr(m, 10);
    expect(m.en(40, 78)).toMatchObject({ tipo: 'gancho', dir: 1, filtro: 'cereza' }); expect(m.planos.lista).toHaveLength(0);
  });
  it('se deshace por pasos y no se vuelve a construir solo', () => {
    const m = nuevo(500); m.historial.abrir(); m.planos.poner(p('casa', 40)); m.planos.poner(p('casa', 42)); m.historial.cerrar(); m.planos.activo = true; m.planos.avanzar(); expect([m.casas.size, m.monedas]).toEqual([2, 460]);
    m.historial.deshacer(); correr(m, 40); expect([m.casas.size, m.monedas, m.planos.lista.length]).toEqual([0, 500, 2]); m.historial.deshacer(); expect(m.planos.lista).toHaveLength(0);
    m.historial.rehacer(); m.historial.rehacer(); expect([m.casas.size, m.monedas, m.planos.lista.length]).toEqual([2, 460, 0]);
  });
  it('no construye en mitad de lo que hace la persona', () => {
    const m = nuevo(500); m.planos.poner(p('casa', 40)); m.planos.activo = true; m.historial.abrir(); correr(m, 30); expect(m.casas.size).toBe(0); m.historial.cerrar(); correr(m, 10); expect(m.casas.size).toBe(1);
  });
  it('se guarda con la partida', () => {
    const m = nuevo(5); m.planos.poner(p('casa', 40)); m.planos.poner({ ...p('brazo', 42), dir: 3 }); m.planos.rotar(42, 78); m.planos.activo = true;
    const n = new Mundo(Mapa.de('huila')); expect(cargar(n, guardar(m, Mapa.de('huila')))).toBe(true); expect(n.planos.lista).toEqual(m.planos.lista); expect([n.planos.activo, n.planos.en(42, 78)?.dir]).toEqual([true, 0]);
  });
  it('un brazo sale de lo último que se dibujó', () => { const m = nuevo(); m.planos.poner(p('recibo', 40)); expect(m.planos.sugerirDir(42, 78, 'brazo')).toBe(0); m.planos.poner(p('casa', 43)); expect(m.planos.sugerirDir(42, 78, 'brazo')).toBe(2); });
  it('subir y bajar nivel cambia los borradores marcados y respeta el tope', () => {
    const a: Plano = { tipo: 'tostador', x: 40, y: 78, dir: 0 }, b: Plano = { tipo: 'banda', x: 44, y: 78, dir: 0 }, c: Plano = { tipo: 'lote', x: 25, y: 96, dir: 0 };
    const r1 = subirBajarNiveles([a, b, c], [a, b], true, 2);
    expect(r1.cambiados).toBe(2); expect(r1.lista[0]!.nivel).toEqual({ ritmo: 1 }); expect(r1.lista[1]!.nivel).toEqual({ paso: 1 }); expect(r1.lista[2]).toBe(c);
    const r2 = subirBajarNiveles(r1.lista, [r1.lista[0]!, r1.lista[1]!], true, 2);
    expect([r2.cambiados, r2.lista[0]!.nivel, r2.lista[1]!.nivel]).toEqual([2, { ritmo: 2 }, { paso: 2 }]);
    expect(subirBajarNiveles(r2.lista, [r2.lista[0]!, r2.lista[1]!], true, 2).cambiados).toBe(0);
    const r4 = subirBajarNiveles(r2.lista, [r2.lista[0]!], false, 2);
    expect([r4.cambiados, r4.lista[0]!.nivel]).toEqual([1, { ritmo: 1 }]);
    const r5 = subirBajarNiveles(r4.lista, [r4.lista[0]!], false, 2);
    expect([r5.cambiados, r5.lista[0]!.nivel]).toEqual([1, undefined]);
  });
  it('bajar una pieza puesta devuelve lo pagado y se puede deshacer', () => {
    const m = nuevo(500), e = m.construir('despulpadora', 40, 78)!; expect(e).toBeTruthy();
    const antes = m.monedas;
    m.historial.abrir(); expect(m.mejorar(e, 'ritmo')).toBe(true); m.historial.cerrar();
    const tras = m.monedas; expect(tras).toBeLessThan(antes); expect(e.nivel.ritmo).toBe(1);
    m.historial.abrir(); expect(m.bajarNivel(e, 'ritmo')).toBe(true); m.historial.cerrar();
    expect([e.nivel.ritmo, m.monedas]).toEqual([0, antes]);
    m.historial.deshacer(); expect([e.nivel.ritmo, m.monedas]).toEqual([1, tras]);
    m.historial.rehacer(); expect([e.nivel.ritmo, m.monedas]).toEqual([0, antes]);
  });
});
