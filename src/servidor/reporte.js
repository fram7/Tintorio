/** Función de Cloudflare Pages: crea un issue en GitHub con el reporte que llega de Ajustes. */
const REPO = 'fram7/Tintorio';
const LIMITE = 2000;
const ESPERA = 20_000;
const ultimos = new Map();

const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});
const limpio = (v, largo) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').trim().slice(0, largo) : '');
const tituloDe = (tipo, texto) => {
  const primera = texto.split(/\r?\n/).find((l) => l.trim())?.trim().replace(/\s+/g, ' ') ?? 'Reporte';
  return `${tipo === 'sugerencia' ? 'Sugerencia' : 'Bug'}: ${primera.length > 68 ? `${primera.slice(0, 68)}…` : primera}`;
};

async function crearReporte(request, env) {
  if (!env.GITHUB_TOKEN) return json({ error: 'El reporte todavía no está configurado.' }, 503);
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local', ahora = Date.now();
  if (ultimos.size > 2000) for (const [k, t] of ultimos) if (ahora - t > ESPERA) ultimos.delete(k);
  if (ahora - (ultimos.get(ip) ?? 0) < ESPERA) return json({ error: 'Espera un momentico antes de mandar otro reporte.' }, 429);
  let datos;
  try { datos = await request.json(); } catch { return json({ error: 'El reporte no llegó bien. Intenta otra vez.' }, 400); }
  const tipo = datos?.tipo === 'bug' || datos?.tipo === 'sugerencia' ? datos.tipo : null;
  const texto = typeof datos?.texto === 'string' ? datos.texto.trim() : '';
  if (!tipo) return json({ error: 'Escoge si es un bug o una sugerencia.' }, 400);
  if (!texto || texto.length > LIMITE) return json({ error: `El reporte debe tener entre 1 y ${LIMITE} caracteres.` }, 400);

  const version = limpio(datos?.version, 24) || 'desconocida', lugar = limpio(datos?.lugar, 40) || 'Tintorio';
  const pantalla = limpio(datos?.pantalla, 30), tactil = !!datos?.tactil;
  const cuerpo = `${texto}\n\n---\nDatos del juego\n- Versión: ${version}\n- Lugar: ${lugar}\n- Pantalla: ${pantalla}${tactil ? ' · táctil' : ''}`;
  const r = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'Tintorio-reportes',
    },
    body: JSON.stringify({ title: tituloDe(tipo, texto), body: cuerpo }),
  });
  if (!r.ok) {
    console.error('GitHub respondió', r.status);
    return json({ error: 'No se pudo crear el issue. Intenta más tarde.' }, 502);
  }
  const issue = await r.json();
  ultimos.set(ip, ahora);
  return json({ numero: issue.number, url: issue.html_url }, 201);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/reporte') {
      if (request.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);
      return crearReporte(request, env);
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'No encontrado.' }, 404);
    return env.ASSETS.fetch(request);
  },
};
