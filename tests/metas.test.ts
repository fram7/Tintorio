import { describe, expect, it } from 'vitest';
import { NIVELES } from '../src/data/niveles';
import { cargar, guardar } from '../src/save/partida';
import { Mapa } from '../src/sim/mapa';
import { Mundo } from '../src/sim/mundo';

const [valle, cauca, huila, sierra] = NIVELES as [typeof NIVELES[0], typeof NIVELES[0], typeof NIVELES[0], typeof NIVELES[0]];

describe('metas de la historia', () => {
  it('el Cauca, el Huila y la Sierra van directo a lo nuevo, sin repetir el tutorial', () => {
    expect(valle.metas.map((m) => m.clave)).toEqual(['despulpa', 'fermenta', 'lava', '1', '2', '3', '4', '5', 'abona', '6']);
    expect(cauca.metas.map((m) => m.clave)).toEqual(['exporta', 'mejora', 'casa', 'caturra', 'garrucha', 'honey']);
    expect(huila.metas.map((m) => m.clave)).toEqual(['supremo', 'bio', 'sl28']);
    expect(sierra.metas.map((m) => m.clave)).toEqual(['geisha', 'tostado', 'cofer', 'geishaTostado', 'marca', 'oro']);
  });
  it('las partidas viejas conservan sus metas cumplidas y su orgullo al cambiar los nombres', () => {
    const viejas = [
      [cauca, ['meta-0', 'meta-1', 'meta-2', 'meta-3', 'meta-mejora', 'meta-casa', 'meta-siembra', 'meta-gente', 'meta-lavado', 'meta-seco', 'meta-campos'], ['meta-exporta', 'meta-caturra', 'meta-garrucha', 'meta-honey', 'meta-mejora', 'meta-casa'], 59],
      [huila, ['meta-1', 'meta-2', 'meta-3', 'meta-siembra', 'meta-cuadrilla', 'meta-linea', 'meta-verde', 'meta-campos', 'meta-gente', 'meta-0'], ['meta-supremo', 'meta-bio', 'meta-sl28'], 194],
      [sierra, ['meta-1', 'meta-2', 'meta-3', 'meta-campos', 'meta-0', 'meta-geisha', 'meta-marca', 'meta-oro'], ['meta-tostado', 'meta-cofer', 'meta-geishaTostado', 'meta-geisha', 'meta-marca', 'meta-oro'], 116],
    ] as const;
    for (const [nivel, hitos, quedan, regalo] of viejas) {
      const m = new Mundo(Mapa.de(nivel.region), nivel); m.estrenar(nivel);
      const d = JSON.parse(guardar(m, Mapa.de(nivel.region), 777)) as Record<string, unknown>;
      delete d.metas;
      (d.casa as Record<string, unknown>).hitos = [...hitos];
      const vieja = new Mundo(Mapa.de(nivel.region), nivel);
      expect(cargar(vieja, JSON.stringify(d)), nivel.id).toBe(true);
      expect(vieja.casa.hitos, nivel.id).toEqual(quedan);
      expect(vieja.casa.regalo, nivel.id).toBe(regalo);
      // Al volver a guardar ya no se migra dos veces.
      const nueva = new Mundo(Mapa.de(nivel.region), nivel);
      expect(cargar(nueva, guardar(vieja, Mapa.de(nivel.region), 778)), nivel.id).toBe(true);
      expect([nueva.casa.hitos, nueva.casa.regalo], nivel.id).toEqual([[...quedan], regalo]);
    }
  });
});
