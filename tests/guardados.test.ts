import { beforeEach, describe, expect, it } from 'vitest';
import { guardar, resumen } from '../src/save/partida';
import { copiarPartida, libreDe, mapaDe, PARTIDAS, puestoLibre } from '../src/save/fincas';
import type { MapaLibre } from '../src/data/libre';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

const l: MapaLibre = { region: 'cauca', tamano: 0, saber: 1, infinito: false, semilla: 'COPIA' };
const texto = () => { const m = new Mundo(Mapa.libre(l)); m.estrenarLibre(l); m.monedas = 321; return guardar(m, Mapa.libre(l), 5, 1000); };
describe('los mapas libres guardados', () => {
  beforeEach(() => { for (const p of PARTIDAS) if (p.libre !== undefined) p.libre = null; });
  it('caben doce y el resumen trae la fecha', () => {
    expect(PARTIDAS.filter((p) => p.libre !== undefined)).toHaveLength(12); expect(puestoLibre()?.id).toBe('libre-1');
    expect(resumen(texto())).toMatchObject({ monedas: 321, fecha: 1000, minutos: 0 }); expect(libreDe(texto())).toEqual(l);
    expect(mapaDe(PARTIDAS.find((p) => p.id === 'libre-12')!, texto()).libre).toEqual(l);
  });
  it('sin nada guardado no hay qué copiar', () => { expect(copiarPartida(PARTIDAS.find((p) => p.id === 'libre-1')!)).toBeNull(); });
});
