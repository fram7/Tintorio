import { describe, expect, it } from 'vitest';
import { codigoDe, leerCodigo, limpiarSemilla, REGIONES_LIBRES, TAMANOS_LIBRES, type MapaLibre } from '../src/data/libre';
import { SITIOS } from '../src/sim/libre';
import { azar, Mapa, Suelo } from '../src/sim/mapa';

const de = (region: MapaLibre['region'], tamano: 0 | 1 | 2, semilla: string): MapaLibre => ({ region, tamano, saber: 2, infinito: false, semilla });
const huella = (m: Mapa) => { let h = 7; const da = (n: number) => { h = Math.imul(h ^ n, 16777619) >>> 0; }; m.suelo.forEach(da); m.altura.forEach(da); m.arbol.forEach(da); m.zona.forEach(da); return h; };
describe('mapas libres', () => {
  it('el código lleva todo lo que se escogió y se lee como se escriba', () => {
    const l: MapaLibre = { region: 'huila', tamano: 2, saber: 1, infinito: true, semilla: 'ABUELO7' };
    expect(codigoDe(l)).toBe('H32S-ABUELO7'); expect(leerCodigo(' h32s-abuelo7 ')).toEqual(l);
    for (const malo of ['', 'H42S-A', 'X11N-A', 'H11N-', 'H11N-ABCDEFGHIJK', 'H11N-<B>']) expect(leerCodigo(malo)).toBeNull();
    expect(limpiarSemilla(' la niña 2026 <b>')).toBe('LANINA2026');
  });
  for (const { region, nombre } of REGIONES_LIBRES) it(`${nombre}: cualquier semilla da una finca jugable, con sus sitios y sus cafetales`, () => {
    let pocos = 0;
    for (const t of [0, 1, 2] as const) for (let i = 0; i < 24; i++) {
      const l = de(region, t, `P${Math.floor(azar(i, t, 77) * 1e6)}`), m = Mapa.libre(l), donde = codigoDe(l), { campos, lado } = TAMANOS_LIBRES[t];
      expect(m.adornos.map((a) => a.tipo), donde).toEqual(expect.arrayContaining(['casa', ...SITIOS[region].map((x) => x[0])]));
      if (m.campos.length < campos) pocos++; expect(m.campos.length, donde).toBeGreaterThanOrEqual(campos - 1 - t);
      expect(m.campos[0]!.w * m.campos[0]!.h).toBeLessThanOrEqual(30); expect(new Set(m.campos.map((c) => c.nombre)).size).toBe(m.campos.length);
      const zonas = [...m.campos, ...m.adornos];
      for (const [j, a] of zonas.entries()) {
        expect(a.x > 0 && a.y > 0 && a.x + a.w < lado && a.y + a.h < lado, `${donde} ${JSON.stringify(a)}`).toBe(true);
        for (const b of zonas.slice(j + 1)) expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, `${donde} se montan`).toBe(false);
        for (let y = a.y; y < a.y + a.h; y++) for (let x = a.x; x < a.x + a.w; x++) if (!('tipo' in a && a.tipo === 'crater')) expect(m.suelo[m.indice(x, y)], `${donde} ${JSON.stringify(a)}`).toBe(Suelo.Pasto);
      }
      // Donde se arma la primera línea casi todo sirve.
      let bien = 0, total = 0; for (let y = m.inicio.y; y < m.inicio.y + 8; y++) for (let x = m.inicio.x - 10; x < m.inicio.x + 11; x++) { total++; bien += +(m.suelo[m.indice(x, y)] === Suelo.Pasto && !m.zona[m.indice(x, y)]); }
      expect(bien / total, `${donde} patio`).toBeGreaterThan(0.8);
    }
    expect(pocos, 'mapas con menos cafetales de lo dicho').toBeLessThan(8);
  });
  it('la misma semilla da siempre el mismo mapa, y otra da uno distinto', () => {
    const huellas = REGIONES_LIBRES.map(({ region }) => [0, 1, 2].map((t) => huella(Mapa.libre(de(region, t as 0, 'CAFETO')))));
    expect(huellas).toEqual(REGIONES_LIBRES.map(({ region }) => [0, 1, 2].map((t) => huella(Mapa.libre(de(region, t as 0, 'CAFETO'))))));
    expect(new Set(huellas.flat()).size).toBe(12); expect(huella(Mapa.libre(de('huila', 0, 'CAFETA')))).not.toBe(huellas[2]![0]);
    // Los códigos ya compartidos no pueden cambiar de mapa: si esto falla, el generador nuevo necesita otra letra en el código.
    expect(huellas).toMatchSnapshot();
  });
});
