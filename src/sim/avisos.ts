import { EDIFICIOS, MATA, NOMBRE_OBJETO, ROYA, suma, transporteDe } from '../data/catalogo';
import { camposCerca, cupoRecibo, maduras, type Campo } from './campos';
import { malDestino } from './destinos';
import { empaca, esBanda, esBrazo, esMaquina, type Banda, type Brazo, type Entidad, type Mundo } from './mundo';

export interface Aviso { texto: string; x: number; y: number; lado: number; alto: number }

/** Pasos que se espera antes de avisar: lo recién construido todavía está arrancando. */
export const ESPERA = 45 * 20;
const LLENA = 0.4, SIN_NADA = 0.95;
const enCasilla = (e: Entidad, texto: string): Aviso => { const { lado } = EDIFICIOS[e.tipo]; return { texto, x: e.x, y: e.y, lado, alto: lado }; };
const enCampo = (c: Campo, texto: string): Aviso => ({ texto, x: c.x, y: c.y, lado: c.w, alto: c.h });
const EL: Partial<Record<Entidad['tipo'], string>> = { recibo: 'El Recibo', tanque: 'El tanque', biorreactor: 'El biorreactor', cofermentador: 'El cofermentador', tostador: 'El tostador', muelle: 'El Despacho', camas: 'Las camas africanas' };
const nombre = (e: Entidad) => EL[e.tipo] ?? `La ${EDIFICIOS[e.tipo].nombre.toLowerCase()}`;
const estan = (e: Entidad) => (e.tipo === 'camas' ? 'están llenas' : ['recibo', 'tanque', 'biorreactor', 'cofermentador', 'tostador'].includes(e.tipo) ? 'está lleno' : 'está llena');
const les = (e: Entidad) => (e.tipo === 'camas' ? 'les' : 'le');

/** De dónde toma y dónde suelta un brazo. */
export const puntas = (m: Mundo, b: Brazo) => m.puntas(b);

/** Lo que frena la finca. Recuerda cuándo vio cada pieza, para no regañar por lo recién puesto. */
export class Avisos {
  private vistas = new Map<Entidad | Campo, number>();
  constructor(private readonly mundo: Mundo) {}

  /** De lo más urgente a lo menos, máximo `tope`. */
  revisar(tope = 3): Aviso[] {
    const m = this.mundo, vivas = new Map<Entidad | Campo, number>(), lista: Aviso[] = [];
    const piezas = [...m.entidades.values()].filter((e) => esBrazo(e) || e.tipo === 'recibo' || e.tipo === 'muelle' || esMaquina(e));
    for (const e of [...piezas, ...m.campos.filter((c) => c.variedad)]) vivas.set(e, this.vistas.get(e) ?? m.tick);
    this.vistas = vivas;
    const madura = (e: Entidad | Campo) => m.tick - (vivas.get(e) ?? m.tick) >= ESPERA;

    // Por dónde sale y entra lo de cada pieza.
    const salen = new Map<Entidad, Brazo[]>(), entran = new Set<Entidad>(), sueltos: Aviso[] = [];
    for (const b of piezas) if (esBrazo(b)) {
      const { origen, destino } = puntas(m, b);
      if (origen) { const s = salen.get(origen); if (s) s.push(b); else salen.set(origen, [b]); }
      if (destino && 'tipo' in destino && destino.tipo !== 'campo') entran.add(destino as Entidad);
      if (m.tick - (vivas.get(b) ?? m.tick) >= 160 && m.malPuesto(b) !== null) sueltos.unshift(enCasilla(b, 'Un brazo quedó al revés: gíralo y se acomoda'));
      else if ((!origen || !destino) && madura(b)) sueltos.push(enCasilla(b, !origen && !destino ? 'Un brazo no toca nada: ponlo entre dos piezas' : !origen ? 'Un brazo no tiene de dónde tomar' : 'Un brazo no tiene dónde soltar'));
    }
    const siguientes = (e: Entidad): Entidad[] => esBanda(e)
      ? [...(salen.get(e) ?? []), ...[e.siguiente, ...e.salidas.map((s) => s.banda)].filter((b): b is Banda => !!b)]
      : esBrazo(e) ? [puntas(m, e).destino].filter((d): d is Entidad => !!d && (d as { tipo: string }).tipo !== 'campo') : salen.get(e) ?? [];
    const llena = (e: Entidad) => e.tipo === 'muelle' ? e.total >= 2 * transporteDe(e).carga : esMaquina(e) || e.tipo === 'recibo' ? (e.uso.eficiencia?.llena ?? 0) >= LLENA : false;
    /** Una pieza llena más adelante ya explica el trancón. */
    const culpaAjena = (e: Entidad) => {
      const vistos = new Set<Entidad>([e]), cola = siguientes(e);
      for (let s = cola.pop(); s; s = cola.pop()) {
        if (vistos.has(s)) continue;
        vistos.add(s);
        if (llena(s)) return true;
        if (!esMaquina(s) && s.tipo !== 'muelle') cola.push(...siguientes(s));
      }
      return false;
    };

    for (const r of m.recibos) if (madura(r)) {
      if (r.estado === 'sin-gente') lista.push(enCasilla(r, 'El Recibo no tiene gente: pon una casa de trabajadores'));
      else if (r.estado === 'sin-lotes') lista.push(enCasilla(r, 'El Recibo no tiene café sembrado cerca'));
    }
    if (m.sinPuesto) { const c = [...m.casas].at(-1)!; lista.push(enCasilla(c, `${m.sinPuesto === 1 ? 'Hay 1 trabajador' : `Hay ${m.sinPuesto} trabajadores`} sin puesto: ${m.topePiezas ? 'mejora un Recibo o pon otro' : 'pon otro Recibo'}`)); }
    for (const c of m.campos) if (c.variedad && madura(c)) {
      if (c.variedad === 'geisha' && c.efecto <= 0 && !c.abonoPremium !== !c.fertilizante) lista.push(enCampo(c, `A ${c.nombre} le falta ${c.fertilizante ? 'abono premium: sale de la compostera con pulpa y cisco, o tráelo de la Tienda en nivel 2' : 'fertilizante: tráelo de la Tienda en nivel 3, con un brazo'}`));
      if (c.edad >= MATA.crece && ![...m.recibos].some((r) => camposCerca(m, r).includes(c))) lista.push(enCampo(c, `Nadie cosecha ${c.nombre}: pon un Recibo cerca`));
      else if (c.roya > ROYA.ticks * 0.3 && c.efecto <= 0) lista.push(enCampo(c, `${c.nombre} tiene roya: ${c.variedad === 'geisha' ? 'con abono premium y fertilizante no le vuelve; fumigar dura poco' : c.variedad === 'sl28' ? 'con abono premium no le vuelve; fumigar dura poco' : 'con abono no le vuelve; fumigar dura poco'}`));
    }
    for (const e of piezas) {
      if (esBrazo(e) || !madura(e)) continue;
      if (empaca(e) && !e.filtro && e.mezcla !== undefined && m.tick - e.mezcla < 1200) { lista.push(enCasilla(e, `A la ${EDIFICIOS[e.tipo].nombre.toLowerCase()} le llegan productos distintos: pon una para cada uno`)); continue; }
      if (e.tipo === 'cofermentador' && m.sinFruta(e) && e.estado === 'falta-insumo' && (e.entrada.cereza ?? 0) > 0) { lista.push(enCasilla(e, 'Al cofermentador le falta fruta: pídela en la Tienda y ponle un brazo')); continue; }
      // Sale hacia donde no lo reciben: decir que «no alcanza» confundía.
      const brazos = salen.get(e), mal = brazos?.length ? malDestino(m, brazos[0]!) : null;
      if (mal && llena(e) && brazos!.every((b) => malDestino(m, b))) { lista.push(enCasilla(e, mal.dice)); continue; }
      const de = esMaquina(e) && llena(e) ? m.llenaDe(e) : null;
      if (de === 'pulpa' || de === 'cisco' || de === 'pasilla') { lista.push(enCasilla(e, `${nombre(e)} ${estan(e)} de ${NOMBRE_OBJETO[de].toLowerCase()}: ${de === 'pasilla' ? 'ensácala o tuéstala' : `${de === 'pulpa' ? 'llévala' : 'llévalo'} a una ${m.mejoras.has('abono') ? 'compostera' : 'bodega'}`}`)); continue; }
      if (de === 'abono' || de === 'abonoPremium') { lista.push(enCasilla(e, 'La compostera está llena de abono: llévalo con un brazo hasta las matas, o ensácalo y véndelo')); continue; }
      if (llena(e) && !salen.get(e)?.some((b) => b.exceso && b.fase !== 'soltar') && !culpaAjena(e)) lista.push(enCasilla(e, e.tipo === 'muelle' ? 'El Despacho no da abasto: pon otro al lado' : salen.has(e) ? `${nombre(e)} ${estan(e)}: lo que sigue no alcanza a recibir` : `${nombre(e)} ${estan(e)}: nadie ${les(e)} saca el café`));
      else if (e.tipo !== 'recibo' && (e.uso.eficiencia?.falta ?? 0) >= SIN_NADA && !entran.has(e)) lista.push(enCasilla(e, `A ${nombre(e).replace(/^./, (l) => l.toLowerCase())} no ${les(e)} llega nada: ponle un brazo`));
    }
    lista.push(...sueltos);
    // Lo mismo dicho dos veces no ayuda: queda el primero, con cuántos más hay.
    const juntos = new Map<string, { a: Aviso; n: number }>();
    for (const a of lista) { const j = juntos.get(a.texto); if (j) j.n++; else juntos.set(a.texto, { a, n: 1 }); }
    for (const c of m.campos) if (c.variedad && madura(c) && maduras(c) >= c.matas.length * 0.85 && [...m.recibos].some((r) => camposCerca(m, r).includes(c) && r.recolectores.length && suma(r.salida) < cupoRecibo(r) * 0.9)) { const a = enCampo(c, `En ${c.nombre} sobra café maduro: ${m.sinPuesto ? 'faltan puestos en el Recibo' : 'falta gente'}`); juntos.set(a.texto, { a, n: 1 }); }
    return [...juntos.values()].slice(0, tope).map(({ a, n }) => (n > 1 ? { ...a, texto: `${a.texto} (hay ${n})` } : a));
  }
}
