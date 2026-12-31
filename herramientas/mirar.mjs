// Toma fotos de una página del juego, sin escribir un guion nuevo cada vez. Quedan en herramientas/fotos/.
//   node herramientas/mirar.mjs "guia.html#autor"                         computador y celular
//   node herramientas/mirar.mjs "?nivel=sierra" --js "window.pachorio.camara.zoom = 1.5" --clic Mejoras
//   node herramientas/mirar.mjs "herramientas/hoja.html?m=tanque&t=1.7" --pc --todo
// --pc | --cel: solo uno · --js: corre eso en la página · --clic: toca el botón con ese texto (se puede repetir) · --sel: solo ese pedazo · --todo: página completa · --nombre: del archivo
import { mkdirSync } from 'node:fs';
import { abrir, abrirChrome, cerrarCarteles, JUEGO } from './navegador.mjs';
const [ruta = '', ...a] = process.argv.slice(2), donde = new URL('./fotos/', import.meta.url).pathname, hay = (x) => a.includes(`--${x}`);
const valores = (x) => a.flatMap((v, i) => (v === `--${x}` ? [a[i + 1]] : [])), nombre = valores('nombre')[0] ?? 'mirar'; mkdirSync(donde, { recursive: true });
const b = await abrirChrome(); let mal = 0;
await Promise.all((hay('pc') ? ['pc'] : hay('cel') ? ['cel'] : ['pc', 'cel']).map(async (tamano) => {
  try {
    const { p, errores } = await abrir(b, JUEGO + ruta, tamano);
    if (/[?&]nivel=/.test(ruta)) await cerrarCarteles(p);
    for (const js of valores('js')) console.log(tamano, 'js:', JSON.stringify(await p.evaluate(js)) ?? 'hecho');
    for (const texto of valores('clic')) { await p.locator('button:visible, a:visible', { hasText: texto }).first().click({ timeout: 4000 }); await p.waitForTimeout(500); }
    await p.waitForTimeout(400);
    const archivo = `${donde}${nombre}-${tamano}.png`, sel = valores('sel')[0], ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (sel) await p.locator(sel).first().screenshot({ path: archivo }); else await p.screenshot({ path: archivo, fullPage: hay('todo') });
    if (errores.length || ancho > 0) mal++;
    console.log(tamano, archivo, errores.length ? `ERRORES: ${errores.join(' | ')}` : 'sin errores', ancho > 0 ? `se sale ${ancho} px a lo ancho` : '');
  } catch (e) { mal++; console.log(tamano, 'NO SE PUDO:', String(e.message).split('\n')[0]); }
}));
await b.close(); process.exit(mal ? 1 : 0);
