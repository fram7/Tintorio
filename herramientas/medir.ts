// Dos medidas para decidir precios con números. Antes y después de cada cambio de balance: npm run medir
import { it } from 'vitest';
import { COMPRADORES, INSUMOS, precioCon, PRECIO, RECETAS, pesoDe, type IdComprador, type Insumo, type TipoCostal, type TipoObjeto } from '../src/data/catalogo';
import { NIVELES } from '../src/data/niveles';
import { Mapa } from '../src/sim/mapa';
import { armarMuestra } from '../src/sim/muestra';
import { Mundo } from '../src/sim/mundo';

const CALIENTA = 30, MIDE = Number(process.env.MINUTOS ?? 60);

it('monedas por kilo de cereza, en Castillo', () => {
  const pide: Partial<Record<TipoObjeto, number>> = { cereza: 1 }, fruta: Partial<Record<TipoObjeto, number>> = {};
  for (let k = 0; k < 14; k++) for (const lista of Object.values(RECETAS)) for (const r of lista) {
    const entra = Object.entries(r.entra) as [TipoObjeto, number][], cafe = entra.filter(([t]) => !(t in INSUMOS));
    if (!cafe.length || !cafe.every(([t]) => pide[t] !== undefined)) continue;
    const kilos = cafe.reduce((n, [t, x]) => n + pide[t]! * x, 0), gasto = entra.reduce((n, [t, x]) => n + (t in INSUMOS ? INSUMOS[t as Insumo].precio * x : (fruta[t] ?? 0) * x), 0);
    // La pulpa, el cisco y la pasilla son sobras: el gasto se le carga al café bueno.
    for (const [t, x] of Object.entries(r.sale) as [TipoObjeto, number][]) if (!['pulpa', 'cisco', 'pasilla'].includes(t) && (pide[t] === undefined || kilos / x < pide[t]!)) { pide[t] = kilos / x; fruta[t] = gasto / x; }
  }
  const filas = (Object.keys(PRECIO) as TipoCostal[]).filter((t) => !t.includes('_') && pide[t] !== undefined).map((t) => {
    const quien = (Object.keys(COMPRADORES) as IdComprador[]).reduce((a, b) => (precioCon(b, t) > precioCon(a, t) ? b : a));
    return { producto: t, kilos: pesoDe(t), federacion: +((PRECIO[t] - (fruta[t] ?? 0)) / pide[t]!).toFixed(2), mejor: +((precioCon(quien, t) - (fruta[t] ?? 0)) / pide[t]!).toFixed(2), quien: COMPRADORES[quien].nombre };
  }).sort((a, b) => a.mejor - b.mejor);
  console.table(filas);
});

it('ingreso de las fincas de muestra', () => {
  const filas = NIVELES.map((n) => {
    const m = new Mundo(Mapa.de(n.region), n); m.estrenar(n); armarMuestra(m);
    for (let t = 0; t < CALIENTA * 1200; t++) m.paso();
    const antes = m.monedas; for (let t = 0; t < MIDE * 1200; t++) m.paso();
    return { finca: n.nombre, 'monedas por minuto': Math.round((m.monedas - antes) / MIDE) };
  });
  console.table(filas);
});
