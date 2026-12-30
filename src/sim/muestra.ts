import { COMPRADORES, COSTO, INSUMOS, pistasDe, type IdComprador, type Insumo, type TipoEdificio, type TipoObjeto } from '../data/catalogo';
import { COSAS, cosasPara, gastado, topeCasa } from '../data/casa';
import { FINCA } from '../data/finca';
import { MEJORAS } from '../data/mejoras';
import { MUESTRAS } from '../data/muestras';
import { Suelo } from './mapa';
import type { Dir } from './direcciones';
import { esBrazo, type Boca, type Giro, type Mundo } from './mundo';

/** Arma de una vez la finca de muestra de esa región, con todo desbloqueado y al nivel que ella permite. Solo para probar. */
export function armarMuestra(m: Mundo): boolean {
  if (!m.nivel) return false;
  const { campos, piezas } = MUESTRAS[m.nivel.id];
  for (const x of MEJORAS) if (m.permite(x.id)) m.mejoras.add(x.id);
  m.gratis = true;
  let completa = true;
  campos.forEach((v, i) => { if (v) completa = m.sembrar(m.campos[i]!, v) && completa; });
  for (const p of piezas.split(',')) {
    const [pieza, x, y, dir, extra, dobla] = p.split(' ') as [TipoEdificio, string, string, string, string | undefined, string | undefined], tipo = pieza === 'puente' && m.mapa.suelo[m.mapa.indice(+x, +y)] === Suelo.Camino ? 'banda' : pieza;
    const boca = extra === 'entra' || extra === 'sale' ? extra as Boca : undefined, e = m.construir(tipo, +x, +y, +dir as Dir, boca);
    if (!e) { completa = false; continue; }
    if (e.tipo === 'muelle' && extra && extra in COMPRADORES) e.comprador = extra as IdComprador;
    else if (e.tipo === 'tienda' && extra && extra in INSUMOS) e.pide = extra as Insumo;
    else if (extra && !boca && (esBrazo(e) || e.tipo === 'filtro')) m.filtrar(e, extra as TipoObjeto);
    if (dobla && esBrazo(e)) m.doblar(e, +dobla as Giro);
    e.pagado = COSTO[tipo];
    for (const q of pistasDe(tipo)) while (m.mejorar(e, q));
  }
  m.gratis = false;
  // La casa, al tamaño que permite la finca y con todo lo que se consigue en ella.
  m.casa.tamano = topeCasa(m.nivel);
  for (const id of cosasPara(m.nivel)) m.casa.cosas[id] = { x: COSAS[id].x, y: COSAS[id].y };
  m.casa.regalo = gastado(m.casa);
  m.contarRegaladas();
  if (m.nivel.id === 'valle') m.vendido.costalHumedo = 3; // Se vendía antes de comprar la marquesina.
  if (m.nivel.id === 'cauca') { m.vendido.costalSeco = 2; m.monedas += FINCA.mecanico.precios[0]!; m.mejorarFinca('mecanico'); } // Y aquí, antes de la trilladora.
  return completa;
}
