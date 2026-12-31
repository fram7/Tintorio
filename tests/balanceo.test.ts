import { describe, expect, it } from 'vitest';
import { COMPRADORES, COSTO, INSUMOS, PISTAS, precioCon, PRECIO, RECETAS, suma, type IdComprador, type Insumo, type Inventario, type TipoCostal, type TipoObjeto } from '../src/data/catalogo';

/** Kilos de cereza que se gastan en un kilo de cada producto, siguiendo las recetas de Castillo. */
function cerezaPorUnidad(): Inventario {
  const pide: Inventario = { cereza: 1, naranja: 0, maracuya: 0, lulo: 0 }; // La fruta se compra: no gasta cereza.
  for (let k = 0; k < 12; k++) for (const lista of Object.values(RECETAS)) for (const r of lista) {
    const entra = Object.entries(r.entra) as [TipoObjeto, number][];
    if (!entra.every(([t]) => pide[t] !== undefined)) continue;
    const kilos = entra.reduce((n, [t, x]) => n + pide[t]! * x, 0);
    // La pulpa y el cisco son sobras: todo el gasto se le carga al café.
    for (const [t, x] of Object.entries(r.sale) as [TipoObjeto, number][]) if (t !== 'pulpa' && t !== 'cisco') pide[t] = kilos / x;
  }
  return pide;
}
const pide = cerezaPorUnidad();
const mejor = (t: TipoCostal, quienes = Object.keys(COMPRADORES) as IdComprador[]) => Math.max(...quienes.map((c) => precioCon(c, t))) / pide[t]!;

describe('balance', () => {
  it('cada paso y cada proceso más caro le saca más plata a la misma cereza', () => {
    const orden: TipoCostal[] = ['costalCereza', 'costalHumedo', 'costalSeco', 'costalVerde', 'costalHoney', 'costalNatural', 'costalBio'];
    for (const [i, t] of orden.entries()) if (i) {
      expect(PRECIO[t] / pide[t]!, t).toBeGreaterThan(PRECIO[orden[i - 1]!] / pide[orden[i - 1]!]! * 1.15);
      expect(mejor(t), `${t} con el mejor comprador`).toBeGreaterThan(mejor(orden[i - 1]!) * 1.15);
    }
  });
  it('en el cofermentado la variedad casi no se paga, con ningún comprador', () => {
    for (const c of ['federacion', 'exportador'] as const) { const g = precioCon(c, 'costalCofer_geisha') / precioCon(c, 'costalCofer'); expect(g).toBeGreaterThan(1); expect(g).toBeLessThan(1.15); }
    expect(precioCon('tostadora', 'costalCofer')).toBe(0); expect(precioCon('exportador', 'costalCofer')).toBeGreaterThan(precioCon('federacion', 'costalCofer'));
    expect(precioCon('exportador', 'costalNatural_geisha')).toBeGreaterThan(3 * precioCon('exportador', 'costalNatural'));
  });
  it('el cofermentado es un café sencillo: ya pagada la fruta, queda entre el honey y el anaeróbico', () => {
    for (const r of RECETAS.cofermentador.slice(-3)) {
      const fruta = (Object.keys(INSUMOS) as Insumo[]).find((t) => r.entra[t])!, porKilo = INSUMOS[fruta].precio * r.entra[fruta]! / r.entra.cereza!, neto = PRECIO.costalCofer / pide.costalCofer! - porKilo;
      expect(neto, fruta).toBeGreaterThan(PRECIO.costalHoney / pide.costalHoney! * 1.1); expect(neto, fruta).toBeLessThan(PRECIO.costalBio / pide.costalBio! * 0.9);
    }
  });
  it('en el Valle, secar paga al menos 30 % más que vender húmedo', () => {
    const valle: IdComprador[] = ['federacion', 'intermediario'];
    expect(mejor('costalSeco', valle)).toBeGreaterThan(mejor('costalHumedo', valle) * 1.3);
  });
  it('en el Valle cada comprador es el mejor para algo, y en lo que más importa gana la Federación', () => {
    for (const t of ['costalHumedo', 'costalSeco'] as const) expect(precioCon('federacion', t)).toBeGreaterThan(precioCon('intermediario', t));
    for (const t of ['costalCereza', 'costalPasilla', 'cajaCorriente'] as const) expect(precioCon('intermediario', t)).toBeGreaterThan(precioCon('federacion', t));
  });
  it('el exportador paga mejor el seco que la Federación, y trillarlo sigue dejando más', () => {
    for (const v of ['', '_caturra', '_sl28', '_geisha'] as const) expect(precioCon('exportador', `costalSeco${v}` as TipoCostal)).toBeGreaterThan(precioCon('federacion', `costalSeco${v}` as TipoCostal));
    expect(mejor('costalVerde')).toBeGreaterThan(mejor('costalSeco') * 1.15);
  });
  it('agrandar una casa cuesta parecido a poner otra', () => {
    expect(COSTO.casa + suma({ ...PISTAS.gente.precios } as Inventario)).toBeLessThanOrEqual(COSTO.casa * 2 * 1.15);
  });
});
