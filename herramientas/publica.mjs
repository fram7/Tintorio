// Comprueba lo publicado: los mismos archivos que `publico/`, la versión y que abra sin errores. npm run publica
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { abrir, abrirChrome, PUBLICA } from './navegador.mjs';
const raiz = new URL('../publico', import.meta.url).pathname, version = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const lista = (d = '') => readdirSync(join(raiz, d)).flatMap((f) => (statSync(join(raiz, d, f)).isDirectory() ? lista(join(d, f)) : [join(d, f)])).filter((f) => !f.startsWith('_'));
const ruta = (f) => (f === 'index.html' ? '' : f === 'guia.html' ? 'guia' : f);
let malos = [];
for (let intento = 0; intento < 4; intento++) { // Cloudflare puede tardar unos segundos en mostrar lo nuevo.
  if (intento) await new Promise((r) => setTimeout(r, 12000));
  malos = (await Promise.all(lista().map(async (f) => { const r = await fetch(PUBLICA + ruta(f), { cache: 'no-store' }); return Buffer.from(await r.arrayBuffer()).equals(readFileSync(join(raiz, f))) ? null : f; }))).filter(Boolean);
  if (!malos.length) break;
}
console.log(`${lista().length} archivos, ${malos.length} distintos`, malos.join(' '));
const b = await abrirChrome(), { p, errores } = await abrir(b, PUBLICA), vista = (await p.evaluate(() => document.documentElement.textContent)).match(/v\d+\.\d+\.\d+/)?.[0];
await b.close(); console.log('errores', errores, vista, vista === `v${version}` ? '' : `(se esperaba v${version})`);
process.exit(malos.length || errores.length || vista !== `v${version}` ? 1 : 0);
