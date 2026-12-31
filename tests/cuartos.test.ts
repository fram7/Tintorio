import { describe, expect, it } from 'vitest';
import { CUARTOS, esMascota, MUESTRA_MEJORA, puestasEn, casaNueva, type Cuarto } from '../src/data/casa';
import { FINCA, type IdFinca } from '../src/data/finca';
import { fondo } from '../src/render/casona';
import { respondeEnCasa } from '../src/ui/cuartos';

describe('los cuartos vivos', () => {
  it('todo lo que se puede tocar y todo lo que se compra adentro hace algo', () => {
    const casa = { ...casaNueva(), tamano: 4 };
    for (const region of ['valle', 'cauca', 'huila', 'sierra'] as const) for (const c of (Object.keys(CUARTOS) as Cuarto[]).filter((k) => k !== 'afuera')) {
      const hay = [...fondo(region, c, casa).matchAll(/data-v="([^"]+)"/g)].map((m) => m[1]!);
      expect(hay.length, `${region} ${c}`).toBeGreaterThan(2); expect(hay.filter((v) => !respondeEnCasa(v)), `${region} ${c}`).toEqual([]);
    }
    const finca = Object.fromEntries((Object.keys(FINCA) as IdFinca[]).map((id) => [id, MUESTRA_MEJORA[id].sitios.length]));
    for (const c of Object.keys(CUARTOS) as Cuarto[]) expect(puestasEn(casa, finca, c).map((q) => q.id).filter((id) => !esMascota(id) && !respondeEnCasa(id))).toEqual([]);
  });
});
