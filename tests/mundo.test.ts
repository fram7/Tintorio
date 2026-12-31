import { EDIFICIOS, suma, type TipoEdificio } from '../src/data/catalogo';
import { describe, expect, it } from 'vitest';
import type { Dir } from '../src/sim/direcciones';
import { escenarioCarga, escenarioLinea } from '../src/sim/escenarios';
import { llenadoDe } from '../src/sim/llenado';
import { Mapa, REGIONES, Suelo } from '../src/sim/mapa';
import { MEJORAS } from '../src/data/mejoras';
import { cargar, guardar } from '../src/save/partida';
import { esBrazo, LARGO, Mundo, SEPARACION, type Banda, type Bodega, type Brazo, type Lote, type Maquina, type Muelle, type Recibo } from '../src/sim/mundo';

/** Las cuentas de aquí se hicieron con bandas y brazos de segundo nivel: 120 y 40 por minuto. */
function segundoNivel(m: Mundo) {
  const construir = m.construir.bind(m);
  m.construir = (...a) => { const e = construir(...a); if (e && (e.tipo === 'banda' || esBrazo(e))) e.nivel.paso ??= 2; return e; };
}
function plano() {
  const mapa = new Mapa(64, 32, 1);
  mapa.suelo.fill(Suelo.Pasto); mapa.altura.fill(0); mapa.arbol.fill(0);
  const m = new Mundo(mapa);
  m.gratis = true;
  segundoNivel(m);
  return m;
}
const banda = (m: Mundo, x: number, y: number, d: Dir) => m.construir('banda', x, y, d) as Banda;
const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
/** Alimenta una banda apenas haya espacio en la entrada. */
function alimentar(b: Banda) {
  const u = b.objetos.at(-1);
  if (!u || u.pos >= SEPARACION) b.objetos.push({ tipo: 'cereza', pos: 0, desde: b.dir, tick: 0, avance: 0 });
}
function revisarSeparacion(m: Mundo) {
  for (const { objetos: fila } of m.bandas) {
    for (let i = 1; i < fila.length; i++) expect(fila[i - 1]!.pos - fila[i]!.pos).toBeGreaterThanOrEqual(SEPARACION);
    for (const o of fila) { expect(o.pos).toBeGreaterThanOrEqual(0); expect(o.pos).toBeLessThan(LARGO); }
  }
}

describe('bandas', () => {
  it('una banda llena mueve 120 objetos por minuto', () => {
    const m = plano();
    const ruta = Array.from({ length: 10 }, (_, i) => banda(m, i, 0, 0));
    let salidas = 0;
    const paso = () => {
      alimentar(ruta[0]!); m.paso();
      const f = ruta[9]!.objetos;
      if (f[0]?.pos === LARGO - 1) { f.shift(); return 1; }
      return 0;
    };
    for (let i = 0; i < 400; i++) paso();
    for (let i = 0; i < 1200; i++) salidas += paso();
    expect(salidas).toBe(120);
  });

  it('se frena al final sin perder ni encimar objetos', () => {
    const m = plano();
    const ruta = [banda(m, 0, 0, 0), banda(m, 1, 0, 0), banda(m, 2, 0, 1), banda(m, 2, 1, 1)];
    for (let i = 0; i < 500; i++) { alimentar(ruta[0]!); m.paso(); revisarSeparacion(m); }
    expect(m.contarObjetos()).toBe(8);
  });

  it('dos bandas que se unen se reparten el paso por igual', () => {
    const m = plano();
    const a = banda(m, 0, 5, 0), lado = banda(m, 1, 4, 1);
    banda(m, 1, 5, 0);
    const fin = banda(m, 2, 5, 0);
    const cuenta = [0, 0];
    for (let i = 0; i < 2400; i++) {
      const [na, nl] = [a.objetos.length, lado.objetos.length];
      m.paso();
      if (a.objetos.length < na) cuenta[0]!++;
      if (lado.objetos.length < nl) cuenta[1]!++;
      if (fin.objetos[0]?.pos === LARGO - 1) fin.objetos.shift();
      alimentar(a); alimentar(lado);
    }
    expect(Math.abs(cuenta[0]! - cuenta[1]!)).toBeLessThanOrEqual(2);
    expect(cuenta[0]! + cuenta[1]!).toBeGreaterThan(230);
  });

  it('no conecta bandas enfrentadas y reconoce curvas', () => {
    const m = plano();
    const a = banda(m, 0, 0, 0), b = banda(m, 1, 0, 2);
    expect(a.siguiente).toBeNull(); expect(b.siguiente).toBeNull();
    const c = banda(m, 1, 0, 1);
    expect(a.siguiente).toBe(c); expect(c.curva).toBe(0);
    m.demoler(0, 0);
    expect(c.entradas).toHaveLength(0); expect(c.curva).toBe(1);
  });

  it('un circuito cerrado conserva sus objetos', () => {
    const m = new Mundo(new Mapa(128, 128, 7));
    escenarioCarga(m);
    const n = m.contarObjetos();
    expect(n).toBeGreaterThan(5000);
    correr(m, 300);
    expect(m.contarObjetos()).toBe(n);
    revisarSeparacion(m);
  });
});

describe('velocidad de las bandas', () => {
  const alPaso = (m: Mundo, b: Banda, n: number) => { for (let i = 0; i < n; i++) m.mejorar(b, 'paso'); return b; };
  /** Cuenta lo que sale por el final de una ruta recta en un minuto. */
  function caudal(paso: number) {
    const m = plano();
    const ruta = Array.from({ length: 10 }, (_, i) => { const b = m.construir('banda', i, 0, 0) as Banda; b.nivel = {}; return alPaso(m, b, paso); });
    let n = 0;
    for (let i = 0; i < 2200; i++) {
      alimentar(ruta[0]!); m.paso(); revisarSeparacion(m);
      const f = ruta[9]!.objetos;
      if ((f[0]?.pos ?? 0) >= LARGO - 2) { f.shift(); if (i >= 1000) n++; }
    }
    return n;
  }
  it('la banda pasa 30, 60 y 120 por minuto según su nivel', () => {
    for (const [n, van] of [[0, 30], [1, 60], [2, 120]] as const) { const pasan = caudal(n); expect(pasan).toBeGreaterThanOrEqual(van - 2); expect(pasan).toBeLessThanOrEqual(van + 2); }
  });

  it('de una banda al máximo a una normal nada se pierde ni se encima', () => {
    const m = plano();
    const r = banda(m, 0, 0, 0); banda(m, 1, 0, 0); banda(m, 2, 0, 0).nivel = {}; banda(m, 3, 0, 0).nivel = {};
    for (let i = 0; i < 400; i++) { alimentar(r); m.paso(); revisarSeparacion(m); }
    expect(m.contarObjetos()).toBe(8);
  });

  it('cambiar una banda por otra pieza conserva su carga, y se puede deshacer', () => {
    const m = plano(), b = banda(m, 0, 0, 0); banda(m, 1, 0, 0);
    alimentar(b);
    m.historial.abrir(); m.construir('divisor', 0, 0, 0); m.historial.cerrar();
    expect(m.en(0, 0)!.tipo).toBe('divisor'); expect(m.contarObjetos()).toBe(1); expect(m.bandas.size).toBe(2);
    m.historial.deshacer();
    expect(m.en(0, 0)).toBe(b); expect(m.contarObjetos()).toBe(1); expect(b.siguiente).toBe(m.en(1, 0));
  });
});

describe('divisores, filtros y subterráneos', () => {
  /** Vacía el final de una banda y cuenta por tipo. */
  const vaciar = (b: Banda, cuenta: Record<string, number>) => {
    if ((b.objetos[0]?.pos ?? 0) >= LARGO - 1) { const t = b.objetos.shift()!.tipo; cuenta[t] = (cuenta[t] ?? 0) + 1; }
  };
  it('el divisor reparte por igual entre tres salidas', () => {
    const m = plano(), entra = banda(m, 4, 5, 0);
    m.construir('divisor', 5, 5, 0);
    const fines = [banda(m, 6, 5, 0), banda(m, 5, 6, 1), banda(m, 5, 4, 3)], cuentas = fines.map(() => ({}) as Record<string, number>);
    for (let i = 0; i < 1800; i++) { alimentar(entra); m.paso(); revisarSeparacion(m); fines.forEach((f, k) => vaciar(f, cuentas[k]!)); }
    const n = cuentas.map((c) => c.cereza!);
    expect(Math.max(...n) - Math.min(...n)).toBeLessThanOrEqual(2);
    expect(n.reduce((a, b) => a + b)).toBeGreaterThan(165);
  });

  it('si una salida se llena, el divisor manda todo por la otra', () => {
    const m = plano(), entra = banda(m, 4, 5, 0);
    m.construir('divisor', 5, 5, 0);
    banda(m, 6, 5, 0); const libre = banda(m, 5, 6, 1), cuenta: Record<string, number> = {};
    for (let i = 0; i < 1800; i++) { alimentar(entra); m.paso(); vaciar(libre, cuenta); }
    expect(cuenta.cereza).toBeGreaterThan(165);
  });

  it('con prioridad, el divisor llena primero esa salida y solo lo que no cabe va por la otra', () => {
    for (const nivel of [1, 2]) {
      const m = plano(), entra = banda(m, 4, 5, 0), d = m.construir('divisor', 5, 5, 0) as Banda, recto = banda(m, 6, 5, 0), lado = banda(m, 5, 6, 1), a: Record<string, number> = {}, b: Record<string, number> = {};
      for (const x of [entra, recto, lado]) x.nivel = { paso: nivel };
      const saca = (x: Banda, n: Record<string, number>) => { if (x.objetos[0] && x.objetos[0].pos >= LARGO - 1) { x.objetos.shift(); n.cereza = (n.cereza ?? 0) + 1; } };
      m.historial.abrir(); m.priorizar(d, 1); m.historial.cerrar(); m.historial.deshacer(); expect(d.primero).toBeNull(); m.historial.rehacer(); expect(d.primero).toBe(1);
      for (let i = 0; i < 2400; i++) { alimentar(entra); m.paso(); saca(recto, a); saca(lado, b); }
      expect(a.cereza ?? 0).toBe(0); expect(b.cereza).toBeGreaterThan(nivel > 1 ? 225 : 112);
      const antes = b.cereza; for (let i = 0; i < 2400; i++) { alimentar(entra); m.paso(); saca(recto, a); } // El lado se llena: todo sigue derecho.
      expect(b.cereza).toBe(antes); expect(a.cereza).toBeGreaterThan(nivel > 1 ? 215 : 105);
    }
  });
  it('en un filtro la prioridad es entre los lados, y lo escogido sigue derecho', () => {
    const m = plano(), entra = banda(m, 4, 5, 0), f = m.construir('filtro', 5, 5, 0) as Banda, fines = [banda(m, 6, 5, 0), banda(m, 5, 6, 1), banda(m, 5, 4, 3)], n = fines.map(() => ({}) as Record<string, number>); m.filtrar(f, 'pulpa'); m.priorizar(f, 3); let k = 0;
    for (let i = 0; i < 2400; i++) { const u = entra.objetos.at(-1); if (!u || u.pos >= SEPARACION) entra.objetos.push({ tipo: k++ % 2 ? 'pulpa' : 'cereza', pos: 0, desde: 0, tick: 0, avance: 0 }); m.paso(); fines.forEach((x, j) => vaciar(x, n[j]!)); }
    expect(n[0]!.cereza).toBeUndefined(); expect(n[0]!.pulpa).toBeGreaterThan(50); expect(n[1]).toEqual({}); expect(n[2]!.cereza).toBeGreaterThan(50); expect(n[2]!.pulpa).toBeUndefined();
  });
  it('el filtro deja seguir lo escogido y saca lo demás por el lado', () => {
    const m = plano(), entra = banda(m, 4, 5, 0), f = m.construir('filtro', 5, 5, 0) as Banda;
    m.filtrar(f, 'pulpa');
    const recto = banda(m, 6, 5, 0), lado = banda(m, 5, 6, 1), cr: Record<string, number> = {}, cl: Record<string, number> = {};
    for (let i = 0; i < 1200; i++) {
      alimentar(entra);
      const u = entra.objetos.at(-1); if (u?.pos === 0 && i % 3 === 0) u.tipo = 'pulpa';
      m.paso(); vaciar(recto, cr); vaciar(lado, cl);
    }
    expect(Object.keys(cr)).toEqual(['pulpa']); expect(cl.pulpa).toBeUndefined();
    expect(cr.pulpa).toBeGreaterThan(5); expect(cl.cereza).toBeGreaterThan(50);
  });

  it('lo que separa el filtro sale por la que se escoja, y lo demás por las otras', () => {
    for (const por of [0, 1, 3] as const) {
      const m = plano(), entra = banda(m, 4, 5, 0), f = m.construir('filtro', 5, 5, 0) as Banda, fines = { 0: banda(m, 6, 5, 0), 1: banda(m, 5, 6, 1), 3: banda(m, 5, 4, 3) }, n = { 0: {}, 1: {}, 3: {} } as Record<0 | 1 | 3, Record<string, number>>; m.filtrar(f, 'pulpa');
      m.historial.abrir(); m.apartarPor(f, por); m.historial.cerrar(); if (por) { m.historial.deshacer(); expect(f.aparta).toBe(0); m.historial.rehacer(); } expect(f.aparta ?? 0).toBe(por); let k = 0;
      for (let i = 0; i < 2400; i++) { const u = entra.objetos.at(-1); if (!u || u.pos >= SEPARACION) entra.objetos.push({ tipo: k++ % 2 ? 'pulpa' : 'cereza', pos: 0, desde: 0, tick: 0, avance: 0 }); m.paso(); for (const j of [0, 1, 3] as const) vaciar(fines[j], n[j]); }
      for (const j of [0, 1, 3] as const) if (j === por) { expect(n[j].pulpa).toBeGreaterThan(100); expect(n[j].cereza).toBeUndefined(); } else { expect(n[j].cereza).toBeGreaterThan(50); expect(n[j].pulpa).toBeUndefined(); }
    }
  });
  it('un filtro que no entrega a una unión no la detiene', () => {
    const m = plano(), entra = banda(m, 2, 5, 0), f = m.construir('filtro', 3, 5, 0) as Banda;
    m.filtrar(f, 'pulpa'); // La cereza no tiene por dónde salir.
    const otra = banda(m, 4, 4, 1), union = banda(m, 4, 5, 0), cuenta: Record<string, number> = {};
    for (let i = 0; i < 1200; i++) { alimentar(entra); alimentar(otra); m.paso(); vaciar(union, cuenta); }
    expect(cuenta.cereza).toBeGreaterThan(110);
  });

  it('la subterránea cruza bajo otra banda y respeta el alcance', () => {
    const m = plano(), entra = banda(m, 0, 5, 0);
    const a = m.construir('subterraneo', 1, 5, 0) as Banda;
    banda(m, 3, 4, 1); const cruce = banda(m, 3, 5, 1); banda(m, 3, 6, 1);
    const b = m.construir('subterraneo', 5, 5, 0) as Banda, fin = banda(m, 6, 5, 0), cuenta: Record<string, number> = {};
    expect([a.boca, b.boca]).toEqual(['entra', 'sale']); expect(a.par).toBe(b); expect(a.largo).toBe(LARGO * 4); a.nivel = { paso: 2 }; b.nivel = { paso: 2 };
    for (let i = 0; i < 1400; i++) { alimentar(entra); m.paso(); vaciar(fin, cuenta); if (i === 199) cuenta.cereza = 0; }
    expect(cuenta.cereza).toBeGreaterThanOrEqual(119);
    expect(cruce.objetos).toHaveLength(0);
    const lejos = m.construir('subterraneo', 20, 5, 0) as Banda, otra = m.construir('subterraneo', 27, 5, 0) as Banda;
    expect(lejos.par).toBeNull(); expect(otra.boca).toBe('entra');
  });

  it('la segunda boca ya sabe que es salida antes de ponerla y el brazo se orienta por la boca', () => {
    const m = plano();
    expect(m.bocaPara('subterraneo', 10, 5, 0)).toBe('entra');
    const a = m.construir('subterraneo', 10, 5, 0) as Banda;
    expect(m.bocaPara('subterraneo', 16, 5, 0)).toBe('sale');
    const b = m.construir('subterraneo', 16, 5, 0) as Banda;
    expect([a.boca, b.boca, a.par]).toEqual(['entra', 'sale', b]);
    m.construir('bodega', 7, 4); expect(m.sugerirDir(9, 5, 'brazo')).toBe(0); // de la bodega a la entrada
    m.construir('bodega', 18, 4); expect(m.sugerirDir(17, 5, 'brazo')).toBe(0); // de la salida a la bodega
    m.construir('banda', 16, 7, 0); expect(m.sugerirDir(16, 6, 'brazo')).toBe(1); // de la salida a otra banda
  });

  it('quitar una boca y deshacer conserva lo que iba enterrado', () => {
    const m = plano(), a = m.construir('subterraneo', 0, 0, 0) as Banda; m.construir('subterraneo', 4, 0, 0);
    for (let i = 0; i < 60; i++) { alimentar(a); m.paso(); }
    const n = m.contarObjetos();
    m.historial.abrir(); m.demoler(4, 0); m.historial.cerrar();
    expect(a.salidas).toHaveLength(0);
    m.historial.deshacer();
    expect(a.par).toBe(m.en(4, 0)); expect(m.contarObjetos()).toBe(n);
  });

  it('un brazo con filtro solo lleva lo escogido', () => {
    const m = plano(), a = m.construir('bodega', 0, 0) as Bodega;
    a.contenido.verde = 9; a.contenido.cisco = 5; a.total = 14;
    const z = m.construir('brazo', 2, 0, 0) as Brazo, b = m.construir('bodega', 3, 0) as Bodega;
    m.historial.abrir(); m.filtrar(z, 'cisco'); m.historial.cerrar();
    correr(m, 600);
    expect(b.contenido).toEqual({ cisco: 5 });
    m.historial.deshacer(); expect(z.filtro).toBeNull();
  });
});

describe('ventas', () => {
  it('el brazo largo pasa por encima de una banda', () => {
    const m = plano();
    const a = m.construir('bodega', 0, 0) as Bodega;
    a.contenido.seco = 10; a.total = 10;
    banda(m, 2, 0, 1); const l = m.construir('largo', 3, 0, 0) as Brazo; banda(m, 4, 0, 1);
    const b = m.construir('bodega', 5, 0) as Bodega;
    expect(m.sugerirDir(3, 0, 'largo')).toBeNull(); // De bodega a bodega no hay una dirección clara.
    correr(m, 600);
    expect(l.mano).toBeNull(); expect(b.contenido.seco).toBe(10);
  });

  it('de pergamino seco a costales de café verde vendidos', () => {
    const m = plano();
    const a = m.construir('bodega', 0, 0) as Bodega;
    a.contenido.seco = 400; a.total = 400;
    m.construir('brazo', 2, 0, 0); m.construir('trilladora', 3, 0); m.construir('brazo', 5, 0, 0);
    const b = m.construir('bodega', 6, 0) as Bodega;
    m.construir('brazo', 8, 0, 0); m.construir('ensacadora', 9, 0); m.construir('brazo', 11, 0, 0);
    const d = m.construir('muelle', 12, 0) as Muelle;
    m.filtrar(m.construir('gancho', 3, 2, 1) as Brazo, 'cisco'); const sobras = m.construir('bodega', 3, 3) as Bodega; // Sin esto, el cisco para la trilladora.
    m.paso();
    correr(m, 20 * 60 * 16);
    expect(m.producido.verde).toBe(300); expect(m.producido.cisco).toBe(100);
    expect(m.producido.costalVerde).toBe(8); expect(m.vendido).toEqual({ costalVerde: 8 });
    expect(m.monedas).toBe(2400); expect(d.total).toBe(0);
    expect(b.contenido.cisco).toBeUndefined(); expect(b.total).toBe(0); expect(sobras.contenido).toEqual({ cisco: 100 });
  });

  it('la bodega cuenta los costales por su peso y se detiene al llenarse', () => {
    const m = plano();
    const a = m.construir('bodega', 0, 0) as Bodega;
    a.contenido.costalVerde = 6; a.total = 210;
    m.construir('brazo', 2, 0, 0);
    const b = m.construir('bodega', 3, 0) as Bodega;
    b.contenido.costalVerde = 24; b.total = 840;
    correr(m, 600);
    expect(b.contenido.costalVerde).toBe(28); expect(b.total).toBe(980); expect(a.total).toBe(70);
    expect(llenadoDe(b).salida).toEqual({ cantidad: 980, maximo: 1000 });
  });

  it('la línea de ejemplo vende sola', () => {
    const m = escenarioLinea();
    correr(m, 20 * 60 * 30);
    expect(m.vendido.costalVerde).toBeGreaterThanOrEqual(2);
  });
});

describe('empezar de cero', () => {
  /** Lote, recibo, casa, brazo, ensacadora, brazo y despacho: lo mínimo para vender. */
  const minima = (m: Mundo) => { m.gratis = false; m.construir('muelle', 9, 0); m.construir('lote', 0, 4); m.construir('casa', 0, 0); m.construir('recibo', 3, 1); m.construir('brazo', 5, 1, 0); m.construir('ensacadora', 6, 1); m.construir('brazo', 8, 1, 0); };

  it('con las piezas iniciales se venden costales de cereza', () => {
    const m = plano(); minima(m);
    expect(m.entidades.size).toBe(7); expect(m.monedas).toBe(0);
    for (const e of m.entidades.values()) expect(m.disponible(e.tipo)).toBe(true);
    expect(m.disponible('compostera')).toBe(false);
    correr(m, 20 * 60 * 9);
    expect(m.vendido.costalCereza).toBe(1); expect(m.monedas).toBe(20);
  });

  it('las mejoras cobran, piden lo anterior y no se compran dos veces', () => {
    const m = plano(); m.monedas = 220;
    expect(m.comprar('trilla')).toBe(false); // Falta el secado.
    expect(m.comprar('bodega')).toBe(true); expect(m.monedas).toBe(190); expect(m.disponible('bodega')).toBe(true);
    expect(m.comprar('bodega')).toBe(false);
    expect(m.disponible('despulpadora')).toBe(true); expect(m.comprar('abono')).toBe(true); expect(m.monedas).toBe(60);
    expect(m.comprar('secado')).toBe(false); // No alcanza.
  });

  it('todas las piezas se pueden llegar a tener', () => {
    const usadas = new Set<TipoEdificio>();
    for (const m of [plano(), new Mundo(Mapa.de('huila'))]) {
      m.monedas = 1e6;
      while (m.ofertas().length) expect(m.comprar(m.ofertas()[0]!.id)).toBe(true);
      expect(m.mejoras.size).toBe(MEJORAS.length);
      for (const t of Object.keys(EDIFICIOS) as TipoEdificio[]) if (m.existe(t)) { expect(m.disponible(t), t).toBe(true); usadas.add(t); }
    }
    expect(usadas.size).toBe(Object.keys(EDIFICIOS).length);
  });

  it('la ensacadora no se traba al pasar de cereza a pergamino', () => {
    const m = plano(), e = m.construir('ensacadora', 0, 0) as Maquina;
    e.entrada = { cereza: 7, seco: 40 };
    correr(m, 200);
    expect(e.salida).toEqual({ costalSeco: 1 }); expect(e.entrada.cereza).toBe(7);
  });

  it('una partida guardada sigue igual que la original', () => {
    const nuevo = () => new Mundo(new Mapa(128, 128, 7)), a = nuevo(), original = new Mapa(128, 128, 7);
    const linea = escenarioLinea(); a.mapa.altura.set(linea.mapa.altura); a.mapa.suelo.set(linea.mapa.suelo);
    const copia = (texto: string) => { const m = nuevo(); m.mapa.altura.set(linea.mapa.altura); m.mapa.suelo.set(linea.mapa.suelo); expect(cargar(m, texto)).toBe(true); return m; };
    a.monedas = 47; a.comprar('bodega'); a.gratis = true;
    for (const e of linea.entidades.values()) a.construir(e.tipo, e.x, e.y, 'dir' in e ? e.dir : 0);
    a.construir('subterraneo', 60, 90, 0, 'entra'); a.construir('subterraneo', 64, 90, 0, 'sale');
    a.demoler(90, 100);
    correr(a, 6000);
    const b = copia(guardar(a, original));
    expect(b.monedas).toBe(17); expect(b.mejoras.has('bodega')).toBe(true);
    expect(b.entidades.size).toBe(a.entidades.size); expect(b.contarObjetos()).toBe(a.contarObjetos());
    expect(b.mapa.arbol).toEqual(a.mapa.arbol);
    expect(guardar(b, original)).toBe(guardar(a, original));
    correr(a, 2400); correr(b, 2400);
    expect(Math.abs(b.producido.cereza! - a.producido.cereza!)).toBeLessThanOrEqual(3);
    expect(cargar(nuevo(), '{"version":99}')).toBe(false);
  });
});

describe('honey y natural', () => {
  /** De una bodega a la marquesina y de ahí a otra bodega. */
  const secar = (m: Mundo, contenido: Bodega['contenido'], pasos: number) => {
    const a = m.construir('bodega', 0, 0) as Bodega;
    a.contenido = contenido; a.total = Object.values(contenido).reduce((x, y) => x + y, 0);
    m.construir('brazo', 2, 0, 0); m.construir('marquesina', 3, 0); m.construir('brazo', 6, 0, 0);
    const b = m.construir('bodega', 7, 0) as Bodega;
    correr(m, pasos);
    return b.contenido;
  };
  it('la marquesina no recibe baba ni cereza sin haberlo desbloqueado', () => {
    expect(secar(plano(), { baba: 10, cereza: 20, humedo: 10 }, 3000)).toEqual({ seco: 5 });
  });
  it('con baba de honey sale honey y con cereza entera, natural', () => {
    const m = plano(); m.mejoras.add('honey');
    expect(secar(m, { babaHoney: 15 }, 3000)).toEqual({ secoHoney: 5 });
    const n = plano(); n.mejoras.add('natural');
    expect(secar(n, { cereza: 20 }, 3600)).toEqual({ secoNatural: 5 });
    expect(n.producido.pulpa).toBeUndefined();
  });
  it('la despulpadora de honey saca 3 de baba y solo 1 de pulpa por cada 4 de cereza', () => {
    const m = plano(), normal = m.construir('despulpadora', 0, 0) as Maquina, honey = m.construir('despulpadoraHoney', 4, 0) as Maquina;
    normal.entrada = { cereza: 4 }; honey.entrada = { cereza: 4 };
    correr(m, 100);
    expect(normal.salida).toEqual({ baba: 2, pulpa: 2 });
    expect(honey.salida).toEqual({ babaHoney: 3, pulpa: 1 });
  });
  it('una línea de honey vieja (baba normal en la marquesina) sigue funcionando al abrir su partida', () => {
    const m = plano(); m.heredadas = true; m.mejoras.add('honey');
    const a = m.construir('bodega', 0, 0) as Bodega; a.contenido = { cereza: 20 }; a.total = 20;
    m.construir('brazo', 2, 0, 0); m.construir('despulpadora', 3, 0); m.construir('brazo', 5, 0, 0);
    m.construir('marquesina', 6, 0); m.construir('brazo', 9, 0, 0); m.construir('bodega', 10, 0);
    const d = JSON.parse(guardar(m, new Mapa(64, 32, 1))); delete d.heredadas; // partida de antes de la 0.9.0
    const n = plano(); expect(cargar(n, JSON.stringify(d))).toBe(true); expect(n.heredadas).toBe(true);
    correr(n, 6000);
    expect((n.en(10, 0) as Bodega).contenido).toEqual({ secoHoney: 5 });
  });
  it('cada uno se trilla y empaca aparte, aunque vayan mezclados', () => {
    const m = plano(); m.mejoras.add('honey'); m.mejoras.add('natural');
    const t = m.construir('trilladora', 0, 0) as Maquina, e = m.construir('ensacadora', 10, 0) as Maquina;
    m.paso();
    t.entrada = { seco: 4, secoHoney: 4, secoNatural: 4 }; e.entrada = { verde: 35, verdeHoney: 35, verdeNatural: 35 };
    correr(m, 700);
    expect(t.salida).toEqual({ verdeNatural: 2, verdeHoney: 3, verde: 3, cisco: 4 });
    expect(e.salida).toEqual({ costalNatural: 1, costalHoney: 1, costalVerde: 1 });
  });
  it('el gancho va como un brazo de su nivel y respeta su filtro', () => {
    const m = plano(), a = m.construir('bodega', 0, 0) as Bodega;
    a.contenido = { cereza: 300, pulpa: 300 }; a.total = 600;
    m.construir('brazo', 2, 0, 0); const g = m.construir('gancho', 2, 0, 0) as Brazo, b = m.construir('bodega', 3, 0) as Bodega;
    m.filtrar(g, 'pulpa'); g.nivel = {}; correr(m, 1200);
    expect(b.total).toBe(30); expect(b.contenido.cereza).toBeUndefined();
  });
});

describe('brazos y edificios', () => {
  it('un brazo al máximo hace 120 viajes por minuto entre bodegas', () => {
    const m = plano();
    const a = m.construir('bodega', 0, 0) as Bodega;
    a.contenido.cereza = 500; a.total = 500;
    m.construir('brazo', 2, 0, 0);
    const b = m.construir('bodega', 3, 0) as Bodega;
    correr(m, 1200);
    expect(b.total).toBe(120);
    expect(a.total + b.total).toBe(500);
  });

  it('el café llega del lote a la bodega y no se pierde', () => {
    const m = plano();
    const l = m.construir('lote', 0, 4) as Lote, r = m.construir('recibo', 1, 1) as Recibo;
    m.construir('casa', 0, 9);
    m.construir('brazo', 3, 1, 0);
    for (let x = 4; x < 12; x++) banda(m, x, 1, 0);
    const brazo = m.construir('brazo', 12, 1, 0);
    const b = m.construir('bodega', 13, 1) as Bodega;
    correr(m, 6000);
    const enManos = [...m.brazos].filter((z) => z.mano).length;
    expect(brazo).not.toBeNull();
    expect(l.kilos + r.recolectores.reduce((n, p) => n + p.carga, 0) + suma(r.salida) + m.contarObjetos() + enManos + b.total).toBe(15 + 30);
    expect(b.total).toBeGreaterThan(28);
  });

  it('respeta río, desnivel y espacio ocupado', () => {
    const m = plano();
    m.mapa.suelo[m.mapa.indice(5, 5)] = Suelo.Agua;
    m.mapa.altura[m.mapa.indice(10, 10)] = 1;
    expect(m.impedimento('banda', 5, 5)).toMatch(/río/);
    expect(m.impedimento('lote', 9, 9)).toMatch(/nivel/);
    m.construir('lote', 20, 20);
    expect(m.impedimento('bodega', 22, 22)).toMatch(/Ya hay/);
    expect(m.impedimento('lote', 62, 0)).toMatch(/Fuera/);
  });
});

describe('fábrica', () => {
  it('la línea base produce 15 kg de pergamino seco por minuto', () => {
    const m = escenarioLinea();
    correr(m, 20 * 60 * 10); // Arranque: se llenan tanques y marquesinas.
    const antes = m.producido.seco ?? 0;
    correr(m, 20 * 60 * 6);
    expect(((m.producido.seco ?? 0) - antes) / 6).toBeGreaterThanOrEqual(14);
    expect(((m.producido.seco ?? 0) - antes) / 6).toBeLessThanOrEqual(16);
    expect(m.producido.abono).toBeGreaterThan(80);
  });

  it('el brazo solo entrega lo que la máquina usa', () => {
    const m = plano();
    const b = m.construir('bodega', 0, 0) as Bodega;
    b.contenido.cereza = 50; b.contenido.pulpa = 3; b.total = 53;
    m.construir('brazo', 2, 0, 0);
    const c = m.construir('compostera', 3, 0) as Maquina;
    correr(m, 400);
    expect(c.entrada).toEqual({ pulpa: 3 });
    expect(b.contenido.cereza).toBe(50);
  });

  it('pulpa con cisco da abono premium; sin cisco sigue saliendo el normal', () => {
    const m = plano(), b = m.construir('bodega', 0, 0) as Bodega;
    b.contenido = { pulpa: 30, cisco: 2 }; b.total = 32;
    m.construir('brazo', 2, 0, 0); m.construir('compostera', 3, 0); m.construir('brazo', 5, 0, 0);
    const fin = m.construir('bodega', 6, 0) as Bodega;
    correr(m, 4000);
    expect(m.producido.abonoPremium).toBe(4); expect(m.producido.abono).toBe(8);
    expect(Object.keys(fin.contenido)).toHaveLength(1);
  });

  it('el abono premium sube el lote a 14 por minuto y se gasta primero', () => {
    const m = plano(), l = m.construir('lote', 0, 0) as Lote;
    l.kilos = 0; l.abono = 2; l.abonoPremium = 1;
    correr(m, 1200);
    expect(l.kilos).toBeGreaterThanOrEqual(13); expect(l.kilos).toBeLessThanOrEqual(14);
    expect([l.abonoPremium, l.abono]).toEqual([0, 2]);
  });

  it('una finca con ruedas, postes y tuberías de antes abre sin ellas y sigue trabajando', () => {
    const vieja = (region: 'valle' | 'huila') => {
      const m = new Mundo(Mapa.de(region)); m.monedas = 5; m.gratis = true;
      const d = JSON.parse(guardar(m, Mapa.de(region))), { x, y } = REGIONES[region].inicio;
      const s = Array.from({ length: 200 }, (_, i) => ({ x: x - 10 + i % 20, y: y - 5 + Math.floor(i / 20) })).find((c) => !m.impedimento('despulpadora', c.x, c.y))!;
      d.mejoras = ['bodega', 'energia', 'beneficio'];
      d.edificios = [{ tipo: 'rueda', x: 1, y: 1 }, { tipo: 'poste', x: 3, y: 1 }, { tipo: 'bomba', x: 4, y: 1 }, { tipo: 'tuberia', ...s },
        { tipo: 'despulpadora', ...s, entrada: { cereza: 4 }, salida: {}, avance: -1, estado: 'sin-energia', receta: { entra: { cereza: 4 }, agua: 1, sale: { baba: 2, pulpa: 2 }, ticks: 80 } }];
      const n = new Mundo(Mapa.de(region)); expect(cargar(n, JSON.stringify(d))).toBe(true);
      expect(n.entidades.size).toBe(1); expect([...n.maquinas][0]!.estado).toBe('falta-insumo');
      correr(n, 100); expect(n.producido.baba).toBe(2);
      return n;
    };
    const v = vieja('valle'); expect(v.monedas).toBe(155); // Vuelven los 60 de la energía y los 90 del Beneficio.
    const h = vieja('huila'); expect(h.monedas).toBe(155); expect([...h.mejoras]).toEqual(['bodega']);
  });

  it('una finca guardada antes del abono premium abre bien', () => {
    const m = plano(), mapa = new Mapa(64, 32, 1);
    m.construir('lote', 0, 0);
    const viejo = JSON.parse(guardar(m, mapa));
    for (const e of viejo.edificios) { delete e.abonoPremium; delete e.mejora; }
    const n = plano(); expect(cargar(n, JSON.stringify(viejo))).toBe(true);
    correr(n, 600);
    expect([...n.lotes][0]!.kilos).toBe(18);
  });

  it('el abono sube la producción del lote de 6 a 10 por minuto', () => {
    const m = plano();
    const l = m.construir('lote', 0, 0) as Lote;
    l.kilos = 0; l.abono = 2;
    correr(m, 1200);
    expect(l.kilos).toBeGreaterThanOrEqual(9); expect(l.kilos).toBeLessThanOrEqual(10);
  });
});

describe('brazo automático', () => {
  it('adivina la dirección según lo que tiene al lado', () => {
    const m = plano();
    m.construir('recibo', 1, 1);
    expect(m.sugerirDir(3, 1)).toBeNull();
    banda(m, 4, 1, 1);
    expect(m.sugerirDir(3, 1)).toBe(0);
    m.construir('bodega', 6, 1);
    expect(m.sugerirDir(5, 1)).toBe(0);
    m.construir('tanque', 2, 10); banda(m, 2, 8, 0); banda(m, 3, 8, 0);
    expect(m.sugerirDir(2, 9)).toBe(1);
    m.construir('brazo', 2, 9, 1);
    expect(m.sugerirDir(3, 9)).toBe(3);
  });
});

describe('deshacer y rehacer', () => {
  it('devuelve edificios con su contenido, giros y árboles', () => {
    const m = plano(), h = m.historial;
    m.mapa.arbol[m.mapa.indice(1, 1)] = 2;
    h.abrir(); const b = m.construir('bodega', 0, 0) as Bodega; h.cerrar();
    expect(m.mapa.arbol[m.mapa.indice(1, 1)]).toBe(0);
    b.contenido.seco = 40; b.total = 40;
    h.abrir(); for (let x = 3; x < 8; x++) banda(m, x, 0, 0); h.cerrar();
    h.abrir(); m.rotar(5, 0); h.cerrar();
    h.abrir(); m.demoler(0, 0); h.cerrar();
    expect(m.en(0, 0)).toBeNull();
    h.deshacer(); expect((m.en(0, 0) as Bodega).total).toBe(40);
    h.deshacer(); expect((m.en(5, 0) as Banda).dir).toBe(0);
    expect((m.en(4, 0) as Banda).siguiente).toBe(m.en(5, 0));
    h.deshacer(); expect(m.bandas.size).toBe(0);
    h.deshacer(); expect(m.entidades.size).toBe(0);
    expect(m.mapa.arbol[m.mapa.indice(1, 1)]).toBe(2);
    expect(h.puedeDeshacer).toBe(false);
    h.rehacer(); h.rehacer(); expect(m.bandas.size).toBe(5);
    h.abrir(); banda(m, 9, 0, 0); h.cerrar();
    expect(h.puedeRehacer).toBe(false);
  });
});

describe('mapa', () => {
  it('es determinista y no tiene saltos de más de un nivel', () => {
    const a = new Mapa(128, 128, 7), b = new Mapa(128, 128, 7);
    expect(a.altura).toEqual(b.altura); expect(a.arbol).toEqual(b.arbol);
    for (let y = 0; y < 128; y++) for (let x = 1; x < 128; x++) {
      expect(Math.abs(a.altura[a.indice(x, y)]! - a.altura[a.indice(x - 1, y)]!)).toBeLessThanOrEqual(1);
    }
    expect(Math.max(...a.altura)).toBeGreaterThanOrEqual(5);
  });
});

describe('rapidez de las máquinas', () => {
  it('sube solo con lo que de verdad la hace trabajar más rápido', () => {
    const mundo = plano(), m = mundo.construir('despulpadora', 5, 5, 0) as Maquina;
    expect([0, 1, 2].map((ritmo) => { m.nivel = { ritmo }; return mundo.rapidez(m); })).toEqual([1, 1.5, 2]);
    m.nivel = {}; mundo.finca.mecanico = 1;
    expect(mundo.rapidez(m)).toBeGreaterThan(1);
  });
});
