import type { TipoObjeto } from '../data/catalogo';
import { CLASES, type IdClase, type Paso } from '../data/clases';
import { MEJORAS } from '../data/mejoras';
import { RECIBO } from '../data/escuela';
import { Mapa } from './mapa';
import { Mundo, type Maquina, type Muelle, type Tienda } from './mundo';

/** El terreno de práctica: el cafetal cargado, el Recibo y la casa. Todo es gratis y nada de esto se guarda. */
export function terrenoDeClase(): Mundo {
  const m = new Mundo(Mapa.de('vallecito')); m.gratis = true;
  for (const x of MEJORAS) m.mejoras.add(x.id);
  const c = m.campos[0]!; m.sembrar(c, 'castillo'); c.edad = 1200; c.matas = c.matas.map(() => 1);
  m.construir('recibo', RECIBO.x, RECIBO.y); m.construir('casa', RECIBO.x, RECIBO.y + 2);
  return m;
}
/** Lo que el abuelo pone de su parte cuando se cumple un paso. */
export function completarPaso(m: Mundo, id: IdClase, p: Paso, apura = true) {
  for (const [x, y, dir] of p.brazos ?? []) m.construir('brazo', x, y, dir);
  const e = p.sitio && m.en(p.sitio.x, p.sitio.y);
  if (e?.tipo === 'tienda') { (e as Tienda).pide = 'naranja'; (e as Tienda).salida.naranja = 20; }
  if (e?.tipo === 'muelle') { (e as Muelle).comprador = CLASES[id].comprador; }
  if (e?.tipo === 'muelle' && apura) { // Un costal lleva 35 de verde: casi listo, para ver el recorrido sin esperar varios minutos.
    const { seca, seco, pasos } = CLASES[id], saca = pasos.find((x) => x.id === 'ensacadora')!.sitio!;
    (m.en(seca.x, seca.y) as Maquina).salida[seco] = 20; (m.en(saca.x, saca.y) as Maquina).entrada[seco.replace('seco', 'verde') as TipoObjeto] = 29;
  }
}
