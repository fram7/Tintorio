import { describe, expect, it } from 'vitest';
import { surte, type Insumo, cadenaDe, pagoPedido, precioNivel, ticksPedido, INSUMOS, MUELLE, PRECIO, RECETAS, TIENDA } from '../src/data/catalogo';
import { NIVELES } from '../src/data/niveles';
import { cargar, deOtroMapa, guardar } from '../src/save/partida';
import { Mapa, REGIONES, Suelo, type Region } from '../src/sim/mapa';
import { Mundo, type Bodega, type Maquina, type Muelle, type Recibo, type Tienda } from '../src/sim/mundo';

const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
function plano() {
  const mapa = new Mapa(64, 32, 1);
  mapa.suelo.fill(Suelo.Pasto); mapa.altura.fill(0); mapa.arbol.fill(0);
  const m = new Mundo(mapa); m.monedas = 5000;
  return m;
}

describe('la Tienda', () => {
  it('cobra cada pedido, se surte hasta su tope y no pide lo que no puede pagar', () => {
    const m = plano(), t = m.construir('tienda', 5, 5) as Tienda; t.nivel.ritmo = 1; m.pedir(t, 'maracuya'); m.monedas = 1000;
    correr(m, 1); expect([m.monedas, t.viaje]).toEqual([1000 - TIENDA.trae * INSUMOS.maracuya.precio, ticksPedido(t)]);
    correr(m, TIENDA.ticksViaje * 6); expect(t.salida.maracuya).toBe(TIENDA.cupo); expect(m.monedas).toBe(1000 - TIENDA.cupo * INSUMOS.maracuya.precio);
    m.pedir(t, null); t.salida.maracuya = 0; const antes = m.monedas; correr(m, 2000); expect([m.monedas, t.salida.maracuya]).toEqual([antes, 0]);
    m.pedir(t, 'naranja'); m.monedas = 5; correr(m, 2000); expect([m.monedas, t.viaje]).toEqual([5, 0]);
  });
  it('sube de D1 a Olímpica y a Carulla: cada una llega más rápido y trae productos nuevos', () => {
    const m = plano(); m.monedas = 5000; const t = m.construir('tienda', 5, 5) as Tienda, va = () => [cadenaDe(t).nombre, (Object.keys(INSUMOS) as Insumo[]).filter((q) => surte(t, q)).join(), ticksPedido(t)];
    expect(va()).toEqual(['D1', 'naranja,abono', 600]); m.pedir(t, 'lulo'); expect(t.pide).not.toBe('lulo'); const cuesta = precioNivel(t, 'ritmo')!, plata = m.monedas;
    expect(m.mejorar(t, 'ritmo')).toBe(true); expect(plata - m.monedas).toBe(cuesta); expect(va()).toEqual(['Olímpica', 'naranja,maracuya,abono,abonoPremium', 400]);
    expect(m.mejorar(t, 'ritmo')).toBe(true); expect(va()).toEqual(['Carulla', Object.keys(INSUMOS).join(), 240]); expect(m.mejorar(t, 'ritmo')).toBe(false);
    m.pedir(t, 'lulo'); const antes = m.monedas; correr(m, 1); expect(antes - m.monedas).toBe(pagoPedido('lulo')); correr(m, 240); expect(t.salida.lulo).toBe(20);
    const n = plano(); expect(cargar(n, guardar(m, n.mapa))).toBe(true); expect([...n.tiendas][0]!.nivel.ritmo).toBe(2);
  });
  it('lo pagado llega aunque se cambie de fruta, y un brazo lo lleva a la máquina', () => {
    const m = plano(), t = m.construir('tienda', 5, 5) as Tienda; t.nivel.ritmo = 2; m.pedir(t, 'naranja'); correr(m, 1); m.pedir(t, 'lulo');
    m.construir('brazo', 7, 5, 0); const c = m.construir('cofermentador', 8, 5) as Maquina; m.mejoras.add('cofer'); c.entrada.cereza = 90; correr(m, 700); expect(m.frutaDe(c)).toBe('naranja'); correr(m, 6000);
    expect(c.salida.cerezaCofer).toBeGreaterThan(0); expect(c.entrada.lulo).toBeGreaterThan(0);
  });
  it('una tienda de antes que pedía lulo queda en Carulla, sin costo', () => {
    const m = plano(), t = m.construir('tienda', 5, 5) as Tienda; t.pide = 'lulo'; const n = plano(); expect(cargar(n, guardar(m, n.mapa))).toBe(true);
    const u = [...n.tiendas][0]!; expect([u.pide, u.nivel.ritmo, u.invertido, n.monedas]).toEqual(['lulo', 2, 0, m.monedas]);
  });
  it('al deshacer la mejora vuelve a pedir algo que esa cadena sí venda, y copiarla conserva su pedido', () => {
    const m = plano(), t = m.construir('tienda', 5, 5) as Tienda; m.historial.abrir(); m.mejorar(t, 'ritmo'); m.historial.cerrar(); m.pedir(t, 'abonoPremium');
    m.planos.ponerYa({ tipo: 'tienda', x: 12, y: 5, dir: 0, nivel: { ritmo: 1 }, pide: 'abonoPremium' }); expect((m.en(12, 5) as Tienda).pide).toBe('abonoPremium');
    m.ponerNivel(t, 'ritmo', 0, 0); expect(t.pide).toBe('abono'); m.ponerNivel(t, 'ritmo', 1, 0); expect(t.pide).toBe('abonoPremium');
    const n = plano(); m.planos.poner({ tipo: 'tienda', x: 20, y: 5, dir: 0, pide: 'lulo' }); expect(cargar(n, guardar(m, n.mapa))).toBe(true); expect(n.planos.lista[0]).toMatchObject({ pide: 'lulo', nivel: { ritmo: 2 } });
  });
  it('se guarda con su pedido en camino', () => {
    const m = new Mundo(Mapa.de('huila')); m.monedas = 500; const t = m.construir('tienda', 40, 78) as Tienda; t.nivel.ritmo = 2; m.pedir(t, 'lulo'); correr(m, 10);
    const n = new Mundo(Mapa.de('huila')); expect(cargar(n, guardar(m, Mapa.de('huila')))).toBe(true);
    const u = [...n.tiendas][0]!; expect([u.pide, u.trae, u.viaje]).toEqual(['lulo', 'lulo', t.viaje]);
  });
});

describe('cofermentado', () => {
  it('la línea completa saca costales: fruta, secadora, trilladora y ensacadora', () => {
    const m = plano(); for (const x of ['bio', 'cofer'] as const) m.mejoras.add(x);
    const f = m.construir('cofermentador', 5, 5) as Maquina; m.construir('tienda', 5, 2); m.construir('brazo', 5, 4, 1);
    m.construir('brazo', 10, 5, 0); for (let x = 8; x < 10; x++) m.construir('banda', x, 5, 0); m.construir('brazo', 7, 5, 0); m.construir('secadora', 11, 5); m.construir('brazo', 14, 5, 0); m.construir('trilladora', 15, 5); m.construir('brazo', 17, 5, 0);
    m.construir('ensacadora', 18, 5); m.construir('brazo', 20, 5, 0); m.construir('muelle', 21, 5);
    let cereza = 0; for (let i = 0; i < 60 * 1200; i++) { if ((f.entrada.cereza ?? 0) < 20) { f.entrada.cereza = 40; cereza += 40; } m.paso(); }
    expect(m.vendido.costalCofer).toBeGreaterThanOrEqual(1); expect(m.vendido.costalCofer! * 280).toBeLessThanOrEqual(cereza);
  });
  it('recibe una sola fruta a la vez, la muestra y avisa si le falta', () => {
    const m = plano(); m.mejoras.add('cofer'); const c = m.construir('cofermentador', 8, 5) as Maquina, t = m.construir('tienda', 5, 5) as Tienda; m.construir('brazo', 7, 5, 0); m.pedir(t, null);
    expect([m.frutaDe(c), m.sinFruta(c)]).toEqual([null, true]);
    t.salida.naranja = 4; correr(m, 180); expect([m.frutaDe(c), c.entrada.naranja, m.sinFruta(c)]).toEqual(['naranja', 4, true]);
    t.salida.lulo = 8; correr(m, 100); expect(c.entrada.lulo ?? 0).toBe(0); // Espera por si llega más naranja.
    correr(m, 600); expect([m.frutaDe(c), c.entrada.naranja, m.sinFruta(c)]).toEqual(['lulo', undefined, false]);
    c.entrada.cereza = 18; correr(m, 5); expect(m.frutaDe(c)).toBe('lulo'); expect(c.avance).toBeGreaterThanOrEqual(0);
  });
  it('sin fruta no fermenta, y cada fruta más cara va más rápido', () => {
    const m = plano(); m.mejoras.add('cofer'); const c = m.construir('cofermentador', 5, 5) as Maquina; c.entrada.cereza = 36; correr(m, 100); expect(c.estado).toBe('falta-insumo');
    const ticks = (t: 'lulo' | 'maracuya' | 'naranja') => RECETAS.cofermentador.find((r) => r.entra[t])!.ticks;
    expect(ticks('lulo')).toBeLessThan(ticks('maracuya')); expect(ticks('maracuya')).toBeLessThan(ticks('naranja')); expect(PRECIO.costalCofer).toBeLessThan(PRECIO.costalBio);
  });
});

describe('bodegas, despacho y casa', () => {
  it('una bodega guarda solo lo escogido, y se puede deshacer', () => {
    const m = plano(), b = m.construir('bodega', 5, 5) as Bodega, r = m.construir('recibo', 2, 5) as Recibo; m.construir('brazo', 4, 5, 0);
    m.historial.abrir(); m.filtrar(b, 'naranja'); m.historial.cerrar(); r.salida.cereza = 20; correr(m, 600); expect(b.total).toBe(0);
    m.historial.deshacer(); correr(m, 1200); expect([b.filtro, b.total]).toEqual(['cereza', 20]);
  });
  it('la confianza del comprador sube lo que paga ese despacho', () => {
    const gana = (n: number) => { const m = plano(), d = m.construir('muelle', 5, 5) as Muelle; d.nivel.trato = n; d.contenido.costalVerde = MUELLE.carga; d.total = MUELLE.carga; const a = m.monedas; correr(m, 1); return m.monedas - a; };
    expect(gana(2)).toBe(MUELLE.carga * Math.round(300 * 1.12)); expect(gana(0)).toBe(MUELLE.carga * 300);
  });
  it('almuerzo y canastos dan más café por mata, además de más rapidez', () => {
    const m = plano(); m.finca.almuerzo = 3; m.finca.canastos = 3; expect(m.rinde()).toBeCloseTo(1.2);
  });
  it('la banda rápida de antes queda como banda al máximo, con su carga y lo que costó', () => {
    const m = new Mundo(Mapa.de('huila')); m.gratis = true; m.construir('banda', 40, 78, 0); m.construir('banda', 41, 78, 0); const d = JSON.parse(guardar(m, Mapa.de('huila')));
    Object.assign(d.edificios[0], { tipo: 'rapida', pagado: 4, objetos: [{ tipo: 'cereza', pos: 5, desde: 0, avance: 0, tick: 0 }] }); d.monedas = 10; d.planos = { activo: false, lista: [{ tipo: 'rapida', x: 42, y: 78, dir: 0 }] };
    const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true); expect(n.en(40, 78)).toMatchObject({ tipo: 'banda', nivel: { paso: 2 }, pagado: 1, invertido: 3 });
    expect([n.contarObjetos(), n.monedas, n.planos.lista[0]!.tipo]).toEqual([1, 10, 'banda']); n.demoler(40, 78); expect(n.monedas).toBe(14);
  });
  it('una partida con costales de 70 kg no pierde plata ni cuentas', () => {
    const m = new Mundo(Mapa.de('huila')); m.gratis = true; const b = m.construir('bodega', 40, 78) as Bodega; b.contenido = { costalBio: 3 }; m.vendido.costalBio = 4; m.vendido.costalCereza = 5; const d = JSON.parse(guardar(m, Mapa.de('huila')));
    const n = new Mundo(Mapa.de('huila')); cargar(n, JSON.stringify({ ...d, monedas: 10 })); expect([n.monedas, n.vendido.costalBio]).toEqual([10, 4]);
    delete d.medios; d.monedas = 10; const v = new Mundo(Mapa.de('huila')); cargar(v, JSON.stringify(d));
    expect([v.monedas, v.vendido.costalBio, v.vendido.costalCereza]).toEqual([10 + 3 * PRECIO.costalBio, 8, 5]); expect([...v.bodegas][0]!.total).toBe(105); // La mitad que falta de cada costal vuelve en plata.
  });
  it('una partida vieja recupera lo de la carga y la banda rápida queda con su gancho', () => {
    const m = new Mundo(Mapa.de('huila')); m.monedas = 900; m.construir('muelle', 40, 78); m.construir('bodega', 44, 78); const d = JSON.parse(guardar(m, Mapa.de('huila')));
    d.monedas = 100; d.mejoras = ['beneficio', 'rapida']; d.edificios[0].nivel = { carga: 2 }; d.edificios[0].invertido = 160;
    const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true);
    expect([n.monedas, [...n.muelles][0]!.nivel, n.disponible('gancho')]).toEqual([350, {}, true]);
  });
});

describe('los mapas', () => {
  const historia: Region[] = NIVELES.map((n) => n.region);
  it('cada uno tiene su propia forma y crece con sus cafetales', () => {
    const area = historia.map((r) => REGIONES[r].ancho * REGIONES[r].alto); expect(area).toEqual([...area].sort((a, b) => a - b));
    expect(new Set(historia.map((r) => (REGIONES[r].ancho / REGIONES[r].alto).toFixed(2))).size).toBe(3);
  });
  it.each(historia)('%s: desde el arranque se llega a pie a cada campo, y los brazos de agua se pueden cruzar', (r) => {
    const m = Mapa.de(r), { x, y } = REGIONES[r].inicio, vistas = new Set([m.indice(x, y)]), cola = [[x, y] as const];
    for (let p = cola.pop(); p; p = cola.pop()) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const a = p[0] + i, b = p[1] + j, k = a + b * m.ancho; if (m.dentro(a, b) && !vistas.has(k) && m.suelo[k] !== Suelo.Agua) { vistas.add(k); cola.push([a, b]); } }
    for (const c of m.campos) expect(vistas.has(m.indice(c.x, c.y)), c.nombre).toBe(true);
  });
  it.each(historia)('%s: junto a cada campo caben un recibo, una casa y una máquina de 3×3', (r) => {
    const w = new Mundo(Mapa.de(r)); w.gratis = true;
    for (const c of w.campos) for (const [t, minimo] of [['recibo', 12], ['camas', 6]] as const) {
      let n = 0; for (let y = c.y - 7; y < c.y + c.h + 7; y++) for (let x = c.x - 7; x < c.x + c.w + 7; x++) if (!w.impedimento(t, x, y)) n++;
      expect(n, `${c.nombre} ${t}`).toBeGreaterThan(minimo);
    }
  });
  it('una partida del mapa de antes conserva lo construido y devuelve lo que no cabe', () => {
    const m = new Mundo(Mapa.de('huila')); m.monedas = 1000; m.sembrar(m.campos[0]!, 'castillo'); m.construir('recibo', 40, 78); m.construir('despulpadora', 45, 78);
    const d = JSON.parse(guardar(m, Mapa.de('huila'))); delete d.mapa; d.monedas = 0; d.edificios[1].x = 140; d.edificios[1].invertido = 5;
    expect(deOtroMapa(JSON.stringify(d), 'huila')).toBe(true); expect(deOtroMapa(JSON.stringify(d), 'valle')).toBe(false);
    const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true);
    expect([n.monedas, n.recibos.size, n.maquinas.size, n.campos[0]!.variedad]).toEqual([d.edificios[1].pagado + 5, 1, 0, 'castillo']); expect(deOtroMapa(guardar(n, Mapa.de('huila')), 'huila')).toBe(false);
  });
});

it('una partida con flotador y choque térmico abre, los devuelve en plata y bota lo que ya no existe', () => {
  const m = new Mundo(Mapa.de('huila')); m.monedas = 900; m.construir('muelle', 40, 78); m.construir('bodega', 44, 78); const d = JSON.parse(guardar(m, Mapa.de('huila'))), b = d.edificios.find((e: { tipo: string }) => e.tipo === 'bodega');
  b.contenido = { cerezaSelecta: 50, cereza: 10 }; b.total = 60; b.filtro = 'cerezaChoque'; d.edificios.push({ tipo: 'choque', x: 50, y: 78, pagado: 150, invertido: 0 });
  const n = new Mundo(Mapa.de('huila')); expect(cargar(n, JSON.stringify(d))).toBe(true); const c = [...n.bodegas][0]!;
  expect([n.monedas, c.contenido, c.filtro, c.total]).toEqual([m.monedas + 150, { cereza: 10 }, null, 10]); correr(n, 40);
});
