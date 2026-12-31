import { Avisos } from '../src/sim/avisos';
import { describe, expect, it } from 'vitest';
import { LARGO_NOMBRE, type IdFinca } from '../src/data/finca';
import { COMPRADORES, precioCon, type IdComprador, type TipoCostal, FINAS, MATA, NOMBRE_OBJETO, PRECIO, REGALO, ROYA, RECETAS, suma } from '../src/data/catalogo';
import { cargar, guardar } from '../src/save/partida';
import { areaDe, camposCerca, cosechaDe, maduras, rindeCampo } from '../src/sim/campos';
import { Mapa, Suelo } from '../src/sim/mapa';
import { Mundo, type Bodega, type Brazo, type Lote, type Maquina, type Muelle, type Recibo } from '../src/sim/mundo';

const correr = (m: Mundo, n: number) => { for (let i = 0; i < n; i++) m.paso(); };
const huila = () => new Mundo(Mapa.de('huila'));
function plano() {
  const mapa = new Mapa(64, 32, 1);
  mapa.suelo.fill(Suelo.Pasto); mapa.altura.fill(0); mapa.arbol.fill(0);
  const m = new Mundo(mapa);
  m.gratis = true;
  return m;
}
/** Recibo con su casa al lado. */
const conGente = (m: Mundo) => { const r = m.construir('recibo', 36, 77) as Recibo; m.construir('casa', 33, 77); return r; };

describe('mapa del Huila', () => {
  it('los campos son de distintos tamaños, no se pisan y quedan en una sola terraza', () => {
    const m = Mapa.de('huila'), zonas = [...m.campos, ...m.adornos];
    expect(new Set(m.campos.map(areaDe)).size).toBeGreaterThan(8);
    const vistas = new Set<number>();
    for (const z of zonas) {
      const alturas = new Set<number>();
      for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) {
        const i = m.indice(x, y);
        expect(vistas.has(i)).toBe(false); vistas.add(i);
        alturas.add(m.altura[i]!);
        expect(m.suelo[i]).toBe(Suelo.Pasto); expect(m.arbol[i]).toBe(0);
      }
      expect(alturas.size).toBe(1);
    }
  });
  it('no se construye sobre un campo ni sobre la casa', () => {
    const m = huila(), c = m.campos[0]!, a = m.mapa.adornos[0]!; m.gratis = true;
    expect(m.construir('bodega', c.x, c.y)).toBeNull(); expect(m.construir('banda', a.x, a.y)).toBeNull();
    expect(m.impedimento('lote', 46, 80)).toContain('zona de cultivo');
  });
});

describe('siembra', () => {
  it('el primer campo pequeño de Castillo es regalado; los demás cobran por mata', () => {
    const m = huila(), [a, b] = m.campos as [typeof m.campos[0], typeof m.campos[0]];
    expect(areaDe(a!)).toBeLessThanOrEqual(REGALO);
    expect(m.costoSiembra(m.campos[9]!, 'castillo')).toBe(154);
    expect(m.sembrar(a!, 'castillo')).toBe(true);
    expect(m.sembrar(b!, 'castillo')).toBe(false);
    m.monedas = 40; expect(m.sembrar(b!, 'castillo')).toBe(true); expect(m.monedas).toBe(5);
  });
  it('deshacer devuelve la plata y lo que había; arrancar solo con un toque', () => {
    const m = huila(), c = m.campos[0]!;
    m.monedas = 96; m.historial.abrir(); m.sembrar(c, 'caturra'); m.historial.cerrar();
    expect(m.monedas).toBe(0);
    m.historial.deshacer(); expect([m.monedas, c.variedad]).toEqual([96, null]);
    m.historial.rehacer(); expect([m.monedas, c.variedad]).toEqual([0, 'caturra']);
    expect(m.demoler(c.x, c.y)).toBe(false); expect(m.demoler(c.x, c.y, true)).toBe(true); expect([m.monedas, c.variedad]).toEqual([96, null]);
  });
  it('crece antes de dar café y nadie lo cosecha sin recibo', () => {
    const m = huila(), c = m.campos[0]!;
    m.sembrar(c, 'castillo'); correr(m, MATA.crece - 1); expect(maduras(c)).toBe(0);
    correr(m, MATA.ticks + 5); expect(maduras(c)).toBe(24); expect(m.producido.cereza).toBeUndefined();
  });
});

describe('recolectores', () => {
  it('cosechan solo lo maduro, sin perder ni inventar un kilo', () => {
    const m = huila(), c = m.campos[0]!;
    m.sembrar(c, 'castillo');
    const r = conGente(m);
    correr(m, 6000);
    expect(m.producido.cereza).toBe(suma(r.salida) + r.recolectores.reduce((n, p) => n + p.carga, 0));
    expect(m.producido.cereza).toBeGreaterThan(40);
    expect(suma(r.salida)).toBeLessThanOrEqual(60);
  });
  it('dos recolectores dan abasto con El Plan: el ritmo es el que promete la ficha', () => {
    const m = huila(), c = m.campos[0]!;
    m.sembrar(c, 'castillo');
    const r = conGente(m);
    correr(m, 6000); const antes = m.producido.cereza!;
    for (let i = 0; i < 12000; i++) { m.paso(); r.salida = {}; }
    const real = (m.producido.cereza! - antes) / 10;
    expect(rindeCampo(c)).toBeCloseTo(16, 1);
    expect(real).toBeGreaterThan(rindeCampo(c) * 0.72);
  });
  it('un brazo saca la cereza del recibo y el segundo recibo se paga', () => {
    const m = huila();
    m.construir('recibo', 36, 77); expect(m.construir('recibo', 40, 77)).toBeNull();
    m.monedas = 30; expect(m.construir('recibo', 40, 77)).not.toBeNull(); expect(m.monedas).toBe(0);
    expect(camposCerca(m, { x: 36, y: 77 }).length).toBeGreaterThan(2);
    m.demoler(40, 77); expect(m.monedas).toBe(30);
    const r = m.en(36, 77) as Recibo; r.salida = { cereza_geisha: 9 };
    m.construir('brazo', 38, 77, 0); const b = m.construir('bodega', 39, 77) as Bodega;
    correr(m, 700); expect(b.contenido.cereza_geisha).toBe(9);
  });
  it('si arrancan el campo mientras cosechan, siguen sin problema', () => {
    const m = huila(), c = m.campos[0]!;
    m.sembrar(c, 'castillo'); conGente(m); correr(m, 1700);
    m.demoler(c.x, c.y, true); correr(m, 600); m.monedas = 999; m.sembrar(c, 'geisha'); correr(m, 9000);
    expect(m.producido.cereza_geisha).toBeGreaterThan(0);
  });
});

describe('roya y abono', () => {
  it('Castillo resiste; Caturra se enferma sin abono y el brazo que abona la cura', () => {
    const m = huila(), a = m.campos[0]!, c = m.campos[1]!;
    m.monedas = 500; m.sembrar(a, 'castillo'); m.sembrar(c, 'caturra');
    correr(m, 2500); expect(a.roya).toBe(0); expect(c.roya).toBe(1300);
    m.gratis = true; const b = m.construir('bodega', 35, 81) as Bodega; b.contenido = { abono: 200 }; b.total = 200;
    m.construir('brazo', 34, 81, 2);
    correr(m, 1000); expect(c.roya).toBe(0); expect(rindeCampo(c)).toBeGreaterThan(20);
  });
  it('fumigar cuesta según el campo', () => {
    const m = huila(), c = m.campos[1]!;
    m.monedas = 99999; m.sembrar(c, 'caturra'); const queda = m.monedas; correr(m, 1700);
    expect(m.fumigar(c)).toBe(true); expect(c.roya).toBe(0); expect(queda - m.monedas).toBe(39);
  });
  it('en el Valle, un lote de Caturra enfermo rinde menos y resembrar conserva el abono', () => {
    const m = plano(), l = m.construir('lote', 5, 5) as Lote; l.abono = 3;
    expect(m.construir('loteCaturra', 6, 6)).toBeNull();
    const c = m.construir('loteCaturra', 5, 5) as Lote;
    expect([c.abono, c.kilos, m.lotes.size]).toEqual([3, 0, 1]);
    c.abono = 0; c.roya = ROYA.ticks; correr(m, 2000); const enfermo = c.kilos;
    c.kilos = 0; m.monedas = 10; m.fumigar(c); correr(m, 2000); expect(c.kilos).toBeGreaterThan(enfermo * 2);
  });
});

describe('variedades y biorreactor', () => {
  it('cada variedad tiene nombre, precio y receta propias', () => {
    for (const v of FINAS) for (const t of Object.keys(PRECIO).filter((k) => k.startsWith('costal') && k !== 'costalPasilla' && !k.includes('_'))) {
      const k = `${t}_${v}` as keyof typeof PRECIO;
      expect(PRECIO[k]).toBeGreaterThan(PRECIO[t as keyof typeof PRECIO]); expect(NOMBRE_OBJETO[k]).toBeTruthy();
      expect(RECETAS.ensacadora.some((r) => r.sale[k])).toBe(true);
    }
    expect(PRECIO.costalVerde_geisha).toBe(1200);
  });
  it('no se mezclan aunque entren juntas a la misma máquina', () => {
    const m = plano(), t = m.construir('tanque', 0, 0) as Maquina;
    t.entrada = { baba: 10, baba_geisha: 10, baba_caturra: 9 }; correr(m, 5000);
    expect(t.salida).toEqual({ fermentada: 10, fermentada_geisha: 10 }); expect(t.entrada.baba_caturra).toBe(9);
  });
  it('del biorreactor a las camas y al costal; la marquesina no la recibe', () => {
    const m = plano(); for (const x of ['honey', 'natural', 'camas', 'bio'] as const) m.mejoras.add(x);
    const b = m.construir('biorreactor', 0, 0) as Maquina; m.construir('brazo', 2, 0, 0); m.construir('camas', 3, 0); m.construir('brazo', 6, 0, 0);
    const t = m.construir('trilladora', 7, 0) as Maquina, q = m.construir('marquesina', 0, 10) as Maquina;
    m.construir('brazo', 2, 1, 2); m.paso();
    b.entrada = { cereza_geisha: 20 }; correr(m, 5200);
    expect(t.salida).toEqual({ verdeBio_geisha: 2, cisco: 2 }); expect(q.entrada).toEqual({});
  });
  it('un filtro puede dejar pasar todo lo de una variedad', () => {
    const m = plano(), a = m.construir('bodega', 0, 0) as Bodega;
    a.contenido = { cereza: 20, cereza_geisha: 5, seco_geisha: 5 }; a.total = 30;
    const g = m.construir('gancho', 2, 0, 0) as Brazo, b = m.construir('bodega', 3, 0) as Bodega;
    m.filtrar(g, 'todo_geisha'); correr(m, 1200);
    expect(b.contenido).toEqual({ cereza_geisha: 5 }); m.vaciarBodega(b); correr(m, 1200); // Una bodega, un producto.
    expect(b.contenido).toEqual({ seco_geisha: 5 }); expect(a.contenido.cereza).toBe(20);
  });
});

it('la partida del Huila se guarda y sigue igual', () => {
  const a = huila(); a.sembrar(a.campos[0]!, 'castillo'); conGente(a); a.monedas = 300; a.construir('recibo', 40, 77); a.construir('casa', 40, 80); a.mejorar(a.en(40, 80)!, 'gente'); a.mejorar(a.en(36, 77)!, 'alcance'); correr(a, 3000);
  const b = huila(); expect(cargar(b, guardar(a, Mapa.de('huila')))).toBe(true);
  expect(b.monedas).toBe(a.monedas);
  correr(a, 2000); correr(b, 2000);
  expect(b.producido).toEqual(a.producido); expect(b.campos[0]).toEqual(a.campos[0]);
});

describe('casas, precios y mejoras', () => {
  it('cada casa manda su gente al recibo más cercano y se agranda', () => {
    const m = plano(), r = m.construir('recibo', 10, 10) as Recibo; m.mejorar(r, 'puestos'); m.mejorar(r, 'puestos');
    correr(m, 20); expect([r.recolectores.length, r.estado]).toEqual([0, 'sin-gente']);
    const c = m.construir('casa', 7, 10)!; expect(r.recolectores.length).toBe(2);
    m.mejorar(c, 'gente'); m.mejorar(c, 'gente'); expect(r.recolectores.length).toBe(4); expect(m.mejorar(c, 'gente')).toBe(false);
    m.construir('casa', 30, 10); const otro = m.construir('recibo', 33, 10) as Recibo;
    expect([r.recolectores.length, otro.recolectores.length]).toEqual([4, 2]);
    m.demoler(33, 10); expect(r.recolectores.length).toBe(6); m.demoler(7, 10); expect(r.recolectores.length).toBe(2);
  });
  it('al recibo le caben 2, 4 o 6; quien no cabe va al siguiente o espera, y se avisa', () => {
    const m = plano(), r = m.construir('recibo', 10, 10) as Recibo, a = new Avisos(m); for (const x of [7, 4, 1]) m.construir('casa', x, 10); a.revisar();
    expect([r.recolectores.length, m.sinPuesto]).toEqual([2, 4]); expect(a.revisar().map((x) => x.texto)).toContain('Hay 4 trabajadores sin puesto: mejora un Recibo o pon otro');
    m.historial.abrir(); m.mejorar(r, 'puestos'); m.historial.cerrar(); expect([r.recolectores.length, m.sinPuesto]).toEqual([4, 2]); m.historial.deshacer(); expect([r.recolectores.length, m.sinPuesto]).toEqual([2, 4]); m.historial.rehacer();
    const otro = m.construir('recibo', 20, 20) as Recibo; expect([r.recolectores.length, otro.recolectores.length, m.sinPuesto]).toEqual([4, 2, 0]);
  });
  it('un recibo de antes, con más gente de la que cabe, queda regalado en el nivel que necesita', () => {
    const m = huila(); m.gratis = true; const r = m.construir('recibo', 36, 77) as Recibo; m.construir('casa', 41, 77); m.construir('casa', 41, 80); m.mejorar(r, 'puestos'); expect(r.recolectores.length).toBe(4);
    const d = JSON.parse(guardar(m, huila().mapa)) as { puestos?: true; edificios: { tipo: string; nivel: object; invertido: number }[] }; delete d.puestos; for (const e of d.edificios) if (e.tipo === 'recibo') { e.nivel = {}; e.invertido = 0; }
    const n = huila(); expect(cargar(n, JSON.stringify(d))).toBe(true); const s = n.en(36, 77) as Recibo; expect([s.nivel.puestos, s.recolectores.length, s.invertido, n.sinPuesto]).toEqual([1, 4, 0, 0]);
  });
  it('quitar devuelve todo, con mejoras; deshacer y rehacer cuadran la plata', () => {
    const m = plano(), h = m.historial; m.gratis = false; m.monedas = 200;
    const hacer = (f: () => void) => { h.abrir(); f(); h.cerrar(); };
    hacer(() => m.construir('casa', 0, 0)); expect(m.monedas).toBe(200);
    hacer(() => m.construir('casa', 3, 0)); expect(m.monedas).toBe(160);
    hacer(() => m.mejorar(m.en(3, 0)!, 'gente')); expect(m.monedas).toBe(140);
    hacer(() => m.demoler(3, 0)); expect(m.monedas).toBe(200);
    m.monedas = 10; expect(h.deshacer()).toBe(50); expect(m.monedas).toBe(10); expect(m.casas.size).toBe(1);
    m.monedas = 200; expect(h.deshacer()).toBe(0); expect(m.monedas).toBe(140);
    h.deshacer(); expect([m.monedas, m.en(3, 0)!.nivel.gente]).toEqual([160, 0]);
    h.deshacer(); expect([m.monedas, m.casas.size]).toEqual([200, 1]);
    h.rehacer(); h.rehacer(); h.rehacer(); expect([m.monedas, m.casas.size]).toEqual([200, 1]);
  });
  it('la gratis se puede mover sin pagar y nunca se gana plata poniendo y quitando', () => {
    const m = plano(); m.gratis = false; m.monedas = 160;
    m.construir('ensacadora', 0, 0); m.construir('ensacadora', 3, 0); expect(m.monedas).toBe(145);
    m.demoler(0, 0); m.construir('ensacadora', 6, 0); expect(m.monedas).toBe(145);
    m.demoler(3, 0); m.demoler(6, 0); expect(m.monedas).toBe(160);
    for (let x = 0; x < 30; x++) m.construir('banda', x, 5, 0); expect(m.monedas).toBe(155);
    const antes = m.monedas; for (let x = 0; x < 30; x++) m.construir('divisor', x, 5, 0);
    expect(antes - m.monedas).toBe(30 * 5 - 5); for (let x = 0; x < 30; x++) m.demoler(x, 5); expect(m.monedas).toBe(160);
    m.monedas = 2; for (let x = 0; x < 30; x++) m.construir('banda', x, 5, 0); expect([m.bandas.size, m.monedas]).toEqual([27, 0]);
  });
  it('el costo que se muestra al trazar es el que se cobra', () => {
    const m = plano(); m.gratis = false; m.monedas = 500; for (let x = 0; x < 10; x++) m.construir('banda', x, 5, 0);
    const ruta = Array.from({ length: 40 }, (_, x) => ({ x, y: 5 })), promete = m.costoDe('divisor', ruta).at(-1)!, antes = m.monedas;
    for (const p of ruta) m.construir('divisor', p.x, p.y, 0); expect(antes - m.monedas).toBe(promete);
  });
  it('las mejoras aceleran máquinas y amplían bodega y entrada', () => {
    const tandas = (n: number) => { const m = plano(), t = m.construir('ensacadora', 0, 0) as Maquina; for (let i = 0; i < n; i++) m.mejorar(t, 'ritmo'); t.entrada = { cereza: 80 }; correr(m, 165); return t.salida.costalCereza; };
    expect([tandas(0), tandas(2)]).toEqual([1, 2]);
    const m = plano(), b = m.construir('bodega', 0, 0) as Bodega; b.contenido = { cereza: 995 }; b.total = 995; m.mejorar(b, 'cupo');
    const a = m.construir('bodega', 3, 0) as Bodega; a.contenido = { cereza: 50 }; a.total = 50; m.construir('brazo', 2, 0, 2); correr(m, 3200); expect(b.total).toBe(1045);
  });
  it('cada comprador paga distinto y solo recibe lo que compra', () => {
    const m = plano(), a = m.construir('bodega', 0, 0) as Bodega, d = m.construir('muelle', 3, 0) as Muelle; m.construir('brazo', 2, 0, 0);
    expect(m.venderA(d, 'exportador')).toBe(false); expect(m.venderA(d, 'intermediario')).toBe(true);
    a.contenido = { costalCereza: 1 }; a.total = 40; correr(m, 100); expect(m.monedas).toBe(27);
    m.vendido.costalVerde = 15; m.monedas = 0; expect(m.venderA(d, 'exportador')).toBe(true);
    a.contenido = { costalCereza: 2, costalVerde_geisha: 3 }; a.total = 185; correr(m, 1500);
    expect([m.monedas, d.total, a.contenido.costalCereza]).toEqual([0, 3, 2]); // Espera el viaje completo y no recibe cereza.
    a.contenido.costalVerde_geisha = 1; correr(m, 600); expect(m.monedas).toBe(4 * precioCon('exportador', 'costalVerde_geisha')); expect(precioCon('exportador', 'costalVerde_geisha')).toBe(1872);
  });
  it('ningún comprador es el mejor para todo', () => {
    const mejores = new Set(Object.keys(PRECIO).map((t) => (Object.keys(COMPRADORES) as IdComprador[]).sort((x, y) => precioCon(y, t as TipoCostal) - precioCon(x, t as TipoCostal))[0]));
    expect(mejores.size).toBe(4);
  });
  it('si cambia el comprador con un costal en la mano, el brazo no se tranca', () => {
    const m = plano(), d = m.construir('muelle', 3, 0) as Muelle, b = m.construir('brazo', 2, 0, 0) as Brazo; m.construir('bodega', 0, 0);
    b.mano = 'costalCereza'; b.fase = 'soltar'; m.vendido.costalVerde = 3; m.venderA(d, 'tostadora'); correr(m, 500); expect([b.mano, m.monedas]).toEqual([null, 20]);
  });
  it('reiniciar un cultivo no cuesta y lo deja sin roya; cambiarlo cobra la diferencia', () => {
    const m = huila(), c = m.campos[0]!; m.monedas = 96; m.sembrar(c, 'caturra'); c.roya = 3000; correr(m, 2000); c.cogido = 8;
    expect(m.sembrar(c, 'caturra')).toBe(true); expect([m.monedas, c.roya, c.edad, c.cogido]).toEqual([0, 0, 0, 0]);
    expect(m.sembrar(c, 'castillo')).toBe(true); expect(m.monedas).toBe(96); // Primer Castillo pequeño: gratis.
    m.monedas = 999; m.sembrar(m.campos[1]!, 'castillo'); const antes = m.monedas; expect(m.sembrar(c, 'castillo')).toBe(true); expect(m.monedas).toBe(antes);
  });
  it('el primer despacho es gratis; el segundo es caro y se devuelve', () => {
    const m = plano(); m.gratis = false; m.monedas = 399; expect(m.construir('muelle', 0, 0)).not.toBeNull(); expect(m.construir('muelle', 5, 0)).toBeNull();
    m.monedas = 400; expect(m.construir('muelle', 5, 0)).not.toBeNull(); expect(m.monedas).toBe(0); m.demoler(5, 0); expect(m.monedas).toBe(400);
  });
  it('las mejoras de la finca cobran, llegan a un tope y se guardan con el nombre', () => {
    const m = huila(); m.monedas = 299; expect(m.mejorarFinca('almuerzo')).toBe(false); m.monedas = 9999;
    for (const n of [9699, 8499, 4999]) { expect(m.mejorarFinca('almuerzo')).toBe(true); expect(m.monedas).toBe(n); }
    expect(m.mejorarFinca('almuerzo')).toBe(false); m.bautizar('  La   Esperanza  '); m.bautizar('   '); expect(m.nombre).toBe('La Esperanza');
    m.bautizar('x'.repeat(60)); expect(m.nombre).toHaveLength(LARGO_NOMBRE); m.bautizar('<b>Ñandú</b>');
    const n = huila(); expect(cargar(n, guardar(m, huila().mapa))).toBe(true); expect([n.nombre, n.efecto('almuerzo'), n.efecto('fama')]).toEqual(['<b>Ñandú</b>', 1.5, 1]);
  });
  it('cada mejora de la gente hace coger más, y parecido a lo que dice la ficha', () => {
    const coge = (y: number, ...ids: IdFinca[]) => {
      const m = huila(); m.gratis = true; const r = m.construir('recibo', 36, y) as Recibo; m.construir('casa', 41, y); m.mejorar(r, 'puestos'); m.monedas = 99999; m.casa.tamano = 3;
      for (const id of ids) while (m.mejorarFinca(id));
      const c = m.campos[0]!; m.sembrar(c, 'castillo'); c.edad = MATA.crece;
      for (let i = 0; i < 12000; i++) { c.matas.fill(1); r.salida = {}; m.paso(); }
      return [m.producido.cereza! / 10, cosechaDe(m, r)] as const;
    };
    const cerca = coge(77), lejos = coge(83);
    for (const ids of [['almuerzo'], ['descanso'], ['canastos'], ['camarotes'], ['almuerzo', 'descanso', 'canastos']] as IdFinca[][]) {
      const [real, dice] = coge(77, ...ids); expect(real, ids.join()).toBeGreaterThan(cerca[0] * 1.03); expect(coge(83, ...ids)[0], ids.join()).toBeGreaterThan(lejos[0] * 1.12); expect(Math.abs(real / dice - 1), `${ids} ${real} ${dice}`).toBeLessThan(0.25);
    }
  });
  it('agrónomo, vigilancia, mecánico y buen nombre', () => {
    const m = huila(); m.monedas = 99999; m.casa.tamano = 3; const c = m.campos[0]!; m.sembrar(c, 'caturra'); const antes = rindeCampo(c, m);
    while (m.mejorarFinca('luna')); expect(rindeCampo(c, m) / antes).toBeCloseTo(1.3); while (m.mejorarFinca('sombra')); c.edad = MATA.crece; c.roya = 0; correr(m, 1000); expect(c.roya).toBeCloseTo(250);
    while (m.mejorarFinca('fama')); expect(m.precioDeVenta('federacion', 'costalVerde')).toBe(390); expect(m.precioDeVenta('tostadora', 'costalCereza')).toBe(0);
  });
  it('la eficiencia dice cuánto trabaja y qué la frena', () => {
    const m = plano(), e = m.construir('ensacadora', 0, 0) as Maquina; correr(m, 100); expect(e.uso.eficiencia).toEqual({ trabaja: 0, falta: 1, llena: 0 });
    correr(m, 1300); for (let i = 0; i < 1300; i++) { e.entrada = { cereza: 80 }; e.salida = {}; m.paso(); } expect(e.uso.eficiencia!.trabaja).toBeGreaterThan(0.97);
    for (let i = 0; i < 3000; i++) { e.entrada = { cereza: 80 }; m.paso(); } expect(e.uso.eficiencia!.llena).toBe(1);
  });
  it('en el Valle también se coge a mano; un brazo no arranca café', () => {
    const m = plano(); m.construir('lote', 0, 0); m.construir('brazo', 3, 1, 0); const b = m.construir('bodega', 4, 1) as Bodega;
    correr(m, 2000); expect(b.total).toBe(0);
    m.construir('recibo', 0, 5); m.construir('casa', 3, 5); correr(m, 4000); expect(m.producido.cereza).toBeGreaterThan(30);
  });
});
it('mide cuánto coge una persona', () => {
  const coger = (gente: number, oficio: number, lejos: number) => {
    const m = plano(); for (let i = 0; i < 8; i++) m.construir('lote', 10 + (i % 4) * 4, 8 + Math.floor(i / 4) * 4);
    const r = m.construir('recibo', 14, 4 - lejos) as Recibo, c = m.construir('casa', 18, 4 - lejos)!; for (let i = 0; i < gente; i++) m.mejorar(c, 'gente'); for (let i = 0; i < oficio; i++) m.mejorar(r, 'oficio');
    for (let i = 0; i < 12000; i++) { for (const l of m.lotes) l.kilos = 30; r.salida = {}; m.paso(); }
    return [m.producido.cereza! / 10, cosechaDe(m, r)] as const;
  };
  for (const [real, dice] of [coger(0, 0, 0), coger(2, 0, 0), coger(0, 2, 0), coger(0, 0, 4)]) expect(Math.abs(real - dice) / dice, `${real} ${dice}`).toBeLessThan(0.2);
});
