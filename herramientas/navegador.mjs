// Lo común para abrir el juego en Chrome sin ventana. Nunca deja salir datos a PostHog: cada prueba contaría como una persona.
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const LOCAL = new URL('./local.json', import.meta.url);
/** Lo propio de este computador (dirección del juego y palabras privadas). No va a git. */
export const local = existsSync(LOCAL) ? JSON.parse(readFileSync(LOCAL, 'utf8')) : {};
export const JUEGO = (process.env.JUEGO ?? local.juego ?? 'http://localhost:5188/').replace(/\/?$/, '/');
export const PUBLICA = 'https://tintorio.pages.dev/';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

export const abrirChrome = () => chromium.launch({ executablePath: CHROME, headless: true });
/** Abre una página en tamaño de computador (`pc`) o de celular (`cel`). `errores` se va llenando con lo que falle. */
export async function abrir(chrome, url, tamano = 'pc') {
  const cel = tamano === 'cel';
  const c = await chrome.newContext({ viewport: cel ? { width: 412, height: 839 } : { width: 1440, height: 860 }, hasTouch: cel, isMobile: cel, deviceScaleFactor: cel ? 2 : 1 });
  await c.route(/posthog/, (r) => r.abort());
  const p = await c.newPage(), errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  await p.goto(url); await p.waitForTimeout(4000);
  return { p, errores };
}
/** Cierra los carteles del comienzo. Sin esto, los clics caen en el cartel y no en el juego. */
export async function cerrarCarteles(p) {
  // El botón de oír al abuelo no cierra nada: se salta.
  const botones = p.locator('.cartel button:visible', { hasNotText: /^\s*(Oír|Callar|Parar)/ }), ya = p.locator('.cartel button:visible', { hasText: /Ya sé jugar/ });
  for (let i = 0; i < 12 && await botones.count(); i++) {
    await ((await ya.count()) ? ya.first() : botones.first()).click(); await p.waitForTimeout(250);
  }
}
