import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NOMBRES_FINCAS, nombreDeFincaAlAzar } from '../src/data/nombres-fincas';
import { LARGO_NOMBRE } from '../src/data/finca';
import { NIVELES } from '../src/data/niveles';
import { cargar, guardar } from '../src/save/partida';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

const [valle, cauca, huila, sierra] = NIVELES as [typeof NIVELES[0], typeof NIVELES[0], typeof NIVELES[0], typeof NIVELES[0]];
const d = new Map<string, string>();
const guardado = { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => { d.set(k, v); }, removeItem: (k: string) => { d.delete(k); } };

describe('nombres de las fincas', () => {
  let f: typeof import('../src/save/fincas');
  beforeEach(async () => { d.clear(); vi.stubGlobal('window', { localStorage: guardado }); vi.stubGlobal('localStorage', guardado); f = await import('../src/save/fincas'); });

  it('los títulos aprobados no se repiten y el azar respeta los usados', () => {
    expect(NOMBRES_FINCAS).toHaveLength(58); expect(new Set(NOMBRES_FINCAS).size).toBe(58);
    expect(nombreDeFincaAlAzar([], () => 0)).toBe(NOMBRES_FINCAS[0]);
    expect(nombreDeFincaAlAzar([NOMBRES_FINCAS[0]!], () => 0.9999)).toBe(NOMBRES_FINCAS[NOMBRES_FINCAS.length - 1]);
    expect(nombreDeFincaAlAzar(NOMBRES_FINCAS, () => 0)).toBeNull();
  });

  it('la finca del abuelo en el Valle es fija; las demás salen al azar sin repetir', () => {
    expect(f.nombreParaFinca(valle)).toBe('La finca del abuelo');
    expect(f.nombresUsados().size).toBe(0);
    const vistos = new Set<string>();
    for (let i = 0; i < NOMBRES_FINCAS.length; i++) {
      const nombre = f.nombreParaFinca(cauca);
      expect(nombre).not.toBeNull(); expect(vistos.has(nombre!)).toBe(false); vistos.add(nombre!);
    }
    expect(vistos).toEqual(new Set(NOMBRES_FINCAS));
    expect(f.nombreParaFinca(huila)).toBeNull();
    expect(f.nombreParaFinca(valle)).toBe('La finca del abuelo');
  });

  it('no repite nombres ya guardados ni los que el jugador escribió a mano', () => {
    const clave = f.PARTIDAS.find((p) => p.id === 'historia-cauca')!.clave;
    d.set(clave, JSON.stringify({ nombre: NOMBRES_FINCAS[0] }));
    f.anotarNombre(NOMBRES_FINCAS[1]!);
    f.anotarNombre('Un nombre inventado');
    expect(f.nombresUsados().has(NOMBRES_FINCAS[0]!)).toBe(true);
    const vistos = new Set<string>([NOMBRES_FINCAS[0]!, NOMBRES_FINCAS[1]!]);
    for (let i = 0; i < NOMBRES_FINCAS.length - 2; i++) {
      const nombre = f.nombreParaFinca(null)!;
      expect(vistos.has(nombre)).toBe(false); vistos.add(nombre);
    }
    expect(vistos).toEqual(new Set(NOMBRES_FINCAS));
    expect(f.nombreParaFinca(sierra)).toBeNull();
  });

  it('los títulos largos caben en el nombre y sobreviven guardar y abrir', () => {
    const largo = 'Finca Crónica de una Cosecha Anunciada';
    expect(largo.length).toBeLessThanOrEqual(LARGO_NOMBRE);
    const m = new Mundo(Mapa.de('cauca'), cauca); m.estrenar(cauca, largo); expect(m.nombre).toBe(largo);
    m.bautizar(largo); expect(m.nombre).toBe(largo);
    const n = new Mundo(Mapa.de('cauca'), cauca); expect(cargar(n, guardar(m, Mapa.de('cauca')))).toBe(true); expect(n.nombre).toBe(largo);
  });
});
