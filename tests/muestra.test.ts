import { describe, expect, it } from 'vitest';
import { NIVELES } from '../src/data/niveles';
import { Mapa } from '../src/sim/mapa';
import { armarMuestra } from '../src/sim/muestra';
import { Mundo } from '../src/sim/mundo';
import { cargar, guardar, resumen } from '../src/save/partida';

describe('fincas de muestra', () => {
  for (const n of NIVELES) it(`la de ${n.nombre} se arma completa y cumple todas las metas sola`, () => {
    const m = new Mundo(Mapa.de(n.region), n); m.estrenar(n);
    expect(armarMuestra(m)).toBe(true);
    for (const e of m.entidades.values()) for (const k of Object.values(e.nivel)) expect(k).toBeLessThanOrEqual(n.piezas);
    let falta = 200; while (falta-- && !n.metas.every((x) => x.lleva(m) >= x.total)) m.ponerAlDia(1200);
    expect(n.metas.filter((x) => x.lleva(m) < x.total).map((x) => x.texto)).toEqual([]);
    const g = guardar(m, Mapa.de(n.region), 777), c = new Mundo(Mapa.de(n.region), n); expect(cargar(c, g)).toBe(true); expect(resumen(g)).toMatchObject({ reloj: 777, gana: m.gana() });
    console.log(n.id, 200 - falta, 'min', m.gana());
  });
});
