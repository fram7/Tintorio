import { version } from '../../package.json';

export type TipoReporte = 'bug' | 'sugerencia';
export interface DatosReporte { lugar: string; pantalla: string; tactil: boolean }
export interface RespuestaReporte { numero: number; url: string }

const ERROR_GENERAL = 'No se pudo enviar el reporte. Intenta otra vez.';

/** Manda el reporte a la función de Cloudflare, que crea el issue en GitHub. */
export async function enviarReporte(tipo: TipoReporte, texto: string, datos: DatosReporte, pedir: typeof fetch = (...a) => fetch(...a)): Promise<RespuestaReporte> {
  const limpio = texto.trim();
  if (!limpio) throw new Error('Escribe qué pasó o qué se te ocurre.');
  let r: Response;
  try {
    r = await pedir('/api/reporte', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo, texto: limpio, version, ...datos }),
    });
  } catch {
    throw new Error('No se pudo conectar. Revisa tu internet e intenta otra vez.');
  }
  let respuesta: unknown = null;
  try { respuesta = await r.json(); } catch { /* Respuesta sin JSON. */ }
  const error = typeof (respuesta as { error?: unknown } | null)?.error === 'string' ? (respuesta as { error: string }).error : '';
  if (!r.ok) throw new Error(error || ERROR_GENERAL);
  const { numero, url } = (respuesta ?? {}) as Partial<RespuestaReporte>;
  if (typeof numero !== 'number' || typeof url !== 'string') throw new Error(ERROR_GENERAL);
  return { numero, url };
}

/** Enlace de respaldo para abrir un issue nuevo en GitHub con el texto listo. Null si no hay nada escrito. */
export function enlaceReporte(tipo: TipoReporte, texto: string, datos: DatosReporte): string | null {
  const limpio = texto.trim();
  if (!limpio) return null;
  const primera = limpio.split(/\r?\n/).find((l) => l.trim())!.trim().replace(/\s+/g, ' ');
  const asunto = `${tipo === 'bug' ? 'Bug' : 'Sugerencia'}: ${primera.length > 68 ? `${primera.slice(0, 68)}…` : primera}`;
  const cuerpo = `${limpio}\n\n---\nDatos del juego\n- Versión: ${version}\n- Lugar: ${datos.lugar}\n- Pantalla: ${datos.pantalla}${datos.tactil ? ' · táctil' : ''}`;
  const url = new URL('https://github.com/fram7/Tintorio/issues/new');
  url.searchParams.set('title', asunto);
  url.searchParams.set('body', cuerpo);
  return url.toString();
}
