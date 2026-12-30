import { createRequire } from 'module'; const { chromium } = createRequire(process.env.PLAYWRIGHT + '/')('playwright-core');
// Graba cuadro a cuadro el juego real (servidor de desarrollo encendido). node captura/grabar.mjs <toma> [cada]
import { spawn } from 'child_process'; import fs from 'fs';
const [toma, cada = '1'] = process.argv.slice(2), salto = +cada, URL = process.env.JUEGO ?? 'http://localhost:5188/', FPS = 30, prueba = salto > 1;
const TOMAS = {
  // finca, segundos, ritmo, cámara: [segundo, x, y, zoom]
  gancho: { n: 'sierra', s: 6, v: 2, armar: 1, cam: [[0, 48, 60.5, 1.75], [6, 55, 54, 1.35]] },
  armado: { n: 'valle', s: 8.2, v: 8, construir: 6, cam: [[0, 33.5, 46.5, 1.35], [4.5, 35.5, 48, 1.15], [8.2, 36, 49, 1.0]] },
  camino: { n: 'valle', s: 12.5, v: 2, armar: 1, cam: [[0, 31.3, 45.2, 2.4], [1.6, 31.3, 45.2, 2.4], [2.1, 34, 45.8, 2.4], [3.5, 34, 45.8, 2.4], [4, 37, 45.8, 2.4], [5.4, 37, 45.8, 2.4], [5.9, 40, 45.8, 2.4], [7.3, 40, 45.8, 2.4], [7.8, 43.4, 45.5, 2.4], [9.3, 43.4, 45.5, 2.4], [9.9, 39.6, 48, 2.4], [12.5, 39.6, 48, 2.4]] },
  variedades: { n: 'sierra', s: 9.6, v: 1, siembras: ['castillo', 'caturra', 'sl28', 'geisha'], cada: 2.4, cam: [[0, 53, 47.6, 2.5], [9.6, 53, 47.8, 2.8]] },
  procesos: { n: 'sierra', s: 16, v: 2, cada: 3.2, cam: [[0, 0, 0, 1.7]], columnas: [
    [['despulpadora', { cereza: 8 }, 'baba'], ['tanque', { baba: 20 }, 'fermentada'], ['lavadora', { fermentada: 4 }, 'humedo'], ['marquesina', { humedo: 20 }]],
    [['despulpadora', { cereza: 8 }, 'baba'], ['camas', { baba: 20 }, 'secoHoney'], ['trilladora', { secoHoney: 8 }]],
    [['camas', { cereza: 40 }, 'secoNatural'], ['trilladora', { secoNatural: 8 }, 'verdeNatural'], ['ensacadora', { verdeNatural: 40 }]],
    [['cofermentador', { cereza: 36, lulo: 8 }, 'cerezaCofer'], ['secadora', { cerezaCofer: 36 }, 'secoCofer'], ['trilladora', { secoCofer: 8 }]],
    [['escogida', { excelso: 20 }, 'supremo'], ['tostador', { supremo: 20 }, 'tostado'], ['ensacadora', { tostado: 20 }]]] },
  valle: { n: 'valle', s: 4.6, v: 2, armar: 1, cam: [[0, 37, 54, 1.2], [4.6, 37.5, 48.5, 1.2]] },
  cauca: { n: 'cauca', s: 5.4, v: 2, armar: 1, ralo: 55, cam: [[0, 68, 65, 1.4], [5.4, 60, 64, 1.4]] },
  huila: { n: 'huila', s: 4.8, v: 2, armar: 1, cam: [[0, 57, 65.5, 1.1], [4.8, 45, 62.5, 1.1]] },
  sierra: { n: 'sierra', s: 5.2, v: 2, armar: 1, cam: [[0, 87, 20, 1.0], [5.2, 94, 34.5, 1.15]] },
  final: { n: 'sierra', s: 9.4, v: 2, armar: 1, cam: [[0, 54, 58, 1.8], [4.6, 60, 60, 0.55], [9.4, 61, 61, 0.45]] },
  niveles: { n: 'sierra', s: 8, v: 2, maquinas: 1, cam: [[0, 0, 0, 2.25], [8, 0, 0, 2.25]] },
  casa: { n: 'sierra', s: 6.6, v: 1, casa: 1, cam: [[0, 54, 58, 1]] },
};
const T = TOMAS[toma], total = Math.round(T.s * FPS), suave = (k) => k * k * (3 - 2 * k);
const donde = (s) => { const c = T.cam; let i = c.findIndex((q) => q[0] > s); if (i < 0) return c.at(-1).slice(1); if (!i) i = 1; const a = c[i - 1], b = c[i], k = suave((s - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((j) => (j === 3 ? a[j] * (b[j] / a[j]) ** k : a[j] + (b[j] - a[j]) * k)); };
const nav = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const p = await (await nav.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, reducedMotion: 'no-preference' })).newPage();
await p.route(/posthog/, (r) => r.abort()); p.on('console', (e) => /sitio|cabe/.test(e.text()) && console.log(e.text())); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.addInitScript(() => { let t = 0; const q = new Map(); let id = 0; window.requestAnimationFrame = (f) => { q.set(++id, f); return id; }; window.cancelAnimationFrame = (i) => q.delete(i); performance.now = () => t; window.__av = (ms) => { t += ms; const c = [...q.values()]; q.clear(); for (const f of c) f(t); }; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
await p.goto(`${URL}?nivel=${T.n}`); await p.waitForFunction(() => !!window.pachorio, null, { timeout: 30000, polling: 100 });
for (let i = 0; i < 8; i++) { await p.evaluate(() => { for (let k = 0; k < 10; k++) window.__av(33); }); const b = p.locator('button:visible', { hasText: /^(Saltar|Seguir|Empezar)$/ }).last(); if (!(await b.count())) break; await b.click(); }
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
  controles.ritmo(T.v); controles.escoger(null);
  const st = document.createElement('style'); st.textContent = T.casa ? '.casa-abierta .pista,.dicho{display:none!important}*{outline:none!important}.mascota>rect{stroke:none!important}' : '#ui{visibility:hidden!important}#ui *{visibility:hidden!important}'; document.head.append(st);
  if (T.casa) { const a = m.mapa.adornos.find((z) => z.tipo === 'casa'); camara.x = a.x + a.w / 2; camara.y = a.y + a.h / 2; }
}, T);
if (T.casa) { await p.evaluate(() => window.__av(33)); await p.mouse.click(270, 480); await p.mouse.move(5, 955); await p.evaluate(() => document.activeElement?.blur()); await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__av(33); }); }
const sale = `assets/tomas/${toma}.mp4`, ff = prueba ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-g', '15', '-movflags', '+faststart', sale], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < total; i++) {
  const s = i / FPS, c = donde(s);
  await p.evaluate(([s, c, T, i]) => {
    const { camara: k, mundo: m } = window.pachorio; k.margenAbajo = k.margenArriba = k.margenIzquierda = k.margenDerecha = 0;
    if (T.maquinas) { c = [window.__sitio[0] + 3.5, window.__sitio[1] + 3.75, c[2]]; if (i % 6 === 0) window.__llenar(); window.__maq.forEach((e, j) => { for (const [n, d] of [[1, 2.3], [2, 4.5]]) if (s >= d + j * 0.12 && (e.nivel.ritmo ?? 0) < n) m.mejorar(e, 'ritmo'); }); }
    if (T.siembras) { const n = Math.min(T.siembras.length - 1, Math.floor(s / T.cada + 0.06)), z = m.campos[0]; if (window.__va !== n) { window.__va = n; m.sembrar(z, T.siembras[n]); }
      const u = s - n * T.cada; z.edad = 1200 * Math.min(1, 0.1 + u * 2.6); z.matas = z.matas.map((_, i) => Math.max(0, Math.min(1, (u - 0.3 - (i % z.w) * 0.05) * 2))); }
    if (T.columnas) { const n = Math.min(T.columnas.length - 1, Math.floor(s / T.cada)), q = window.__col[n], u = s / T.cada - n; const h = q.pasos.at(-1).y + 2.5, zoom = Math.min(2, 17 / (h + 0.5)) * (0.97 + 0.05 * u); c = [q.x, q.y - 0.15 * 28.8 / zoom, zoom]; if (i % 15 === 0) for (const { pasos } of window.__col) for (const { t, e, entra, sale } of pasos) if (t !== 'brazo') { Object.assign(e.entrada ?? {}, entra); for (const k of Object.keys(e.salida)) e.salida[k] = 0; if (sale) e.salida[sale] = 4; } }
    if (T.ralo) for (const b of m.bandas) if (b.tipo === 'garrucha' && b.boca === 'entra') { const o = [...b.objetos].sort((p, q) => q.pos - p.pos); let ult = Infinity; for (const x of o) { if (ult - x.pos < T.ralo) b.objetos.splice(b.objetos.indexOf(x), 1); else ult = x.pos; } }
    if (T.construir) while (window.__cola.length && s >= 0.3 + window.__cada * (window.__hechas ?? 0)) { window.__cola.shift()(); window.__hechas = (window.__hechas ?? 0) + 1; }
    if (!T.casa) { [k.x, k.y, k.zoom] = c; k.limitar(); }
    window.__av(1000 / 30);
    for (const a of document.getAnimations()) { a.pause(); a.currentTime = s * 1000; }
  }, [s, c, T, i]);
  if (i % salto) continue;
  const img = await p.screenshot({ type: 'jpeg', quality: 95, animations: 'allow', ...(prueba ? { path: `captura/prueba-${toma}-${String(i).padStart(4, '0')}.jpg` } : {}) });
  if (ff && !ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
}
if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); } await nav.close(); console.log(toma, 'listo', total);
