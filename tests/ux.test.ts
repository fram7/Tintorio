import { describe, expect, it } from 'vitest';
import { NIVELES } from '../src/data/niveles';
import { crearRespaldo, leerRespaldo, loDeAntes, traerRespaldo, type Almacen } from '../src/save/respaldo';
import { guardar } from '../src/save/partida';
import { Avisos, ESPERA } from '../src/sim/avisos';
import type { Dir } from '../src/sim/direcciones';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

const valle = NIVELES[0]!, CLAVE = 'pachorio-historia-valle', CAUCA = 'pachorio-historia-cauca';
const finca = (monedas = 5000) => { const m = new Mundo(Mapa.de(valle.region), valle); m.estrenar(valle); m.monedas = monedas; return m; };
const texto = (m: Mundo) => guardar(m, Mapa.de(valle.region));
/** Con `cupo`, falla al escribir más de esas letras en total, como un navegador lleno. */
const almacen = (datos: Record<string, string> = {}, cupo = Infinity) => {
  const d = new Map(Object.entries(datos));
  const a: Almacen & { d: Map<string, string>; cupo: number } = {
    d, cupo, getItem: (k) => d.get(k) ?? null, removeItem: (k) => { d.delete(k); },
    setItem(k, v) { let n = v.length; for (const [o, t] of d) if (o !== k) n += t.length; if (n > this.cupo) throw new Error('lleno'); d.set(k, v); },
  };
  return a;
};
const pasos = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };

describe('respaldo', () => {
  it('lleva las fincas y el avance a otro aparato, y deja volver', () => {
    const a = almacen({ [CLAVE]: texto(finca(777)), 'pachorio-historia': '["valle"]', ajeno: 'x' }), copia = crearRespaldo(a);
    expect(copia).not.toContain('ajeno');
    expect(leerRespaldo(copia)!.fincas).toEqual([{ id: 'historia-valle', nombre: 'La finca del abuelo', monedas: 777 }]);
    const b = almacen({ [CLAVE]: texto(finca(5)), ajeno: 'y' });
    expect(traerRespaldo(b, copia)).toBe(true);
    expect([b.d.get(CLAVE), b.d.get('pachorio-historia'), b.d.get('ajeno')]).toEqual([a.d.get(CLAVE), '["valle"]', 'y']);
    expect(traerRespaldo(b, loDeAntes(b)!)).toBe(true);
    expect(leerRespaldo(crearRespaldo(b))!.fincas[0]!.monedas).toBe(5);
    expect(b.d.has('pachorio-historia')).toBe(false);
  });
  it('no acepta archivos dañados ni ajenos', () => {
    const mala = JSON.parse(crearRespaldo(almacen({ [CLAVE]: texto(finca()) }))); mala.datos[CAUCA] = '{roto';
    for (const t of ['', '{', 'null', '[]', '{"juego":"otro"}', crearRespaldo(almacen()), JSON.stringify(mala)]) expect(leerRespaldo(t), t.slice(0, 30)).toBeNull();
    const b = almacen({ [CLAVE]: 'intacta' });
    expect(traerRespaldo(b, JSON.stringify(mala))).toBe(false);
    expect([...b.d]).toEqual([[CLAVE, 'intacta']]);
  });
  it('si el navegador está lleno, todo queda como estaba', () => {
    const grande = finca(); for (let i = 0; i < 40; i++) grande.construir('banda', 40 + i % 10, 60 + Math.floor(i / 10), 0);
    const copia = crearRespaldo(almacen({ [CLAVE]: texto(grande) })), mia = texto(finca(9));
    for (const cupo of [mia.length + 10, mia.length * 2 + 400]) {
      const b = almacen({ [CLAVE]: mia }, cupo);
      expect(traerRespaldo(b, copia)).toBe(false);
      expect(b.d.get(CLAVE)).toBe(mia);
    }
  });
});

describe('lo que frena la finca', () => {
  /** Recibo, ensacadora y, si se pide, el brazo y el Despacho. */
  const linea = (completa: boolean) => {
    const m = finca(), pon = (t: Parameters<Mundo['construir']>[0], x: number, y: number, d: Dir = 0) => { const e = m.construir(t, x, y, d); expect(e, t).toBeTruthy(); return e!; };
    m.sembrar(m.campos[0]!, 'castillo');
    pon('recibo', 33, 47); pon('casa', 37, 47); pon('ensacadora', 30, 47); pon('brazo', 32, 47, 2);
    if (completa) { pon('muelle', 26, 47); pon('brazo', 29, 47, 2); }
    return m;
  };
  it('una línea que anda no molesta', () => {
    const m = linea(true), a = new Avisos(m);
    a.revisar();
    for (let i = 0; i < 12; i++) { pasos(m, 1000); expect(a.revisar()).toEqual([]); }
  });
  it('señala la que está llena al final, no las que esperan detrás', () => {
    const m = linea(false), a = new Avisos(m);
    a.revisar(); pasos(m, 30_000);
    expect(a.revisar().map((x) => x.texto)).toEqual(['La ensacadora está llena: nadie le saca el café']);
    expect(a.revisar()[0]).toMatchObject({ x: 30, y: 47, lado: 2 });
  });
  it('espera antes de regañar, junta lo repetido y se calla al arreglarlo', () => {
    const m = finca(), a = new Avisos(m);
    for (const y of [55, 57]) m.construir('brazo', 44, y, 0);
    a.revisar(); pasos(m, ESPERA - 1); expect(a.revisar()).toEqual([]);
    pasos(m, 1); expect(a.revisar().map((x) => x.texto)).toEqual(['Un brazo no toca nada: ponlo entre dos piezas (hay 2)']);
    for (const y of [55, 57]) m.demoler(44, y);
    expect(a.revisar()).toEqual([]);
  });
  it('avisa del cafetal sin Recibo y del Recibo sin gente', () => {
    const m = finca(), a = new Avisos(m);
    m.sembrar(m.campos[0]!, 'castillo'); a.revisar(); pasos(m, 6000);
    expect(a.revisar()[0]!.texto).toContain('Nadie cosecha La Ceiba');
    m.construir('recibo', 33, 47); a.revisar(); pasos(m, ESPERA + 40);
    expect(a.revisar()[0]!.texto).toContain('no tiene gente');
  });
});

describe('trackpad del Mac', () => {
  it('separa los dos dedos de la rueda del ratón', async () => {
    const { esTrackpad } = await import('../src/controles');
    const e = (deltaX: number, deltaY: number, wheelDeltaY?: number, deltaMode = 0) => esTrackpad({ deltaX, deltaY, deltaMode, wheelDeltaY });
    expect([e(0, 3, -9), e(12, 0, 0), e(5, 40, -120), e(0, 2)]).toEqual([true, true, true, true]);
    expect([e(0, 100, -120), e(0, 4.000244140625, -120), e(0, 3, undefined, 1), e(0, 120)]).toEqual([false, false, false, false]);
  });
});
