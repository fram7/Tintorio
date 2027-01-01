import { expect, it } from 'vitest';
import { version } from '../package.json';
import { enlaceReporte, enviarReporte } from '../src/ui/reporte';

const datos = { lugar: 'Cauca', pantalla: '412 × 839', tactil: true };

it('arma el enlace de respaldo de un issue nuevo en GitHub con el texto y los datos del juego', () => {
  expect(enlaceReporte('bug', '   ', datos)).toBeNull();
  const url = new URL(enlaceReporte('bug', 'La banda no gira\nEstaba en el Cauca', datos)!);
  expect(`${url.origin}${url.pathname}`).toBe('https://github.com/fram7/Tintorio/issues/new');
  expect(url.searchParams.get('title')).toBe('Bug: La banda no gira');
  const cuerpo = url.searchParams.get('body')!;
  expect(cuerpo).toContain('La banda no gira\nEstaba en el Cauca');
  expect(cuerpo).toContain(`Versión: ${version}`);
  expect(cuerpo).toContain('Lugar: Cauca');
  expect(cuerpo).toContain('Pantalla: 412 × 839 · táctil');
  const sugerencia = new URL(enlaceReporte('sugerencia', 'Una idea', { lugar: 'Juego libre', pantalla: '1440 × 860', tactil: false })!);
  expect(sugerencia.searchParams.get('title')).toBe('Sugerencia: Una idea');
  expect(sugerencia.searchParams.get('body')).toMatch(/Pantalla: 1440 × 860$/);
});

it('envía el reporte a la función del juego y devuelve el issue creado', async () => {
  const llamadas: { url: string; init: RequestInit }[] = [];
  const pedir = (async (url: RequestInfo | URL, init?: RequestInit) => {
    llamadas.push({ url: String(url), init: init ?? {} });
    return new Response(JSON.stringify({ numero: 42, url: 'https://github.com/fram7/Tintorio/issues/42' }), { status: 201, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  await expect(enviarReporte('bug', 'La banda no gira', datos, pedir)).resolves.toEqual({ numero: 42, url: 'https://github.com/fram7/Tintorio/issues/42' });
  expect(llamadas[0]!.url).toBe('/api/reporte');
  expect(JSON.parse(String(llamadas[0]!.init.body))).toMatchObject({ tipo: 'bug', texto: 'La banda no gira', version, ...datos });
  await expect(enviarReporte('bug', '   ', datos, pedir)).rejects.toThrow('Escribe qué pasó');
  await expect(enviarReporte('bug', 'x', datos, (async () => new Response(JSON.stringify({ error: 'Espera un momentico' }), { status: 429 })) as typeof fetch)).rejects.toThrow('Espera un momentico');
  await expect(enviarReporte('bug', 'x', datos, (async () => { throw new Error('sin red'); }) as typeof fetch)).rejects.toThrow('No se pudo conectar');
});

it('la función de Cloudflare crea el issue con el token guardado y sirve los archivos normales', async () => {
  const mod = (await import('../src/servidor/reporte.js')).default;
  const original = globalThis.fetch;
  let pedido: { url: string; init: RequestInit } | null = null;
  globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
    pedido = { url: String(url), init: init ?? {} };
    return new Response(JSON.stringify({ number: 7, html_url: 'https://github.com/fram7/Tintorio/issues/7' }), { status: 201, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  try {
    const assets = { fetch: async () => new Response('archivo normal') };
    const peticion = new Request('https://tintorio.pages.dev/api/reporte', { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.10' }, body: JSON.stringify({ tipo: 'sugerencia', texto: 'Una idea', version: '0.9.1', lugar: 'Valle', pantalla: '1280 × 800', tactil: false }) });
    const respuesta = await mod.fetch(peticion, { GITHUB_TOKEN: 'secreto-de-prueba', ASSETS: assets } as never);
    expect(respuesta.status).toBe(201);
    await expect(respuesta.json()).resolves.toEqual({ numero: 7, url: 'https://github.com/fram7/Tintorio/issues/7' });
    expect(pedido!.url).toBe('https://api.github.com/repos/fram7/Tintorio/issues');
    expect((pedido!.init.headers as Record<string, string>).Authorization).toBe('Bearer secreto-de-prueba');
    expect(JSON.parse(String(pedido!.init.body))).toMatchObject({ title: 'Sugerencia: Una idea' });
    expect(JSON.parse(String(pedido!.init.body)).body).toContain('- Versión: 0.9.1\n- Lugar: Valle\n- Pantalla: 1280 × 800');
    const sinToken = await mod.fetch(new Request('https://tintorio.pages.dev/api/reporte', { method: 'POST', body: '{}' }), { ASSETS: assets } as never);
    expect(sinToken.status).toBe(503);
    const normal = await mod.fetch(new Request('https://tintorio.pages.dev/guia.html'), { ASSETS: assets } as never);
    expect(await normal.text()).toBe('archivo normal');
  } finally { globalThis.fetch = original; }
});
