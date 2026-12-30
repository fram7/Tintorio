import { expect, it } from 'vitest';
import { LOTE } from '../src/data/catalogo';
import { rindeCampo } from '../src/sim/campos';
import { Mapa } from '../src/sim/mapa';
import { Mundo, type Bodega, type Brazo } from '../src/sim/mundo';
import { cargar, guardar } from '../src/save/partida';

const finca = (v: 'castillo' | 'sl28' | 'geisha', trae: Partial<Record<'abono' | 'abonoPremium' | 'fertilizante', number>>) => {
  const m = new Mundo(Mapa.de('huila')); m.gratis = true; const c = m.campos[0]!; m.sembrar(c, v); c.edad = 1e6; c.matas.fill(0);
  Object.assign(c, trae); return { m, c };
};
const pasos = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };

it('el SL28 solo usa abono premium', () => {
  const { m, c } = finca('sl28', { abono: 2 }); pasos(m, 5); expect([c.abono, c.efecto]).toEqual([2, 0]);
  c.abonoPremium = 1; pasos(m, 1); expect(c.efecto).toBeGreaterThan(0); expect(c.mejora).toBe(LOTE.mejoraPremium); expect(c.abono).toBe(2);
});
it('el Geisha pide abono premium y fertilizante a la vez', () => {
  const { m, c } = finca('geisha', { abonoPremium: 2 }); pasos(m, 5); expect([c.abonoPremium, c.efecto]).toEqual([2, 0]); const solo = rindeCampo(c, m);
  c.fertilizante = 1; pasos(m, 1); expect([c.abonoPremium, c.fertilizante]).toEqual([1, 0]); expect(rindeCampo(c, m)).toBeGreaterThan(solo * 2);
});
it('el Castillo sigue recibiendo los dos abonos, y no el fertilizante', () => {
  const { m, c } = finca('castillo', { abono: 1, fertilizante: 3 }); pasos(m, 1); expect([c.abono, c.fertilizante]).toEqual([0, 3]); expect(c.mejora).toBe(LOTE.mejoraAbono);
});
it('un brazo solo le lleva al campo lo que recibe, y no se tranca si cambia el cultivo', () => {
  const { m, c } = finca('geisha', {}); let b: Brazo | null = null, caja: Bodega | null = null;
  for (let y = c.y; y < c.y + c.h && !b; y++) { caja = m.construir('bodega', c.x - 3, y) as Bodega | null; if (caja) b = m.construir('brazo', c.x - 1, y, 0) as Brazo | null; }
  expect(b).toBeTruthy();
  caja!.contenido.abono = 9; caja!.total = 9; pasos(m, 200); expect([b!.mano, c.abono]).toEqual([null, 0]);
  caja!.contenido = { fertilizante: 9 }; pasos(m, 200); expect(c.fertilizante).toBeGreaterThan(0);
  while (b!.fase !== 'ida') m.paso(); m.sembrar(c, 'castillo'); pasos(m, 200); expect(b!.mano).toBeNull();
});
it('el fertilizante se compra en la Tienda y se guarda con la partida; las de antes abren en cero', () => {
  const { m, c } = finca('geisha', { fertilizante: 4 }); const d = JSON.parse(guardar(m, m.mapa)) as { campos: { fertilizante?: number }[] };
  const abre = () => { const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true); return n.campos[0]!.fertilizante; };
  expect(abre()).toBe(c.fertilizante); delete d.campos[0]!.fertilizante; expect(abre()).toBe(0);
});
