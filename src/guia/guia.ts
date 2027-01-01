import { version } from '../../package.json';
import { LOCAL, PROD } from '../render/marcas/arte.js';
import { CIFRAS } from './cifras';
import { RETRATO } from './retrato.js';
import { MECEDORA_CUERDAS } from '../render/marcas/casa.js';
import { NOVEDADES } from '../data/novedades';
import '@fontsource-variable/bricolage-grotesque';
import './guia.css';
import { botonQueSuena } from './suena';
import { CADENAS, esGancho, esLargo, esTipoBrazo, esEmpaque, envaseDe, COMPRADORES, COSTO, INSUMOS, deVariedad, EDIFICIOS, empacadoDe, ETAPAS as ETAPAS_PIEZA, mueve, NOMBRE_OBJETO, pesoDe, PISTAS, pistasDe, precioCon, precioNivel, verNivel, RECETAS, SIEMBRA, VARIEDADES, type IdComprador, type Receta, type TipoBanda, type TipoBase, type TipoBrazo, type TipoCostal, type TipoEdificio, type TipoMaquina, type TipoObjeto, type Variedad } from '../data/catalogo';
import { INICIALES, MEJORAS, type IdMejora } from '../data/mejoras';
import { NIVELES, seAprende, topeFinca } from '../data/niveles';
import { TAMANO_DE, COSAS, cosasPara, CUARTOS, esMascota, hitosDe, MARCAS, MUESTRA_MEJORA, pinturasDe, PRECIO_PINTURA, TAMANOS, topeCasa, type IdCosa } from '../data/casa';
import { FINCA, type IdFinca } from '../data/finca';
import { fachada, miniatura } from '../render/casona';
import { abierta } from '../save/fincas';
import { Atlas } from '../render/atlas';
import { GRUPOS, grupoDe, ORDEN } from '../data/menu';
import { adornosDe, baseDe, iconoDespacho, nivelCara } from '../render/caras';
import { DISENOS, pintarFigura } from '../render/maquinas';

const NOMBRE_MEJORA: Record<IdFinca, string> = { almuerzo: 'Almuerzo', descanso: 'Descanso', canastos: 'Canastos', camarotes: 'Camarotes', luna: 'Cuidado de las matas', sombra: 'Sombra', mecanico: 'Mecánico', fama: 'Fama' };
const atlas = new Atlas(), raiz = document.getElementById('guia')!;
const crear = <K extends keyof HTMLElementTagNameMap>(t: K, clase = '', texto = '') => { const e = document.createElement(t); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; };
const numero = (n: number) => Math.round(n).toLocaleString('de-DE');
const decimal = (n: number) => (Math.round(n * 10) / 10).toLocaleString('de-DE');

const ETAPAS = ['Preparar', 'Fermentar', 'Lavar', 'Secar', 'Trillar', 'Escoger', 'Tostar', 'Empacar'] as const;
const ETAPA: Partial<Record<TipoMaquina, number>> = { despulpadora: 0, despulpadoraHoney: 0, tanque: 1, biorreactor: 1, cofermentador: 1, lavadora: 2, marquesina: 3, camas: 3, secadora: 3, trilladora: 4, zaranda: 5, escogida: 5, tostador: 6, ensacadora: 7, empacadora: 7, dosificadora: 7 };
/** Hasta qué finca se muestra: lo de más adelante no se nombra, para no marear. */
const ABIERTAS = NIVELES.filter(abierta), pedida = NIVELES.findIndex((n) => n.id === new URLSearchParams(location.search).get('finca'));
let finca = pedida >= 0 ? pedida : ABIERTAS.length - 1;
const dentro = parent !== window;
const sabe = (id: IdMejora) => NIVELES.indexOf(seAprende(id)) <= finca;
const tiene = (t: TipoEdificio) => INICIALES.includes(t) || MEJORAS.some((x) => x.abre.includes(t) && sabe(x.id));
const variedades = () => (Object.keys(VARIEDADES) as Variedad[]).filter((v) => !VARIEDADES[v].mejora || sabe(VARIEDADES[v].mejora));
const compradores = () => NIVELES[finca]!.compradores;
type Fruta = 'naranja' | 'maracuya' | 'lulo';
type Paso = [TipoMaquina, TipoBase];
interface Ruta { nombre: string; dice: string; pasos: Paso[] }
const LAVADO: Paso[] = [['despulpadora', 'baba'], ['tanque', 'fermentada'], ['lavadora', 'humedo']], VERDE: Paso[] = [...LAVADO, ['marquesina', 'seco'], ['trilladora', 'verde']], SUPREMO: Paso[] = [...VERDE, ['zaranda', 'excelso'], ['zaranda', 'supremo']];
const RUTAS: { grupo: string; dice: string; rutas: Ruta[] }[] = [
  { grupo: 'Lavado', dice: 'Se quita la pulpa, se fermenta la baba y se lava. Es el camino clásico de Colombia, y se puede vender en cada parada.', rutas: [
    { nombre: 'Cereza', dice: 'Tal como la cogen', pasos: [] },
    { nombre: 'Pergamino húmedo', dice: 'Lavado, sin secar', pasos: LAVADO },
    { nombre: 'Pergamino seco', dice: 'Como lo compran en el pueblo', pasos: VERDE.slice(0, 4) },
    { nombre: 'Café verde', dice: 'Trillado, para exportar', pasos: VERDE },
    { nombre: 'Excelso', dice: 'Una pasada por la zaranda', pasos: SUPREMO.slice(0, 6) },
    { nombre: 'Supremo', dice: 'Doble selección: dos pasadas', pasos: SUPREMO },
    { nombre: 'Tostado', dice: 'Supremo tostado en la finca', pasos: [...SUPREMO, ['tostador', 'tostado']] } ] },
  { grupo: 'Honey', dice: 'La despulpadora de honey deja la baba pegada al grano, sin lavarla: sale menos pulpa y se seca sin tanque ni lavadora.', rutas: [
    { nombre: 'Honey', dice: 'Seca más lento que el lavado', pasos: [['despulpadoraHoney', 'babaHoney'], ['camas', 'secoHoney'], ['trilladora', 'verdeHoney']] },
    { nombre: 'Honey selecto', dice: 'Escogido a mano', pasos: [['despulpadoraHoney', 'babaHoney'], ['camas', 'secoHoney'], ['trilladora', 'verdeHoney'], ['escogida', 'selHoney']] },
    { nombre: 'Honey tostado', dice: 'Selecto tostado en la finca', pasos: [['despulpadoraHoney', 'babaHoney'], ['camas', 'secoHoney'], ['trilladora', 'verdeHoney'], ['escogida', 'selHoney'], ['tostador', 'tostHoney']] } ] },
  { grupo: 'Natural', dice: 'La cereza se seca entera. Pide pocas máquinas, pero no deja pulpa para abono.', rutas: [
    { nombre: 'Natural', dice: 'Al sol, con todo y cáscara', pasos: [['camas', 'secoNatural'], ['trilladora', 'verdeNatural']] },
    { nombre: 'Natural selecto', dice: 'Escogido a mano', pasos: [['camas', 'secoNatural'], ['trilladora', 'verdeNatural'], ['escogida', 'selNatural']] },
    { nombre: 'Natural tostado', dice: 'Selecto tostado en la finca', pasos: [['camas', 'secoNatural'], ['trilladora', 'verdeNatural'], ['escogida', 'selNatural'], ['tostador', 'tostNatural']] },
    { nombre: 'Natural anaeróbico', dice: 'Antes fermenta sin oxígeno', pasos: [['biorreactor', 'cerezaBio'], ['camas', 'secoBio'], ['trilladora', 'verdeBio']] },
    { nombre: 'Anaeróbico selecto', dice: 'Escogido a mano', pasos: [['biorreactor', 'cerezaBio'], ['camas', 'secoBio'], ['trilladora', 'verdeBio'], ['escogida', 'selBio']] },
    { nombre: 'Anaeróbico tostado', dice: 'Selecto tostado en la finca', pasos: [['biorreactor', 'cerezaBio'], ['camas', 'secoBio'], ['trilladora', 'verdeBio'], ['escogida', 'selBio'], ['tostador', 'tostBio']] } ] },
  { grupo: 'Cofermentado', dice: 'La cereza fermenta con fruta de la Tienda. Le da sabor a un café sencillo: no es el más caro, pero sale rápido.', rutas: [
    { nombre: 'Cofermentado', dice: 'Con la fruta que escojas arriba', pasos: [['cofermentador', 'cerezaCofer'], ['secadora', 'secoCofer'], ['trilladora', 'verdeCofer']] },
    { nombre: 'Cofermentado tostado', dice: 'Directo al tostador, sin escoger', pasos: [['cofermentador', 'cerezaCofer'], ['secadora', 'secoCofer'], ['trilladora', 'verdeCofer'], ['tostador', 'tostCofer']] } ] },
];

let fruta: Fruta = 'naranja', nivelRuta = 0;
/** Lo que cuesta una máquina ya subida al nivel que se está mirando. */
const costoEn = (t: TipoMaquina) => { let c: number = COSTO[t]; for (let n = 0; n < nivelRuta; n++) c += precioNivel({ tipo: t, nivel: { ritmo: n } }, 'ritmo') ?? 0; return c; };
const tarda = (r: Receta) => r.ticks / PISTAS.ritmo.valores[nivelRuta]!;
const receta = (m: TipoMaquina, entra: TipoBase, sale: TipoBase) => RECETAS[m].find((r) => r.entra[entra] && r.sale[sale] && (m !== 'cofermentador' || r.entra[fruta]))!;
interface Tramo { maquina: TipoMaquina; sale: TipoBase; receta: Receta; kilos: number }
interface Hecha { ruta: Ruta; tramos: Tramo[]; costal: TipoBase; kilos: number; minutos: number; costo: number; nivel: number }
let bolsa: 'kilo' | '250' = 'kilo';
/** Sigue 100 kg de cereza por la ruta, con las mismas recetas del juego. */
function recorrer(ruta: Ruta): Hecha {
  let hay: TipoBase = 'cereza', kilos = 100, minutos = 0, costo = 0;
  const usa = new Set<IdMejora>(), abre = (t: TipoEdificio) => { const x = MEJORAS.find((o) => o.abre.includes(t)); if (x) usa.add(x.id); };
  const tramos = ruta.pasos.map(([pide, sale]): Tramo => {
    // Sin camas africanas, el honey se seca en la marquesina.
    const maquina = pide === 'camas' && sale === 'secoHoney' && !tiene('camas') ? 'marquesina' : pide;
    const r = receta(maquina, hay, sale);
    kilos *= r.sale[sale]! / r.entra[hay]!; minutos += tarda(r) / 1200; costo += costoEn(maquina); hay = sale; if (sale !== 'secoHoney') abre(maquina); if (r.mejora) usa.add(r.mejora);
    return { maquina, sale, receta: r, kilos };
  });
  const en: TipoMaquina = !RECETAS.empacadora.some((r) => r.entra[hay]) ? 'ensacadora' : bolsa === '250' && sabe('marca') ? 'dosificadora' : 'empacadora';
  const empaque = RECETAS[en].find((r) => r.entra[hay])!; costo += costoEn(en);
  if (empaque.mejora) usa.add(empaque.mejora);
  const costal = Object.keys(empaque.sale)[0] as TipoBase;
  tramos.push({ maquina: en, sale: costal, receta: empaque, kilos });
  return { ruta, tramos, costal, kilos, minutos: minutos + tarda(empaque) / 1200, costo, nivel: Math.max(0, ...[...usa].map((id) => NIVELES.indexOf(seAprende(id)))) };
}
const hechas = () => RUTAS.map((g) => ({ ...g, rutas: g.rutas.map(recorrer).filter((h) => h.nivel <= finca) })).filter((g) => g.rutas.length);
/** Las etapas por las que pasa algún café de esta finca. */
let visibles: number[] = [];
const columnas = () => `64px ${visibles.map((e) => (e === 5 ? 'minmax(0, 1.75fr)' : 'minmax(0, 1fr)')).join(' ')} 72px`;
/** Lo que se va en fruta por cada 100 kg de cereza. */
const enFruta = (h: Hecha) => { const k = h.tramos.findIndex((t) => t.maquina === 'cofermentador'), r = h.tramos[k]?.receta; return r ? 100 / r.entra.cereza! * r.entra[fruta]! * INSUMOS[fruta].precio : 0; };

let variedad: Variedad = 'castillo', comprador: IdComprador | 'mejor' = 'mejor', abiertaEn: 'rutas' | 'edificios' | 'casa' | 'novedades' | 'autor' = location.hash === '#autor' ? 'autor' : location.hash.startsWith('#edificios') ? 'edificios' : location.hash === '#novedades' ? 'novedades' : location.hash === '#casa' ? 'casa' : 'rutas';
const paga = (h: Hecha) => {
  const t = deVariedad(h.costal, variedad) as TipoCostal;
  const quien = comprador === 'mejor' ? compradores().reduce((a, b) => (precioCon(b, t) > precioCon(a, t) ? b : a)) : comprador;
  const costal = precioCon(quien, t) * (1 + empacadoDe({ nivel: { ritmo: nivelRuta } }));
  return { quien, costal, total: costal * h.kilos / pesoDe(t) };
};

type Viva = { pinta: (t: number) => void; visible: boolean };
const vivas = new Map<HTMLCanvasElement, Viva>();
const calma = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const ojo = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((es) => { for (const e of es) { const v = vivas.get(e.target as HTMLCanvasElement); if (v) v.visible = e.isIntersecting; } }, { rootMargin: '80px' });
let latiendo = 0, ultimoLatido = 0;
function latido(ahora: number) {
  requestAnimationFrame(latido);
  if (ahora - ultimoLatido < (fino ? 66 : 42)) return;
  ultimoLatido = ahora;
  for (const [c, v] of vivas) {
    if (!c.isConnected) { vivas.delete(c); ojo?.unobserve(c); continue; }
    if (v.visible) v.pinta(ahora / 1000);
  }
}
function ponerViva(c: HTMLCanvasElement, pinta: (t: number) => void) {
  pinta(0);
  if (calma) return;
  const v: Viva = { pinta, visible: true }; vivas.set(c, v); ojo?.observe(c);
  if (!latiendo) { latiendo = requestAnimationFrame(latido); }
}

function lienzo(tipo: TipoEdificio, niveles: Record<string, number>, lado = 112): HTMLCanvasElement {
  if (tipo in DISENOS) {
    const c = crear('canvas'), nivel = nivelCara(tipo, niveles), extras = adornosDe(niveles).map((a) => atlas.icono(a, 128));
    ponerViva(c, (t) => {
      pintarFigura(c, tipo, nivel, lado, t);
      if (extras.length) { const g = c.getContext('2d')!; for (const e of extras) g.drawImage(e, 0, 0, 128, 128); }
    });
    return c;
  }
  const n = Object.values(niveles)[0] ?? 0, c = crear('canvas'), g = c.getContext('2d')!;
  c.width = c.height = lado;
  const base = tipo === 'banda' ? `banda${n ? `-${n}` : ''}-recta-6` : tipo === 'casa' || tipo === 'bodega' ? baseDe(tipo, niveles) : tipo === 'subterraneo' ? `tapa-entra${n ? `-${n}` : ''}` : tipo === 'garrucha' ? `tapa-garrucha-entra${n ? `-${n}` : ''}` : tipo === 'puente' || tipo === 'divisor' || tipo === 'filtro' ? `tapa-${tipo}` : tipo in SIEMBRA ? `${tipo}-3` : tipo;
  if (esTipoBrazo(tipo)) {
    const s = n ? `-${n}` : '', ancho = esLargo(tipo) ? 100 : 84;
    g.drawImage(atlas.icono(`${tipo}-base${s}`, 64), 4, 24); g.drawImage(atlas.icono(`${tipo}-brazo${s}`, ancho), esLargo(tipo) ? 12 : 24, 55 - ancho / 2);
    if (esGancho(tipo)) { g.drawImage(atlas.icono('aro-gancho', 64), 4, 24); g.drawImage(atlas.icono('cereza', 28), 22, 42); }
    return c;
  }
  if (tipo === 'subterraneo' || tipo === 'puente' || tipo === 'garrucha') g.drawImage(atlas.icono(`banda${n ? `-${n}` : ''}-recta-6`, lado), 0, 0);
  g.drawImage(atlas.icono(base, lado), 0, 0);
  for (const a of adornosDe(niveles)) g.drawImage(atlas.icono(a, lado), 0, 0);
  if (tipo === 'filtro') g.drawImage(atlas.icono('cereza', lado * 0.42), lado * 0.29, lado * 0.28);
  if (tipo === 'muelle') iconoDespacho(atlas, g, niveles, lado);
  if (tipo === 'bodega') g.drawImage(atlas.icono('letrero-vacio', lado * 0.44), lado * 0.28, lado * 0.15);
  return c;
}

function botones<T extends string>(titulo: string, lista: readonly (readonly [T, string])[], vale: () => T, poner: (x: T) => void) {
  const caja = crear('div', 'botones'); caja.setAttribute('role', 'group'); caja.setAttribute('aria-label', titulo);
  caja.append(crear('span', '', titulo));
  for (const [id, nombre] of lista) { const b = crear('button', '', nombre); b.setAttribute('aria-pressed', String(vale() === id)); b.onclick = () => { poner(id); pintar(); }; caja.append(b); }
  return caja;
}
const minutos = (t: number) => (t < 1200 ? `${decimal(t / 20)} s` : `${decimal(t / 1200)} min`);
const lista = (i: Receta['entra']) => (Object.entries(i) as [TipoObjeto, number][]).map(([t, n]) => `${n} ${NOMBRE_OBJETO[t].toLowerCase()}`).join(' + ');

function filaRuta(h: Hecha, tope: number, detalle: HTMLElement) {
  const f = crear('article', 'ruta'), p = paga(h), cab = crear('div', 'quien');
  cab.append(crear('h3', '', h.ruta.nombre), crear('p', '', h.ruta.dice), crear('span', `nivel n${h.nivel}`, NIVELES[h.nivel]!.nombre));
  const via = crear('div', 'via'); via.style.gridTemplateColumns = columnas();
  const punta = (t: TipoBase, texto: string, col: number, clase: string) => { const d = crear('div', `punta ${clase}`); d.style.gridColumn = String(col); d.append(atlas.icono(deVariedad(t, variedad), 72), crear('small', '', texto)); return d; };
  via.append(punta('cereza', '100 kg', 1, 'inicio'));
  for (const [k, e] of visibles.entries()) {
    const aqui = h.tramos.filter((t) => ETAPA[t.maquina] === e), celda = crear('div', aqui.length ? 'celda' : 'celda sola'); celda.style.gridColumn = String(k + 2);
    for (const t of aqui) {
      const b = crear('button', 'maquina'), sale = crear('span', 'sale');
      sale.append(atlas.icono(deVariedad(t.sale, variedad), 48), crear('small', '', esEmpaque(t.maquina) ? `× ${decimal(t.kilos / pesoDe(t.sale))}` : `${decimal(t.kilos)} kg`));
      b.append(lienzo(t.maquina, { ritmo: nivelRuta }, 96), sale); b.title = EDIFICIOS[t.maquina].nombre; b.setAttribute('aria-label', `${EDIFICIOS[t.maquina].nombre}: sale ${NOMBRE_OBJETO[t.sale]}`);
      b.onclick = () => {
        for (const x of raiz.querySelectorAll('.maquina.viva')) x.classList.remove('viva');
        b.classList.add('viva'); const extra = (Object.keys(t.receta.sale) as TipoObjeto[]).filter((o) => o !== t.sale);
        detalle.replaceChildren(lienzo(t.maquina, { ritmo: nivelRuta }, 96), crear('strong', '', `${EDIFICIOS[t.maquina].nombre}${nivelRuta ? `, nivel ${nivelRuta + 1}` : ''}`), crear('p', '', `${EDIFICIOS[t.maquina].descripcion}`), crear('p', 'cifra', `${lista(t.receta.entra)} → ${lista(t.receta.sale)} en ${minutos(tarda(t.receta))}.${extra.length ? ` También sale ${extra.map((o) => NOMBRE_OBJETO[o].toLowerCase()).join(' y ')}.` : ''} Cuesta ${numero(costoEn(t.maquina))}${nivelRuta ? ' con sus mejoras' : ''}.`));
        detalle.hidden = false;
      };
      celda.append(b);
    }
    via.append(celda);
  }
  via.append(punta(h.costal, `${decimal(h.kilos)} kg`, visibles.length + 2, 'final'));
  const cifras = crear('div', 'cifras'), barra = crear('div', 'barra'), lleno = crear('i');
  lleno.style.width = `${p.total / tope * 100}%`; barra.append(lleno);
  const plata = crear('strong', '', p.costal ? numero(p.total) : 'No lo compra');
  cifras.append(plata, barra, crear('small', '', p.costal ? `${comprador === 'mejor' ? `${COMPRADORES[p.quien].nombre}: ` : ''}${numero(p.costal)} por ${envaseDe(h.costal)}` : ''), crear('small', '', `${decimal(h.minutos)} min · máquinas por ${numero(h.costo)}${enFruta(h) ? ` · fruta por ${numero(enFruta(h))}` : ''}`));
  f.append(cab, via, cifras);
  return f;
}

function rutas() {
  const HECHAS = hechas(); visibles = ETAPAS.map((_, e) => e).filter((e) => HECHAS.some((g) => g.rutas.some((h) => h.tramos.some((t) => ETAPA[t.maquina] === e))));
  const s = crear('section'), tope = Math.max(...HECHAS.flatMap((g) => g.rutas.map((h) => paga(h).total))), detalle = crear('aside', 'detalle'); detalle.hidden = true; detalle.setAttribute('aria-live', 'polite');
  const mandos = crear('div', 'mandos');
  if (variedades().length > 1) mandos.append(botones('Café', variedades().map((v) => [v, VARIEDADES[v].nombre] as const), () => variedad, (v) => { variedad = v; }));
  mandos.append(botones('Le vendes a', [['mejor', 'El que mejor pague'], ...compradores().map((c) => [c, COMPRADORES[c].nombre.replace(/^La |^El /, '').replace(/^./, (l) => l.toUpperCase())] as const)] as const, () => comprador, (c) => { comprador = c; }));
  const sube = NIVELES[finca]!.piezas;
  if (sube) mandos.append(botones('Máquinas', Array.from({ length: sube + 1 }, (_, n) => [String(n), `Nivel ${n + 1}`] as const), () => String(nivelRuta), (n) => { nivelRuta = Number(n); }));
  if (tiene('dosificadora')) mandos.append(botones('Tostado en bolsa', [['kilo', 'De un kilo'], ['250', 'De 250 g']] as const, () => bolsa, (b) => { bolsa = b; }));
  const etapas = crear('div', 'etapas'), via = crear('div', 'via'); via.style.gridTemplateColumns = columnas();
  via.append(crear('span', '', 'Coger'), ...visibles.map((e) => crear('span', '', ETAPAS[e])), crear('span', '', 'Vender')); etapas.append(crear('div'), via, crear('span', 'dice', 'Lo que dan 100 kg de cereza'));
  s.append(mandos, etapas);
  for (const g of HECHAS) { const t = crear('header', 'proceso'); t.append(crear('h2', '', g.grupo), crear('p', '', g.dice));
    if (g.grupo === 'Cofermentado') {
      const menu = botones('Fermentar con', (['naranja', 'maracuya', 'lulo'] as const).map((f) => [f, NOMBRE_OBJETO[f]] as const), () => fruta, (f) => { fruta = f; });
      for (const [i, f] of (['naranja', 'maracuya', 'lulo'] as const).entries()) menu.querySelectorAll('button')[i]!.prepend(atlas.icono(f, 44));
      t.append(menu, crear('p', 'fruta', `${INSUMOS[fruta].dice} Se consigue en ${CADENAS[INSUMOS[fruta].nivel]!.nombre}, la Tienda en nivel ${INSUMOS[fruta].nivel + 1}.`));
      if (variedad !== 'castillo') t.append(crear('p', 'fruta', `Con ${VARIEDADES[variedad].nombre} casi no pagan más: la fruta tapa la variedad.`));
    } s.append(t, ...g.rutas.map((h) => filaRuta(h, tope, detalle))); }
  const v = VARIEDADES[variedad];
  s.append(crear('p', 'nota', `${v.rinde < 1 ? `Ojo: la mata de ${v.nombre} da ${Math.round(v.rinde * 100)} kg por cada 100 de una de Castillo, así que juntar la cereza demora más. ` : ''}${variedad === 'geisha' ? 'Solo se abona con abono premium y fertilizante de la Tienda a la vez. ' : variedad === 'sl28' ? 'Solo recibe abono premium. ' : ''}El tiempo es el de una tanda por cada máquina${nivelRuta ? `, todas en nivel ${nivelRuta + 1}` : sube ? ', sin mejorar' : ''}.${nivelRuta ? ` La máquina que empaca, en este nivel, sube el pago un ${Math.round(empacadoDe({ nivel: { ritmo: nivelRuta } }) * 100)} %.` : ''}${tiene('secadora') ? ' El lavado y el anaeróbico también se pueden secar en la secadora, en la mitad del tiempo.' : ''}${tiene('camas') ? ' El honey y el natural también se secan en la marquesina, más despacio.' : ''}`));
  const sobras = crear('header', 'proceso'); sobras.append(crear('h2', '', 'Lo que sobra también sirve'), crear('p', '', 'Si uno de estos restos se llena, la máquina para: dale salida con un brazo.'));
  const fila = crear('div', 'sobras');
  for (const [de, m, a, dice] of [[['pulpa'], 'compostera', 'abono', 'Abono normal: el café da un 66 % más.'], [['pulpa', 'cisco'], 'compostera', 'abonoPremium', 'Las dos juntas en la misma compostera: 10 kg de pulpa con 2 de cisco. El café da más del doble. La Tienda en nivel 2 también lo vende, pero hacerlo sale gratis.'], [['pasilla'], 'tostador', 'corriente', 'La pasilla son los granos partidos o con defecto. Tostada sale el café corriente, el del tinto de tienda: se vende barato, pero no se bota.']] as const) { if (!tiene(m) || (a === 'abonoPremium' && !tiene('trilladora'))) continue; const d = crear('div', 'sobra'), texto = crear('p'); texto.append(crear('strong', '', `${de.map((x) => NOMBRE_OBJETO[x]).join(' + ').replace('+ C', '+ c')} → ${NOMBRE_OBJETO[a].toLowerCase()}`), crear('span', '', dice)); const de2 = crear('div', 'junta'); de2.append(...de.map((x) => atlas.icono(x, 64))); d.append(de2, lienzo(m, { ritmo: nivelRuta }, 80), atlas.icono(a, 64), texto); fila.append(d); }
  s.append(sobras, fila, losCompradores(), detalle);
  return s;
}

function edificios() {
  const s = crear('section', 'edificios'), sube = NIVELES[finca]!.piezas;
  s.append(crear('p', 'nota', sube ? `Toca una pieza ya puesta para mejorarla${sube < 2 ? ', hasta el nivel 2 en esta finca' : ''}. Cada nivel se compra aparte, se nota en el dibujo y se devuelve completo si la quitas. Para ponerla ya mejorada, clic derecho en el menú o deja el dedo encima.` : 'Lo que puedes construir en esta finca. Todo lo que quites se devuelve completo.'));
  const tipos = (Object.keys(EDIFICIOS) as TipoEdificio[]).filter((t) => !(t in SIEMBRA) && tiene(t));
  for (const g of [...ORDEN.filter((x) => x !== 'mover'), 'mover'] as const) { // En la guía, primero el café.
    if (!tipos.some((x) => grupoDe(x) === g)) continue;
    s.append(crear('h2', '', GRUPOS[g].nombre));
    const suben = crear('div', 'suben'), fijas = crear('div', 'fijas');
    for (const t of tipos.filter((x) => grupoDe(x) === g)) {
      const f = EDIFICIOS[t], pistas = sube ? pistasDe(t) : [], donde = INICIALES.includes(t) ? 'Desde el comienzo' : `Se aprende ${seAprende(MEJORAS.find((x) => x.abre.includes(t))!.id).donde}`;
      const cab = crear('div', 'cab'); cab.append(crear('h3', '', f.nombre), crear('small', '', `${donde} · cuesta ${numero(COSTO[t])}`), crear('p', '', f.descripcion));
      const a = crear('article', pistas.length ? 'pieza' : 'pieza fija'); a.id = `pieza-${t}`;
      if (!pistas.length) { a.append(lienzo(t, {}), cab); fijas.append(a); continue; }
      const niveles = crear('div', 'niveles');
      niveles.style.gridTemplateColumns = `repeat(${sube + 1}, minmax(0, 1fr))`;
      for (let n = 0; n <= sube; n++) {
        const d = crear('div', `paso p${n}`); d.append(crear('b', '', ETAPAS_PIEZA[t]?.[n] ?? `Nivel ${n + 1}`), lienzo(t, Object.fromEntries(pistas.map((p) => [p, n]))));
        for (const p of pistas) d.append(crear('span', '', p === 'paso' ? `${mueve(t as TipoBanda | TipoBrazo, n)} por minuto` : p === 'gente' ? `${PISTAS[p].valores[n]} recolectores` : p === 'puestos' ? `${PISTAS[p].valores[n]} puestos` : p === 'trato' || p === 'cupo' ? PISTAS[p].ver(PISTAS[p].valores[n]!) : t === 'tienda' ? `Trae ${(Object.keys(INSUMOS) as Fruta[]).filter((q) => INSUMOS[q].nivel === n).map((q) => NOMBRE_OBJETO[q].toLowerCase()).join(' y ')}. Llega en ${verNivel(t, p, n)}` : p === 'ritmo' ? `Velocidad ${verNivel(t, p, n)}` : `${PISTAS[p].nombre}: ${PISTAS[p].ver(PISTAS[p].valores[n]!)}`));
        const precio = n ? pistas.reduce((x, p) => x + precioNivel({ tipo: t, nivel: { [p]: n - 1 } }, p)!, 0) : 0;
        d.append(crear('em', '', n ? `+${numero(precio)} moneda${precio === 1 ? '' : 's'}` : 'Recién puesta')); niveles.append(d);
      }
      a.append(cab, niveles); suben.append(a);
    }
    s.append(suben); if (fijas.childElementCount) s.append(sube ? crear('h4', '', 'Ya vienen completas') : '', fijas);
  }
  return s;
}

/** La casa principal: por fuera, con orgullo; por dentro, con monedas. */
function laCasa() {
  const s = crear('section', 'edificios'), n = NIVELES[finca]!, tope = topeCasa(n);
  s.append(crear('p', 'nota', `Toca la casa en el mapa para entrar. ${n.tope ? 'Adentro están las mejoras de toda la finca, que se pagan con monedas. ' : ''}Por fuera se amplía, se pinta y se decora con orgullo.`));
  const bloque = (titulo: string, dice: string) => { const t = crear('header', 'proceso'); t.append(crear('h2', '', titulo), crear('p', '', dice)); s.append(t); };
  const tarjeta = (dibujo: string, nombre: string, dice: string, vale: string, clase = '') => { const a = crear('article', `cosa ${clase}`), d = crear('span', 'dibujo'), t = crear('div'); d.innerHTML = dibujo; t.append(crear('h3', '', nombre), crear('p', '', dice), crear('em', '', vale)); a.append(d, t); return a; };

  bloque('La casa crece', 'Cada finca tiene su propia casa, con la arquitectura de su región. Al ampliarla se abren cuartos, y en cada cuarto hay mejoras para la finca.');
  const abre = (k: number) => { const c = [...new Set((Object.keys(FINCA) as IdFinca[]).filter((x) => topeFinca(n, x) && TAMANO_DE[MUESTRA_MEJORA[x].cuarto] === k).map((x) => CUARTOS[MUESTRA_MEJORA[x].cuarto].toLowerCase()))]; return c.length ? ` Abre: ${c.join(' y ')}.` : ''; };
  const casa = crear('article', 'pieza'), pasos = crear('div', 'niveles');
  pasos.style.gridTemplateColumns = `repeat(auto-fit, minmax(${tope > 2 ? 130 : 110}px, 1fr))`;
  for (const [k, t] of TAMANOS.slice(0, tope + 1).entries()) { const d = crear('div', `paso p${Math.min(k, 2)}`), dibujo = crear('span'); dibujo.innerHTML = `<svg viewBox="0 -20 400 280" width="100%" aria-hidden="true">${fachada(n.region, k, 0)}</svg>`; d.append(crear('b', '', t.nombre), dibujo, crear('span', '', t.dice + abre(k)), crear('em', '', k ? `${t.precio} de orgullo` : 'Al llegar')); pasos.append(d); }
  casa.append(pasos); s.append(casa);

  bloque('Colores', 'Cada pintura se paga una sola vez. Después la cambias gratis.');
  const pinturas = crear('article', 'pieza'), colores = crear('div', 'niveles'); colores.style.gridTemplateColumns = 'repeat(auto-fit, minmax(130px, 1fr))';
  for (const [k, t] of pinturasDe(n.region).entries()) { const d = crear('div', 'paso color'), dibujo = crear('span'); dibujo.innerHTML = `<svg viewBox="0 -20 400 280" width="100%" aria-hidden="true">${fachada(n.region, Math.min(1, tope), k)}</svg>`; d.append(crear('b', '', t.nombre), dibujo, crear('em', '', k ? `${PRECIO_PINTURA[k]} de orgullo` : 'Al llegar')); colores.append(d); }
  pinturas.append(colores); s.append(pinturas);

  const cosas = crear('div', 'cosas'), sueltas = cosasPara(n).filter(esMascota);
  const nace = (id: IdCosa) => ('solo' in COSAS[id] ? ` · solo ${n.donde}` : COSAS[id].desde ? ` · desde ${NIVELES[COSAS[id].desde]!.donde.replace('en ', '')}` : '');
  if (sueltas.length) {
    const una = sueltas.length === 1;
    bloque(una ? 'La mascota' : 'Las mascotas', `En cada finca se estrena una, y se ${una ? 'consigue' : 'consiguen'} con orgullo. ${una ? 'Anda suelta' : 'Andan sueltas'} por el patio y por la finca${sueltas.includes('perro') ? ', y el perro también entra a la casa' : ''}. ${una ? 'Tócala: contesta' : 'Tócalas: contestan'}.`);
    const m = crear('div', 'cosas'); m.append(...sueltas.map((id) => tarjeta(miniatura(id), COSAS[id].nombre, COSAS[id].dice, `${COSAS[id].precio} de orgullo${nace(id)}`, 'mascotas'))); s.append(m);
  }

  if (n.tope) {
    bloque('Por dentro', `Estas sí cambian la finca, y son para siempre. En esta finca llegan hasta el nivel ${n.tope}.${n.adentro ? ` Las demás se consiguen desde ${NIVELES[NIVELES.indexOf(n) + 1]!.donde.replace('en ', '')}.` : ''}`);
    const suben = crear('div', 'suben');
    for (const id of (Object.keys(FINCA) as IdFinca[]).filter((x) => topeFinca(n, x))) {
      const f = FINCA[id], a = crear('article', 'pieza'), cab = crear('div', 'cab'), niveles = crear('div', 'niveles'), hasta = topeFinca(n, id);
      cab.append(crear('h3', '', NOMBRE_MEJORA[id]), crear('small', '', CUARTOS[MUESTRA_MEJORA[id].cuarto]));
      niveles.style.gridTemplateColumns = `repeat(auto-fit, minmax(96px, 1fr))`;
      for (let k = 0; k < hasta; k++) { const d = crear('div', `paso p${Math.min(k, 2)}`), dibujo = crear('span', 'dibujo'); dibujo.innerHTML = miniatura(`${id}-${k + 1}`); d.append(crear('b', '', f.etapas[k]![0]), dibujo, crear('span', '', f.ver(f.valores[k + 1]!)), crear('em', '', `${numero(f.precios[k]!)} monedas`)); niveles.append(d); }
      a.append(cab, niveles); suben.append(a);
    }
    s.append(suben);
  }

  bloque('Para el patio', 'Arrástralas donde quieras: moverlas y guardarlas es gratis.');
  cosas.append(...cosasPara(n).filter((id) => !esMascota(id)).map((id) => tarjeta(miniatura(id), COSAS[id].nombre, COSAS[id].dice, `${COSAS[id].precio} de orgullo${nace(id)}`))); s.append(cosas);

  bloque('Cómo se gana el orgullo', 'Una sola vez por cada logro, y en cada finca se junta aparte. Alcanza para comprarlo todo.');
  const hitos = hitosDe(n), vale = (k: string) => hitos.find((h) => h.id.startsWith(k))?.vale ?? 0, gana = crear('div', 'fijas');
  for (const [nombre, dice, k] of [['Cumplir una meta', 'Las del panel «Metas».', 'meta'], ['Desbloquear algo', 'Lo que se aprende en esta finca, en Mejoras.', 'aprende'], ['Vender', `Al llegar a ${MARCAS.join(', ').replace(/, (\d+)$/, ' y $1')} costales o cajas.`, 'vende']] as const) if (vale(k)) { const a = crear('article', 'pieza gana'), t = crear('div', 'cab'); t.append(crear('h3', '', nombre), crear('p', '', dice)); a.append(crear('strong', '', `+${vale(k)}`), t); gana.append(a); }
  s.append(gana);
  return s;
}

/** Los dibujos que acompañan las novedades. */
function dibujoNuevo(cual: string): HTMLElement {
  const [que, k] = cual.split('-') as [string, string?];
  if (que === 'carro') return atlas.icono(['willys', 'servientrega', 'avianca'][Number(k)]!, 240);
  if (que === 'moto') return atlas.icono('moto', 200);
  // `pieza-brazo-1` es un edificio en su nivel; `icono-lulo`, un dibujo del mapa; `cosa-gallo`, un adorno, y `casa-huila-2`, una fachada con su tamaño.
  const resto = cual.slice(que.length + 1), [de, nivel = 0] = [resto.split('-')[0]!, Number(resto.split('-')[1] ?? 0)];
  if (que === 'pieza') {
    const t = de as TipoEdificio;
    if (t === 'muelle') { const c = crear('canvas'); c.width = c.height = 192; iconoDespacho(atlas, c.getContext('2d')!, { trato: nivel }, 192); return c; }
    return lienzo(t, nivel ? { [t === 'recibo' ? 'oficio' : t === 'casa' ? 'gente' : t === 'bodega' ? 'cupo' : 'ritmo']: nivel } : {}, t in DISENOS || t === 'casa' || t === 'bodega' || t in SIEMBRA ? 240 : 112);
  }
  if (que === 'icono') { const c = atlas.icono(resto, 160); if (!resto.startsWith('adorno')) c.className = 'chico'; return c; }
  if (que === 'cosa' || que === 'casa') { const c = crear('span'); c.innerHTML = que === 'cosa' ? miniatura(de as IdCosa) : `<svg viewBox="0 -20 400 280">${fachada(de as Parameters<typeof fachada>[0], nivel, 0)}</svg>`; return c; }
  if (que === 'producto') { const [w, h, d] = PROD[k as keyof typeof PROD] as unknown as [number, number, string], c = crear('span', 'producto'); c.innerHTML = `<svg viewBox="${-w * 0.04} ${-h * 0.05} ${w * 1.08} ${h * 1.1}">${d}</svg>`; return c; }
  const svg = que === 'local' ? `<svg viewBox="0 0 260 190">${LOCAL[k as IdComprador]}</svg>` : `<svg viewBox="-60 -96 120 104">${MECEDORA_CUERDAS}</svg>`;
  const c = crear('span'); c.innerHTML = svg; return c;
}
/** Los cuatro compradores, cada uno en su local. */
function losCompradores() {
  const s = crear('section', 'compradores'), van = crear('div', 'locales'), cab = crear('header', 'proceso');
  cab.append(crear('h2', '', 'A quién le vendes'), crear('p', '', 'Toca el Despacho para escoger. Cada uno paga mejor algo distinto.'));
  for (const c of compradores()) { const f = COMPRADORES[c], a = crear('article', 'pieza'), t = crear('div', 'cab'); t.append(crear('h3', '', f.nombre), crear('small', '', f.pide > (NIVELES[finca]!.fama ?? 0) ? `Llega con ${f.pide} costales de verde vendidos` : 'Desde el comienzo'), crear('p', '', f.dice)); const d = crear('div', 'local'); d.innerHTML = `<svg viewBox="0 0 260 190" aria-hidden="true">${LOCAL[c]}</svg>`; a.append(d, t); van.append(a); }
  s.append(cab, van); return s;
}

/** Lo que trajo cada versión, de la última a la primera. */
function novedades() {
  const s = crear('section', 'novedades');
  s.append(crear('p', 'nota', `Tienes la versión ${version}. Tus fincas se conservan al cambiar de versión.`));
  for (const n of NOVEDADES) {
    const a = crear('article', 'pieza'), cab = crear('header'), lista = crear('ul');
    cab.append(crear('b', 'cual', `v${n.version}`), crear('h2', '', n.titulo), crear('small', '', n.version === version ? `${n.fecha} · la que tienes` : n.fecha));
    for (const [que, dice] of n.cambios) { const li = crear('li'); li.append(crear('strong', '', `${que}.`), ` ${dice}`); lista.append(li); }
    a.append(cab);
    if (n.resumen) a.append(crear('p', 'resumen', n.resumen));
    if (n.dibujos) { const f = crear('div', 'dibujos'); for (const [cual, dice] of n.dibujos) { const q = crear('figure'); q.append(cual.startsWith('suena-') ? botonQueSuena(cual.slice(6), dice) : dibujoNuevo(cual), crear('figcaption', '', dice)); f.append(q); } a.append(f); }
    a.append(lista);
    s.append(a);
  }
  return s;
}

/** Quién hizo el juego y de dónde salió la idea. */
function autor() {
  const s = crear('section', 'novedades autor'), a = crear('article', 'pieza'), cab = crear('header'), firma = crear('p', 'firma', 'Francisco Martínez');
  const yo = crear('button', 'retrato'); yo.innerHTML = RETRATO; yo.setAttribute('aria-label', 'Francisco Martínez, con un tinto. Toca para que se suba las gafas'); yo.onclick = () => { yo.classList.toggle('saluda'); };
  a.classList.add('hola'); cab.append(crear('h2', '', 'Hola, soy Francisco Martínez'));
  a.append(yo, cab, crear('p', '', 'Me encanta Factorio, y quería un juego así pero que se sintiera de acá: con café, montaña, quebradas y una finca que deja el abuelo. De ahí salió Tintorio.'),
    crear('p', '', 'Lo hice para que lo disfrute quien ya es fan de estos juegos, y también quien nunca ha jugado uno.'), firma);
  const i = crear('article', 'pieza'), lista = crear('ul'); i.append(crear('h2', '', 'De dónde viene la inspiración'), lista);
  for (const [que, dice] of [
    ['El café de Colombia', 'Lavado, honey, natural, con fruta: cada camino de la cereza a la taza es una línea de máquinas distinta.'],
    ['Las regiones', 'Valle, Cauca, Huila y Sierra Nevada, cada una con su terreno, su casa y su manera de hacer café.'],
    ['Factorio', 'Las bandas, los brazos, los filtros y ese gusto de ver que todo anda solo.'],
    ['Satisfactory', 'Saber de un vistazo si una máquina está dando todo lo que puede.'],
    ['Oxygen Not Included', 'Fijar en la pantalla solo lo que uno quiere vigilar.'],
    ['La música de acá', 'Pasillo, cumbia, bambuco, porro y paseo vallenato. Las canciones y los sonidos se crearon para el juego con ElevenLabs (elevenlabs.io).'],
  ] as const) { const li = crear('li'); li.append(crear('strong', '', `${que}.`), ` ${dice}`); lista.append(li); }
  const h = crear('article', 'pieza'), pasos = crear('ul'); h.append(crear('h2', '', 'Cómo se hizo'), crear('p', '', 'Lo hice conversando con Claude, la inteligencia artificial de Anthropic. Yo ponía las ideas, jugaba y decidía; Claude programaba, dibujaba y probaba.'), pasos);
  for (const [que, dice] of [
    ['La idea', 'Empezó en 3D y con una cafetería. Terminó en 2D, en una finca y con la historia del abuelo.'],
    ['Jugar y corregir', 'Cada cambio lo jugaba ahí mismo, en el computador y en el celular. Lo que no divertía, se quitaba.'],
    ['Los dibujos', 'Están hechos con código. Las máquinas salieron de fotos de las de verdad.'],
    ['La gente', 'Varias personas lo probaron. Donde se enredaban, cambiaba la manera de enseñar.'],
    ['Las herramientas', 'Claude Opus 5.6 en Claude Code hizo casi todo. DeepSeek V4.1 Flash, en opencode, ayudó al final. La voz del abuelo, la música y los sonidos son de ElevenLabs.'],
  ] as const) { const li = crear('li'); li.append(crear('strong', '', `${que}.`), ` ${dice}`); pasos.append(li); }
  const n = crear('article', 'pieza numeros'), tablero = crear('div', 'tablero'); n.append(crear('h2', '', 'En números'), tablero, crear('p', 'nota', 'Hasta la versión 0.9.1. Un token es un pedacito de palabra.'));
  tablero.innerHTML = CIFRAS;
  const v = crear('article', 'pieza'), enlaces = crear('p', 'enlaces'); v.append(crear('h2', '', 'Mira por dentro y escríbeme'), crear('p', '', 'El código está abierto para que lo mires. Si juegas, cuéntame cómo te fue.'), enlaces);
  for (const [url, dice] of [['https://github.com/fram7/Tintorio', 'Código en GitHub'], ['https://www.instagram.com/fram07/', 'Instagram: @fram07']] as const) { const l = crear('a', '', dice); l.href = url; l.target = '_blank'; l.rel = 'noopener'; enlaces.append(l); }
  s.append(a, i, h, n, v); return s;
}

const cerrar = () => parent.postMessage('cerrar-guia', location.origin);
if (dentro) addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });

function pintar() {
  const cab = crear('header', 'portada'), textos = crear('div'), pestanas = crear('nav');
  const titulo = crear('h1', '', 'Guía del café '); titulo.append(crear('small', '', `v${version}`));
  textos.append(titulo, crear('p', '', 'De la mata al costal: por dónde pasa cada café, cuánto se demora y cuánto paga.'));
  for (const [id, nombre] of [['rutas', 'Rutas del café'], ['edificios', 'Piezas y niveles'], ['casa', 'La casa'], ['novedades', 'Novedades'], ['autor', 'Quién lo hizo']] as const) { const b = crear('button', '', nombre); b.setAttribute('aria-pressed', String(abiertaEn === id)); b.onclick = () => { abiertaEn = id; history.replaceState(null, '', `#${id}`); pintar(); scrollTo(0, 0); }; pestanas.append(b); }
  const volver = crear('a', '', 'Volver al juego'); volver.href = './'; pestanas.append(volver);
  if (dentro) volver.className = 'fija';
  if (dentro) volver.onclick = (e) => { e.preventDefault(); cerrar(); };
  cab.append(textos, pestanas);
  const donde = crear('div', 'fincas'), sigue = NIVELES[ABIERTAS.length];
  if (ABIERTAS.length > 1) donde.append(botones('Hasta', ABIERTAS.map((n) => [n.id, n.nombre] as const), () => NIVELES[finca]!.id, (id) => { finca = NIVELES.findIndex((n) => n.id === id); nivelRuta = Math.min(nivelRuta, NIVELES[finca]!.piezas); if (!variedades().includes(variedad)) variedad = 'castillo'; if (comprador !== 'mejor' && !compradores().includes(comprador)) comprador = 'mejor'; }));
  if (sigue) donde.append(crear('p', '', `La guía crece contigo: al llegar ${sigue.donde.replace('en el', 'al').replace('en la', 'a la')} aparece más.`));
  raiz.replaceChildren(cab, ...(abiertaEn === 'novedades' ? [novedades()] : abiertaEn === 'autor' ? [autor()] : [donde]), ...(abiertaEn === 'novedades' || abiertaEn === 'autor' ? [] : [abiertaEn === 'rutas' ? rutas() : abiertaEn === 'casa' ? laCasa() : edificios()]));
}
pintar();
// Desde la ficha del juego se llega directo a la pieza.
{ const t = /^#edificios-(\w+)$/.exec(location.hash)?.[1]; if (t) requestAnimationFrame(() => document.getElementById(`pieza-${t}`)?.scrollIntoView({ block: 'center' })); }
if (matchMedia('(prefers-reduced-motion: reduce)').matches) new MutationObserver(() => document.querySelectorAll('svg').forEach((g) => g.pauseAnimations())).observe(document.body, { childList: true, subtree: true });
