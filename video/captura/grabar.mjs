import { createRequire } from 'module'; const { chromium } = createRequire(process.env.PLAYWRIGHT + '/')('playwright-core');
// Graba cuadro a cuadro el juego real (servidor de desarrollo encendido). node captura/grabar.mjs <toma> [cada]
import { spawn } from 'child_process'; import fs from 'fs';
const [toma, cada = '1'] = process.argv.slice(2), salto = +cada, URL = process.env.JUEGO ?? 'http://localhost:5188/', FPS = 30, prueba = salto > 1;
const TOMAS = {
  // finca, segundos, ritmo, cámara: [segundo, x, y, zoom]. La música va a 100 pulsos por minuto: todo dura múltiplos de 0,6 s.
  inicio: { n: 'valle', s: 4.2, v: 1, cam: [[0, 37, 49, 1.0], [4.2, 33, 46, 1.5]] },
  lavado: { n: 'valle', s: 19.8, v: 3, pasos: 1, cam: [[0, 0, 0, 2.4]] },
  escala: { n: 'huila', s: 5.4, v: 3, armar: 1, cam: [[0, 45, 61, 2.3], [.5, 45, 61, 2.3], [5.4, 47, 84, .62]] },
  variedades: { n: 'sierra', s: 7.8, v: 1, siembras: ['castillo', 'caturra', 'sl28', 'geisha'], cada: 1.8, cam: [[0, 53, 47.6, 2.5], [7.8, 53, 47.8, 2.8]] },
  procesos: { n: 'sierra', s: 12.6, v: 2, cada: 2.4, cam: [[0, 0, 0, 1.7]], columnas: [
    [['despulpadora', { cereza: 8 }, 'baba'], ['camas', { baba: 20 }, 'secoHoney'], ['trilladora', { secoHoney: 8 }]],
    [['camas', { cereza: 40 }, 'secoNatural'], ['trilladora', { secoNatural: 8 }, 'verdeNatural'], ['ensacadora', { verdeNatural: 40 }]],
    [['biorreactor', { cereza: 40 }, 'cerezaBio'], ['camas', { cerezaBio: 40 }, 'secoBio'], ['trilladora', { secoBio: 8 }]],
    [['cofermentador', { cereza: 36, lulo: 8 }, 'cerezaCofer'], ['secadora', { cerezaCofer: 36 }, 'secoCofer'], ['trilladora', { secoCofer: 8 }]],
    [['escogida', { excelso: 20 }, 'supremo'], ['tostador', { supremo: 20 }, 'tostado'], ['ensacadora', { tostado: 20 }]]] },
  valle: { n: 'valle', s: 4.6, v: 2, armar: 1, cam: [[0, 37, 54, 1.2], [4.6, 37.5, 48.5, 1.2]] },
  cauca: { n: 'cauca', s: 5.4, v: 2, armar: 1, ralo: 55, cam: [[0, 68, 65, 1.4], [5.4, 60, 64, 1.4]] },
  huila: { n: 'huila', s: 4.8, v: 2, armar: 1, cam: [[0, 46, 80, 1.15], [4.8, 46, 64, 1.15]] },
  sierra: { n: 'sierra', s: 5.2, v: 2, armar: 1, cam: [[0, 87, 20, 1.0], [5.2, 94, 34.5, 1.15]] },
  final: { n: 'sierra', s: 9.4, v: 2, armar: 1, cam: [[0, 54, 58, 1.8], [4.6, 60, 60, 0.55], [9.4, 61, 61, 0.45]] },
  mejora: { n: 'sierra', s: 6.6, v: 2, mejora: [1.8, 3.6], cam: [[0, 0, 0, 3.4]] },
  niveles: { n: 'sierra', s: 4.2, v: 2, maquinas: [0.6, 1.8], cam: [[0, 0, 0, 2.25], [4.2, 0, 0, 2.25]] },
  tiendas: { n: 'sierra', s: 7.8, v: 2, tiendas: 2.4, cam: [[0, 0, 0, 3.4]] },
  casa: { n: 'sierra', s: 4.8, v: 1, casa: 1, cam: [[0, 54, 58, 1]] },
  mascotas: { n: 'sierra', s: 6.6, v: 1, armar: 1, mascotas: { gato: [0.4], gallo: [1.3], mula: [3.2], perro: [4.7, 5.3] }, cam: [[0, 0, 0, 3.15]] },
  despacho: { n: 'sierra', s: 7.8, v: 1, despacho: 2.4, cam: [[0, 0, 0, 3.5]] },
  visita: { n: 'sierra', s: 4.2, v: 1, armar: 1, visita: 2.4, cam: [[0, 0, 0, 3.1]] },
  // Mapas libres: el código y el sitio histórico al que mira la cámara.
  mapa1: { n: 'valle', s: 1.8, v: 1, libre: 'V22N-CAFETO', sitio: 'hacienda', cam: [[0, 0, 0, 1.7], [1.8, 0, 0, 1.45]] },
  mapa2: { n: 'huila', s: 1.8, v: 1, libre: 'H22N-CAFETO', sitio: 'tatacoa', cam: [[0, 0, 0, 1.7], [1.8, 0, 0, 1.45]] },
  mapa3: { n: 'sierra', s: 2.4, v: 1, libre: 'S22N-CAFETO', sitio: 'pueblito', cam: [[0, 0, 0, 1.9], [2.4, 0, 0, 0.8]] },
  // Un asomo a la casa: [desde, cuarto, vista, qué se toca y cuándo]. La nevera se queda cerrada: es sorpresa.
  adentro: { n: 'sierra', s: 6.6, v: 1, armar: 1, adentro: [[0, 'Corredor', [24, 78, 118, 209.8], 'mecedora', .3], [1.8, 'Cocina', [2, 42, 92, 163.6], 'olla', 2.1], [3.6, 'Cocina', [84, 26, 90, 160], 'nevera', 5.95]], cam: [[0, 54, 58, 1]] },
};
const T = TOMAS[toma], total = Math.round(T.s * FPS), suave = (k) => k * k * (3 - 2 * k);
const donde = (s) => { const c = T.cam; let i = c.findIndex((q) => q[0] > s); if (i < 0) return c.at(-1).slice(1); if (!i) i = 1; const a = c[i - 1], b = c[i], k = suave((s - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((j) => (j === 3 ? a[j] * (b[j] / a[j]) ** k : a[j] + (b[j] - a[j]) * k)); };
const nav = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const p = await (await nav.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, reducedMotion: 'no-preference' })).newPage();
await p.route(/posthog/, (r) => r.abort()); p.on('console', (e) => /sitio|cabe/.test(e.text()) && console.log(e.text())); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.addInitScript(() => { let t = 0; const q = new Map(); let id = 0; window.requestAnimationFrame = (f) => { q.set(++id, f); return id; }; window.cancelAnimationFrame = (i) => q.delete(i); performance.now = () => t; window.__av = (ms) => { t += ms; const c = [...q.values()]; q.clear(); for (const f of c) f(t); }; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
if (T.libre) { await p.addInitScript(() => { localStorage.setItem('pachorio-edicion', '2'); localStorage.setItem('pachorio-historia', '["valle","cauca","huila","sierra"]'); }); await p.goto(`${URL}?mapa=${T.libre}`); await p.waitForFunction(() => !!window.pachorio, null, { timeout: 30000, polling: 100 }); await p.locator('button', { hasText: /^Jugar este mapa/ }).click(); await p.waitForFunction(() => !!window.pachorio?.mundo.mapa.libre, null, { timeout: 30000, polling: 100 }); }
else { await p.goto(`${URL}?nivel=${T.n}`); await p.waitForFunction(() => !!window.pachorio, null, { timeout: 30000, polling: 100 }); }
for (let i = 0; i < 8; i++) { await p.evaluate(() => { for (let k = 0; k < 10; k++) window.__av(33); }); const b = p.locator('button:visible', { hasText: /^(Saltar|Seguir|Empezar|Ya sé jugar)$/ }).last(); if (!(await b.count())) break; await b.click(); }
await p.evaluate(async (T) => {
  const { mundo: m, controles, camara } = window.pachorio, { armarMuestra } = await import('/src/sim/muestra.ts'), { MUESTRAS } = await import('/src/data/muestras.ts');
  window.__cola = [];
  if (T.armar || T.casa) { armarMuestra(m); if (T.armar) m.ponerAlDia(9000); }
  if (T.construir) { // La misma finca de muestra, pieza por pieza.
    const { MEJORAS } = await import('/src/data/mejoras.ts'), { campos, piezas } = MUESTRAS[m.nivel.id]; for (const x of MEJORAS) if (m.permite(x.id)) m.mejoras.add(x.id); m.gratis = true;
    const l = piezas.split(',').map((q) => q.split(' ')); window.__cola = [() => m.sembrar(m.campos[0], campos[0]), ...l.map(([t, x, y, d]) => () => m.construir(t, +x, +y, +d)), ]; window.__cola.splice(14, 0, () => m.sembrar(m.campos[1], campos[1]));
    window.__cada = T.construir / window.__cola.length;
  }
  if (T.maquinas) { m.gratis = true; const { MEJORAS } = await import('/src/data/mejoras.ts'); for (const x of MEJORAS) if (m.permite(x.id)) m.mejoras.add(x.id);
    const { RECETAS } = await import('/src/data/catalogo.ts'), tipos = ['lavadora', 'compostera', 'trilladora', 'ensacadora', 'biorreactor', 'tostador'], en = (sx, sy, i) => [sx + 1 + (i % 2) * 3, sy + 1 + Math.floor(i / 2) * 3], sitio = (() => { for (let y = 36; y < 100; y++) for (let x = 20; x < 110; x++) { if (tipos.every((t, i) => !m.impedimento(t, ...en(x, y, i)))) return [x, y]; } })();
    window.__sitio = sitio; console.log('sitio', sitio); window.__maq = tipos.map((t, i) => m.construir(t, ...en(...sitio, i))); window.__llenar = () => { for (const e of window.__maq) { for (const [t, n] of Object.entries(RECETAS[e.tipo][0].entra)) e.entrada[t] = n * 2; e.salida = Object.fromEntries(Object.keys(e.salida).map((k) => [k, 0])); } }; m.gratis = true; }
  if (T.siembras || T.columnas) { m.gratis = true; const { MEJORAS } = await import('/src/data/mejoras.ts'); for (const x of MEJORAS) if (m.permite(x.id)) m.mejoras.add(x.id); }
  if (T.columnas) { // Cada proceso, en una fila de máquinas de arriba abajo unidas por brazos.
    const { EDIFICIOS } = await import('/src/data/catalogo.ts'), usado = new Set();
    window.__col = T.columnas.map((col) => { let y0 = 0; const pasos = col.flatMap(([t, entra, sale], i) => { const l = EDIFICIOS[t].lado, a = [{ t, y: y0, entra, sale }]; y0 += l; if (i < col.length - 1) { a.push({ t: 'brazo', y: y0 }); y0++; } return a; });
      for (let y = 14; y < 112; y++) for (let x = 6; x < 122; x++) { let ok = true; for (let i = -2; ok && i < 5; i++) for (let j = -1; ok && j < y0 + 1; j++) if (usado.has(`${x + i},${y + j}`) || m.impedimento('brazo', x + i, y + j)) ok = false; if (!ok) continue;
        for (let i = -3; i < 6; i++) for (let j = -3; j < y0 + 1; j++) usado.add(`${x + i},${y + j}`);
        for (const q of pasos) { q.e = m.construir(q.t, x, y + q.y, 1); if (!q.e) console.log('no cabe', q.t); else if (q.t === 'brazo') m.mejorar(q.e, 'paso'); else if (q.t !== 'tienda') { m.mejorar(q.e, 'ritmo'); if (q.t !== 'camas') m.mejorar(q.e, 'ritmo'); } } return { x: x + 1, y: y + y0 / 2, pasos }; }
      console.log('sin sitio'); return null; }); }
  const abrirTodo = async () => { m.gratis = true; const { MEJORAS } = await import('/src/data/mejoras.ts'); for (const x of MEJORAS) if (m.permite(x.id)) m.mejoras.add(x.id); };
  const busca = (libre) => { for (let y = 30; y < 100; y++) for (let x = 20; x < 105; x++) if (libre(x, y)) return [x, y]; };
  if (T.pasos) { // El lavado: cada máquina aparece cuando se la nombra.
    m.gratis = true; const z = m.campos[0], pon = (t, x, y, d) => () => m.construir(t, x, y, d) || console.log('no cabe', t, x, y);
    for (const id of ['secado', 'abono']) if (id === 'secado') m.mejoras.add(id);
    window.__pasos = [[z.x + z.w / 2, z.y + z.h / 2, 2.1, [() => m.sembrar(z, 'castillo')]], [31.2, 47, 2.8, [pon('recibo', 30, 45), pon('casa', 30, 47)]],
      [34, 45.8, 3.3, [pon('despulpadora', 33, 45), pon('brazo', 32, 45, 0)]], [37, 45.8, 3.3, [pon('tanque', 36, 45), pon('brazo', 35, 45, 0)]], [40, 45.8, 3.3, [pon('lavadora', 39, 45), pon('brazo', 38, 45, 0)]],
      [43.2, 45.6, 2.9, [pon('marquesina', 42, 44), pon('brazo', 41, 45, 0)]], [43, 48.6, 3.2, [pon('ensacadora', 42, 48), pon('brazo', 42, 47, 1)]], [39.4, 48.2, 3, [pon('muelle', 38, 47), pon('brazo', 41, 48, 2)]]];
    const da = { despulpadora: [{ cereza: 5 }, { baba: 4 }], tanque: [{ baba: 12 }, { fermentada: 8 }], lavadora: [{ fermentada: 2 }, { humedo: 4 }], marquesina: [{ humedo: 12 }, { seco: 6 }], ensacadora: [{ seco: 24 }, { costalSeco: 2 }] };
    window.__surtir = () => { for (const e of m.entidades.values()) { if (da[e.tipo]) { Object.assign(e.entrada, da[e.tipo][0]); e.salida = { ...da[e.tipo][1] }; } if (e.tipo === 'recibo') e.salida = { cereza: 20 }; if (e.tipo === 'muelle' && !e.viaje && !e.surtido) { e.surtido = 1; e.contenido = {}; e.total = 0; } } }; }
  if (T.mejora) { await abrirTodo(); const [x, y] = busca((x, y) => [0, 1, 2, 3, 4, 5].every((i) => [-1, 0, 1, 2, 3, 4, 5, 6].every((j) => !m.impedimento('brazo', x + i - 2, y + j)))); const e = window.__e = m.construir('despulpadora', x, y); m.construir('brazo', x - 1, y, 0); m.construir('brazo', x + 2, y, 0);
    window.__surtir = () => { e.entrada = { cereza: 8 }; e.salida = { baba: 2, pulpa: 1 }; }; for (let i = 0; i < 1500; i++) { if (i % 20 === 0) window.__surtir(); m.paso(); } m.gratis = false; m.monedas = 9746; window.__sitio = [x + 1, y + 1]; }
  if (T.tiendas) { await abrirTodo(); const { pistasDe } = await import('/src/data/catalogo.ts'), [x, y] = busca((x, y) => Array.from({ length: 19 }, (_, i) => i).every((i) => Array.from({ length: 9 }, (_, j) => j).every((j) => !m.impedimento('brazo', x + i - 1, y + j - 1)))) ?? console.log('sin sitio');
    window.__sitio = [x, y]; const ll = window.__ll = ['naranja', 'maracuya', 'lulo'].map((f, k) => { const t = m.construir('tienda', x + k * 7, y); for (let n = 0; n < k; n++) m.mejorar(t, pistasDe('tienda')[0]); t.pide = f; m.construir('brazo', x + k * 7, y + 2, 1); const c = m.construir('cofermentador', x + k * 7, y + 3); for (let n = 0; n < k; n++) m.mejorar(c, 'ritmo'); return { t, c, f }; });
    window.__surtir = () => { for (const { t, c, f } of ll) { t.salida = { [f]: 40 }; c.entrada = { cereza: 36, [f]: 6 }; c.salida = {}; } }; window.__surtir(); m.monedas = 9999; }
  if (T.despacho) { await abrirTodo(); const [x, y] = busca((x, y) => Array.from({ length: 20 }, (_, i) => i).every((i) => Array.from({ length: 10 }, (_, j) => j).every((j) => !m.impedimento('brazo', x + i - 1, y + j - 1)))) ?? console.log('sin sitio');
    window.__sitio = [x, y]; window.__ll = ['federacion', 'intermediario', 'tostadora'].map((c, k) => { const e = m.construir('muelle', x + k * 7, y, 1); for (let n = 0; n < k; n++) m.mejorar(e, 'trato'); e.comprador = c; return e; }); window.__viaje = (await import('/src/data/catalogo.ts')).MUELLE.ticksViaje; }
  if (T.mascotas) for (const id of ['gallo', 'mula', 'gato', 'perro']) m.casa.cosas[id] ??= { x: 240, y: 350 };
  if (T.adentro) { m.casa.tamano = 4; for (const f of ['almuerzo', 'descanso', 'canastos', 'fama', 'luna', 'camarotes', 'mecanico', 'sombra']) { m.gratis = true; while (m.mejorarFinca(f)); } }
  if (T.casa) { m.casa.tamano = 1; m.casa.cosas = {}; const { COSAS } = await import('/src/data/casa.ts'), pon = (id) => () => { m.casa.cosas[id] = { x: COSAS[id].x, y: COSAS[id].y }; return id; }, crece = () => { m.casa.tamano++; };
    window.__cola = [[.6, pon('materas')], [.9, pon('farol')], [1.2, crece], [1.5, pon('naranjo')], [1.8, crece], [2.1, pon('fuente')], [2.25, pon('banca')], [2.4, crece], [2.7, pon('buganvil')], [2.85, pon('orquideas')], [3, pon('willys')], [3.3, pon('bandera')], [3.45, pon('banderaMagdalena')], [3.45, pon('mula')], [3.6, pon('perro')], [3.7, pon('gallo')], [3.8, pon('gato')]]; }
  controles.ritmo(T.v); controles.escoger(null);
  const st = document.createElement('style'); st.textContent = T.mejora ? '#ui>*:not(.info){visibility:hidden!important}.info{top:362px!important;bottom:auto!important;left:50px!important;right:78px!important;max-height:none!important}.info::after,.info .con-pieza,.info .cifras,.info p.vale,.info .razon{display:none!important}#dedo{position:fixed;z-index:99;width:58px;height:58px;margin:-29px;border-radius:50%;background:#fff9;border:4px solid #fff;box-shadow:0 0 0 3px #33241a,0 6px 14px #0008;transition:none}' : T.casa ? '.casa-abierta .pista,.dicho{display:none!important}*{outline:none!important}.mascota>rect{stroke:none!important}' : T.adentro ? '.casa-abierta{position:fixed!important;inset:0!important;max-width:none!important;max-height:none!important;width:auto!important;height:auto!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important}.casa-abierta .ver{position:fixed!important;inset:0!important;width:540px!important;height:960px!important;max-height:none!important;border:0!important;border-radius:0!important;z-index:50}.casa-abierta .ver>svg{position:absolute!important;inset:0;width:540px!important;height:960px!important;max-height:none!important}.pista,.dicho,.lejos,.mascota{display:none!important}#dedo{position:fixed;z-index:99;width:58px;height:58px;margin:-29px;border-radius:50%;background:#fff9;border:4px solid #fff;box-shadow:0 0 0 3px #33241a,0 6px 14px #0008}' : '#ui{visibility:hidden!important}#ui *{visibility:hidden!important}'; document.head.append(st);
  if (T.adentro) controles.interfaz.casa.abrir();
  if (T.casa) { const a = m.mapa.adornos.find((z) => z.tipo === 'casa'); camara.x = a.x + a.w / 2; camara.y = a.y + a.h / 2; }
}, T);
if (T.casa) { await p.evaluate(() => window.__av(33)); await p.mouse.click(270, 480); await p.mouse.move(5, 955); await p.evaluate(() => document.activeElement?.blur()); await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__av(33); }); }
const sale = `assets/tomas/${toma}.mp4`, ff = prueba ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-g', '15', '-movflags', '+faststart', sale], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = -4; i < total; i++) { // Los primeros no se graban: la finca termina de dibujarse.
  const s = Math.max(0, i) / FPS, c = donde(s);
  await p.evaluate(([s, c, T, i]) => {
    const { camara: k, mundo: m } = window.pachorio; k.margenAbajo = k.margenArriba = k.margenIzquierda = k.margenDerecha = 0;
    if (T.maquinas) { c = [window.__sitio[0] + 3.5, window.__sitio[1] + 3.75, c[2]]; if (i % 6 === 0) window.__llenar(); window.__maq.forEach((e, j) => { for (const [n, d] of [[1, T.maquinas[0]], [2, T.maquinas[1]]]) if (s >= d + j * 0.08 && (e.nivel.ritmo ?? 0) < n) m.mejorar(e, 'ritmo'); }); }
    if (T.pasos) { const n = Math.min(window.__pasos.length - 1, Math.floor(s / 2.4 + .001)), u = s - n * 2.4, a = window.__pasos[Math.max(0, n - 1)], b = window.__pasos[n], k = Math.min(1, u / .5), q = k * k * (3 - 2 * k); c = [0, 1, 2].map((j) => (n ? a[j] + (b[j] - a[j]) * q : b[j])); c[2] *= 1 + .05 * u / 2.4 * (n < 7 ? 1 : .6); c[1] += .12 * 28.8 / c[2];
      if (u >= .3 && !b.hecho) { b.hecho = 1; b[3].forEach((f) => f()); } const z = m.campos[0]; if (z.variedad) { z.edad = 1200 * Math.min(1, .1 + (s - .3) * 1.1); z.matas = z.matas.map((_, i) => Math.max(0, Math.min(1, (s - .7 - (i % z.w) * .06) * 1.6))); } if (i % 8 === 0) window.__surtir(); }
    if (T.mejora) { c = [window.__sitio[0], window.__sitio[1] + 7.3 / c[2] * 1.0 * (960 / 2 - 262) / 32 / 7.3, c[2]]; if (i % 8 === 0) window.__surtir(); window.pachorio.controles.seleccion = { x: window.__e.x, y: window.__e.y, lado: 1 };
      let d = document.getElementById('dedo'); if (!d) { d = document.createElement('i'); d.id = 'dedo'; document.body.append(d); } const bt = [...document.querySelectorAll('.info button')].find((b) => /→/.test(b.textContent)), g = bt?.getBoundingClientRect(); if (g) window.__g = [g.left + g.width * .74, g.top + g.height / 2];
      const va = T.mejora.find((t) => s < t + .35), ap = va && Math.abs(s - va) < .1; if (window.__g && va) { const e = Math.min(1, Math.max(0, 1 - (va - s) / .6)), f = e * e * (3 - 2 * e); d.style.left = `${600 + (window.__g[0] - 600) * f}px`; d.style.top = `${window.__g[1] + 120 * (1 - f)}px`; d.style.transform = `scale(${ap ? .72 : 1})`; } else d.style.left = '700px';
      T.mejora.forEach((t, k) => { if (s >= t && (window.__dio ?? 0) === k) { window.__dio = k + 1; bt?.click(); } }); }
    if (T.tiendas) { const n = Math.min(2, Math.floor(s / T.tiendas)), u = s - n * T.tiendas, k = n ? Math.min(1, u / .5) : 1, q = k * k * (3 - 2 * k), x = window.__sitio[0] + 1 + 7 * (n ? n - 1 + q : 0); c = [x, window.__sitio[1] + 2.5 - .5, c[2] + .05 * u]; if (i % 8 === 0) window.__surtir(); }
    if (T.mascotas) { const v = window.pachorio.controles.vista ?? window.pachorio.vista, a = m.mapa.adornos.find((z) => z.tipo === 'casa'), X = a.x + a.w / 2, Y = a.y + a.h + .75; c = [X, Y - .35, c[2] * (.92 + .025 * s)]; for (const [id, dx, dy] of [['perro', -1.5, 0], ['gallo', -.55, 0], ['gato', .45, 0], ['mula', 1.45, 0]]) { const w = v.mascotas.get(id); if (!w) continue; w.va.x = X + dx; w.va.y = Y + dy; w.va.quieto(9); for (const t of T.mascotas[id]) if (s >= t && !(window.__ya ??= new Set()).has(id + t)) { window.__ya.add(id + t); v.contestar({ tipo: id, s: w.s }); } } for (const g of v.animales) if (g.tipo === 'gallina') g.s.visible = Math.abs(g.s.x / 32 - X) > 3.2; }
    if (T.despacho) { const n = Math.min(2, Math.floor(s / T.despacho + .001)), u = s - n * T.despacho, k = n ? Math.min(1, u / .5) : 1, q = k * k * (3 - 2 * k), x = window.__sitio[0] + 1.5 + 7 * (n ? n - 1 + q : 0); c = [x, window.__sitio[1] + 1.5, c[2] + .1 * u];
      // Solo el edificio, con su vehículo parqueado: al verlo salir quedaba vacío.
      for (const e of window.__ll) { e.viaje = 0; e.contenido = {}; e.total = 0; } }
    if (T.visita) { const d = window.pachorio.domicilio, q = d.puesto; c = [q.x, q.y - .2, c[2] + .06 * s]; if (i === -4) { d.llamar(); d.va.x = 4.4; } if (s >= T.visita && !window.__dio) { window.__dio = 1; d.tocar(q.x + d.va.x, q.y); } for (const w of window.pachorio.controles.vista?.mascotas?.values() ?? []) w.s.visible = false; }
    if (T.sitio) { const a = m.mapa.adornos.find((z) => z.tipo === T.sitio); if (!a) console.log('sin sitio', T.sitio, m.mapa.adornos.map((z) => z.tipo).join()); else c = [a.x + a.w / 2, a.y + a.h / 2 - 2.2 / c[2], c[2]]; }
    if (T.adentro) { const n = T.adentro.filter((q) => s >= q[0] - .001).length - 1, [de, cuarto, v, que, cuando] = T.adentro[n], casa = window.pachorio.controles.interfaz.casa, z = 1 - .035 * (s - de);
      if (window.__va !== n) { window.__va = n; [...document.querySelectorAll('.cuartos button')].find((b) => b.textContent.includes(cuarto)).click(); }
      casa.encuadrar([v[0] + v[2] * (1 - z) / 2, v[1] + v[3] * (1 - z) / 2, v[2] * z, v[3] * z], true); casa.escena.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      const g = [...casa.escena.querySelectorAll(`[data-v="${que}"]`)].at(0), w = g?.getBoundingClientRect(); if (!g) console.log('sin sitio', que); if (s >= cuando && window.__dio !== n) { window.__dio = n; casa.tocarFijo(g, 0); casa.encuadrar([v[0] + v[2] * (1 - z) / 2, v[1] + v[3] * (1 - z) / 2, v[2] * z, v[3] * z], true); }
      let d = document.getElementById('dedo'); if (!d) { d = document.createElement('i'); d.id = 'dedo'; document.body.append(d); } if (que === 'nevera' && w) { window.__g ??= [w.left + w.width * .45, w.top + w.height * .55]; const e = Math.min(1, Math.max(0, 1 - (cuando - s) / 1)), f = e * e * (3 - 2 * e); d.style.left = `${620 + (window.__g[0] - 620) * f}px`; d.style.top = `${window.__g[1] + 160 * (1 - f)}px`; d.style.transform = `scale(${s >= cuando - .06 ? .72 : 1})`; } else d.style.left = '700px'; }
    if (T.casa) while (window.__cola.length && s >= window.__cola[0][0]) { const id = window.__cola.shift()[1](); window.pachorio.controles.interfaz.casa.pintar(id); }
    if (T.siembras) { const n = Math.min(T.siembras.length - 1, Math.floor(s / T.cada + 0.06)), z = m.campos[0]; if (window.__va !== n) { window.__va = n; m.sembrar(z, T.siembras[n]); }
      const u = s - n * T.cada; z.edad = 1200 * Math.min(1, 0.1 + u * 2.6); z.matas = z.matas.map((_, i) => Math.max(0, Math.min(1, (u - 0.3 - (i % z.w) * 0.05) * 2))); }
    if (T.columnas) { const n = Math.min(T.columnas.length - 1, Math.floor(s / T.cada)), q = window.__col[n], u = s / T.cada - n; const h = q.pasos.at(-1).y + 2.5, zoom = Math.min(2, 17 / (h + 0.5)) * (0.97 + 0.05 * u); c = [q.x, q.y - 0.15 * 28.8 / zoom, zoom]; if (i % 15 === 0) for (const { pasos } of window.__col) for (const { t, e, entra, sale } of pasos) if (t !== 'brazo') { Object.assign(e.entrada ?? {}, entra); for (const k of Object.keys(e.salida)) e.salida[k] = 0; if (sale) e.salida[sale] = 4; } }
    if (T.ralo) for (const b of m.bandas) if (b.tipo === 'garrucha' && b.boca === 'entra') { const o = [...b.objetos].sort((p, q) => q.pos - p.pos); let ult = Infinity; for (const x of o) { if (ult - x.pos < T.ralo) b.objetos.splice(b.objetos.indexOf(x), 1); else ult = x.pos; } }
    if (T.construir) while (window.__cola.length && s >= 0.3 + window.__cada * (window.__hechas ?? 0)) { window.__cola.shift()(); window.__hechas = (window.__hechas ?? 0) + 1; }
    if (!T.casa) { [k.x, k.y, k.zoom] = c; k.limitar(); }
    window.__av(1000 / 30);
    // En la casa cada gesto empieza cuando se toca; lo demás corre desde el comienzo.
    for (const a of document.getAnimations()) { a.pause(); if (T.adentro) { a.__de ??= s; a.currentTime = (s - a.__de) * 1000; } else a.currentTime = s * 1000; }
    if (T.adentro) for (const v of document.querySelectorAll('svg')) { v.pauseAnimations(); v.setCurrentTime(s); }
  }, [s, c, T, i]);
  if (i < 0 || i % salto) continue;
  // Chrome a veces se queda pegado en una captura: se repite el mismo cuadro, que no avanza solo.
  const foto = async (n = 8) => { try { return await p.screenshot({ timeout: 4000, type: 'jpeg', quality: 95, animations: 'allow', ...(prueba ? { path: `captura/prueba-${toma}-${String(i).padStart(4, '0')}.jpg` } : {}) }); } catch (e) { if (!n) throw e; return foto(n - 1); } };
  const img = await foto();
  if (ff && !ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
}
if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); } await nav.close(); console.log(toma, 'listo', total);
