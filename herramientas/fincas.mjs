// Abre las cuatro fincas y la guía, en computador y en celular, y dice si algo falla. Con `fotos` guarda una imagen de cada una.
// npm run fincas  ·  npm run fincas fotos
import { mkdirSync } from 'node:fs';
import { abrir, abrirChrome, cerrarCarteles, JUEGO } from './navegador.mjs';
const fotos = process.argv.includes('fotos'), donde = new URL('./fotos/', import.meta.url).pathname; if (fotos) mkdirSync(donde, { recursive: true });
const b = await abrirChrome(); let mal = 0;
const paginas = [...['valle', 'cauca', 'huila', 'sierra'].map((n) => [n, `?nivel=${n}`]), ...['rutas', 'edificios', 'casa', 'novedades', 'autor'].map((g) => [`guia-${g}`, `guia.html?finca=sierra#${g}`])];
for (const tamano of ['pc', 'cel']) await Promise.all(paginas.map(async ([nombre, ruta]) => {
  const { p, errores } = await abrir(b, JUEGO + ruta, tamano), guia = nombre.startsWith('guia');
  const abre = await p.evaluate((g) => (g ? !!document.querySelector('#guia')?.children.length : !!window.pachorio), guia);
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (!guia) await cerrarCarteles(p);
  if (fotos) await p.screenshot({ path: `${donde}${nombre}-${tamano}.png` });
  const bien = abre && !errores.length && ancho <= 0; if (!bien) mal++;
  console.log(bien ? 'bien' : 'MAL ', tamano, nombre, errores.join(' | '), ancho > 0 ? `se sale ${ancho} px a lo ancho` : '');
  await p.context().close();
}));
await b.close(); if (fotos) console.log('Imágenes en', donde); process.exit(mal ? 1 : 0);
