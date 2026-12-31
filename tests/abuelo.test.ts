import { beforeEach, describe, expect, it, vi } from 'vitest';
import { conNombre, HISTORIA, LARGO_PERSONA, limpiarPersona } from '../src/data/historia';
import { NIVELES } from '../src/data/niveles';

const d = new Map<string, string>();
const guardado = { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => { d.set(k, v); }, removeItem: (k: string) => { d.delete(k); } };
const [valle, cauca, huila, sierra] = NIVELES as [typeof NIVELES[0], typeof NIVELES[0], typeof NIVELES[0], typeof NIVELES[0]];

describe('la historia del abuelo', () => {
  let f: typeof import('../src/save/fincas');
  beforeEach(async () => { d.clear(); vi.stubGlobal('localStorage', guardado); f = await import('../src/save/fincas'); });
  it('habla en cada finca y en cada meta, con nombre o sin él', () => {
    for (const n of NIVELES) {
      const cartas = [...HISTORIA[n.id].llega, HISTORIA[n.id].logra]; expect(cartas.length).toBeGreaterThan(1);
      for (const c of cartas) for (const t of [c.titulo, c.texto]) { expect(conNombre(t, 'Ana')).not.toContain('{'); expect(conNombre(t, '')).not.toMatch(/[{}]|, [.!:?]/); }
      for (const m of n.metas) { expect(m.dice.length, m.texto).toBeGreaterThan(10); expect(m.dice.length, m.texto).toBeLessThan(75); expect(m.dice).not.toMatch(/[<>&]/); }
    }
    expect(conNombre('Hola, {nombre}.', '$& <b>')).toBe('Hola, $& <b>.'); expect(limpiarPersona('  La   Mona de la montaña alta ')).toHaveLength(LARGO_PERSONA);
  });
  it('al completar una finca, la siguiente se vende y se abre solo al comprarla', () => {
    expect([valle, cauca].map(f.abierta)).toEqual([true, false]); expect(f.enVenta(cauca)).toBe(false);
    expect(f.pasar('valle')).toBe(true); expect([f.abierta(cauca), f.enVenta(cauca), f.enVenta(huila)]).toEqual([false, true, false]);
    f.anotarHistoria({ nombre: 'Ana' }); expect(f.abierta(cauca)).toBe(false);
    f.anotarHistoria({ compradas: ['cauca'] }); expect([f.abierta(cauca), f.enVenta(cauca), f.abierta(huila)]).toEqual([true, false, false]); expect(f.historia().nombre).toBe('Ana');
    f.pasar('cauca'); expect([f.abierta(cauca), f.enVenta(huila), f.abierta(sierra)]).toEqual([true, true, false]);
  });
  it('a quien ya había abierto fincas no se le cobran', () => {
    d.set(f.AVANCE, '["valle","cauca"]'); expect([cauca, huila, sierra].map(f.abierta)).toEqual([true, true, false]);
    f.pasar('huila'); expect([f.abierta(huila), f.abierta(sierra), f.enVenta(sierra)]).toEqual([true, false, true]);
    d.set(f.CARTAS, '{roto'); expect(f.historia().nombre).toBe('');
  });
  it('los mapas libres se abren solo al completar las cuatro fincas', () => {
    expect(f.libreAbierto()).toBe(false);
    for (const n of [valle, cauca, huila]) { f.pasar(n.id); expect(f.libreAbierto(), n.id).toBe(false); }
    f.pasar('sierra'); expect(f.libreAbierto()).toBe(true);
  });
});
