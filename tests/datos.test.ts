import { describe, expect, it } from 'vitest';
import { Datos, Observador, TOPE_DIA } from '../src/datos';
import { NIVELES } from '../src/data/niveles';
import { Mapa } from '../src/sim/mapa';
import { armarMuestra } from '../src/sim/muestra';
import { Mundo } from '../src/sim/mundo';

const caja = () => { const d = new Map<string, string>(); return { d, getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => { d.set(k, v); }, removeItem: (k: string) => { d.delete(k); } }; };
const servicio = (estado = 200) => { const llegan: { api_key: string; batch: { event: string; distinct_id: string; properties: Record<string, unknown> }[] }[] = []; const s = { estado, llegan, pedir: (async (_u: unknown, o: RequestInit) => { if (!s.estado) throw new Error('sin internet'); llegan.push(JSON.parse(o.body as string)); return new Response('', { status: s.estado }); }) as typeof fetch }; return s; };

describe('datos de juego', () => {
  it('sin dirección no pregunta, no guarda y no manda', async () => {
    const c = caja(), s = servicio(), q = new Datos('', '', c, {}, s.pedir); q.anotar('abre'); q.aceptar(); q.anotar('abre'); await q.enviar(); expect([q.falta, c.getItem('pachorio-datos')?.includes('abre') ?? false, s.llegan.length]).toEqual([false, false, 0]);
  });
  it('no manda ni guarda nada antes de aceptar los términos, y no los repite después', async () => {
    const c = caja(), s = servicio(), q = new Datos('https://x', 'phc_a', c, {}, s.pedir); q.anotar('abre'); await q.enviar(); expect([q.falta, c.d.size, s.llegan.length]).toEqual([true, 0, 0]);
    q.aceptar(); await new Promise((r) => setTimeout(r)); expect(s.llegan).toHaveLength(1); expect(new Datos('https://x', 'phc_a', c, {}, s.pedir).falta).toBe(false);
  });
  it('a quien había dicho que no con el aviso viejo le muestra los términos antes de mandar algo', async () => {
    const c = caja(), s = servicio(); c.setItem('pachorio-datos', '{"permiso":false,"id":"","cola":[]}'); const q = new Datos('https://x', 'phc_a', c, {}, s.pedir); q.anotar('abre'); await q.enviar(); expect([q.falta, s.llegan.length]).toEqual([true, 0]);
  });
  it('al aceptar manda lo anterior sin perfil, y si no hay internet lo guarda para después', async () => {
    const c = caja(), s = servicio(0), q = new Datos('https://x', 'phc_a', c, { version: '1' }, s.pedir); q.anotar('abre'); q.aceptar(); await new Promise((r) => setTimeout(r)); expect(s.llegan).toHaveLength(0);
    const guardada = JSON.parse(c.getItem('pachorio-datos')!).cola[0].uuid as string; expect(guardada).toMatch(/^[0-9a-f-]{36}$/);
    s.estado = 200; const otra = new Datos('https://x', 'phc_a', c, {}, s.pedir); await otra.enviar(); await otra.enviar(); expect(s.llegan).toHaveLength(1);
    const e = s.llegan[0]!.batch[0]!; expect([s.llegan[0]!.api_key, e.event, e.properties.version, e.properties.$process_person_profile, e.properties.$geoip_disable]).toEqual(['phc_a', 'abre', '1', false, true]); expect((e as unknown as { uuid: string }).uuid).toBe(guardada); expect(e.distinct_id).toMatch(/^[0-9a-f-]{36}$/);
  });
  it('la cola no crece sin fin', () => { const c = caja(), q = new Datos('https://x', 'phc_a', c, {}, servicio(0).pedir); q.aceptar(); for (let i = 0; i < 500; i++) q.anotar('sigue'); expect(JSON.parse(c.getItem('pachorio-datos')!).cola).toHaveLength(200); });
  it('anota metas, mejoras y primeras piezas una vez, y nunca el nombre de la finca', () => {
    const n = NIVELES[0]!, m = new Mundo(Mapa.de(n.region), n); m.estrenar(n); m.bautizar('Secreta'); m.monedas = 500;
    const c = caja(), q = new Datos('https://x', 'phc_a', c, {}, servicio(0).pedir); q.aceptar(); const o = new Observador(q, m, 'historia-valle', () => 1);
    m.comprar('bodega'); m.producido.baba = 5; m.revisarLogros(); const { x, y } = m.campos[0]!; for (let i = 1; i < 12; i++) if (m.construir('casa', x + i * 2, y - 5)) break; for (let i = 0; i < 200; i++) o.mirar(2);
    const cola = JSON.parse(c.getItem('pachorio-datos')!).cola as { event: string }[], cuenta = (e: string) => cola.filter((k) => k.event === e).length;
    expect(['abre', 'meta', 'desbloquea', 'primera_pieza', 'sigue'].map(cuenta)).toEqual([1, 1, 1, 1, 1]); expect(JSON.stringify(cola)).not.toContain('Secreta');
  });
  it('dice en qué paso va quien empieza y anota cada uno una sola vez', () => {
    const n = NIVELES[0]!, m = new Mundo(Mapa.de(n.region), n); m.estrenar(n);
    const c = caja(), q = new Datos('https://x', 'phc_a', c, {}, servicio(0).pedir); q.aceptar(); let recibo = false;
    const o = new Observador(q, m, 'historia-valle', () => 1, [{ texto: 'Siembra', lista: (w) => w.campos.some((k) => k.variedad) }, { texto: 'Recibo', lista: () => recibo }]);
    expect(m.sembrar(m.campos[0]!, 'castillo')).toBeTruthy(); o.mirar(2); recibo = true; o.mirar(2); recibo = false; o.mirar(2); o.estado('sale');
    const cola = (JSON.parse(c.getItem('pachorio-datos')!).cola as { event: string; properties: Record<string, unknown> }[]);
    expect(cola.map((e) => [e.event, e.properties.numero ?? null])).toEqual([['abre', null], ['paso', 1], ['siembra', null], ['paso', 2], ['sale', null]]);
    expect([cola[0]!.properties.meta, cola[1]!.properties.meta]).toEqual(['Paso 1. Siembra', 'Paso 2. Recibo']); expect(cola[4]!.properties.meta).toMatch(/^1\. /);
  });
  it('cuida el plan gratis: tope diario por aparato, pero lo importante pasa siempre', () => {
    const c = caja(), q = new Datos('https://x', 'phc_a', c, {}, servicio(0).pedir); q.aceptar(); for (let i = 0; i < TOPE_DIA + 50; i++) q.anotar('sigue'); expect(JSON.parse(c.getItem('pachorio-datos')!).hoy).toBe(TOPE_DIA);
    q.anotar('opina'); expect(JSON.parse(c.getItem('pachorio-datos')!).cola.at(-1).event).toBe('opina');
  });
  it('recargar no es otra visita; volver a los tres días sí', () => {
    const c = caja(); let q = new Datos('https://x', 'phc_a', c, {}, servicio(0).pedir); q.anotar('abre'); q.aceptar(); q = new Datos('https://x', 'phc_a', c, {}, servicio(0).pedir); expect(q.visita).toEqual({ visita: 1, dias_sin_venir: 0 });
    const g = JSON.parse(c.getItem('pachorio-datos')!); g.ultima -= 3 * 86_400_000 + 1000; c.setItem('pachorio-datos', JSON.stringify(g)); expect(new Datos('https://x', 'phc_a', c, {}, servicio(0).pedir).visita).toEqual({ visita: 2, dias_sin_venir: 3 });
  });
  it('una partida ya armada no manda de nuevo lo viejo, y cambiar de pestaña no llena la cuenta', () => {
    const n = NIVELES[0]!, m = new Mundo(Mapa.de(n.region), n); m.estrenar(n); armarMuestra(m); const c = caja(), q = new Datos('https://x', 'phc_a', c, {}, servicio(0).pedir); q.aceptar();
    const o = new Observador(q, m, 'historia-valle', () => 3); o.mirar(2); for (let i = 0; i < 5; i++) { o.noPudo('Te faltan 30'); o.noPudo('Te faltan 45'); } o.uso('guia'); for (let i = 0; i < 10; i++) o.estado('sale');
    const cola = (JSON.parse(c.getItem('pachorio-datos')!).cola as { event: string; properties: Record<string, unknown> }[]); expect(cola.map((e) => e.event)).toEqual(['abre', 'no_pudo', 'sale']); expect(cola[2]!.properties).toMatchObject({ uso_no_pudo: 10, uso_guia: 1, seg_x3: 2 });
  });
});
