/** Los dibujos de las novedades que se tocan para oírlos: `suena-quiqui`, `suena-cumbia` o `suena-abuelo`. */
import { abrirSonido, traerCancion } from '../musica';
import { traerCarta } from '../voz';
import { miniatura } from '../render/casona';
import { retrato } from '../ui/abuelo';

const TINTA = '#2b2118';
const TAMBORA = `<svg viewBox="0 0 120 104"><g stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M34 88l-7 9M86 88l7 9" fill="none"/><path d="M24 34v40c0 9 16 16 36 16s36-7 36-16V34z" fill="#b5532f"/><path d="M24 44l12 40 12-34 12 40 12-40 12 34 12-40" fill="none" stroke="#f3e3b5"/><path d="M24 70c0 9 16 16 36 16s36-7 36-16" fill="none" stroke="#6d3a1e" stroke-width="5"/><ellipse cx="60" cy="34" rx="36" ry="13" fill="#f3e3b5"/><path d="M52 30L20 10M70 31l30-21" fill="none" stroke="#8a5a2c" stroke-width="5"/><circle cx="52" cy="30" r="4.500" fill="#e2b33c"/><circle cx="70" cy="31" r="4.500" fill="#e2b33c"/></g></svg>`;
const ACORDEON = `<svg viewBox="0 0 120 104"><g stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round"><path d="M38 26l7 5 7-7 8 7 8-7 7 7 7-5v52l-7 5-7-7-8 7-8-7-7 7-7-5z" fill="#f3e3b5"/><path d="M45 31v52M52 24v52M60 31v52M68 24v52M75 31v52" fill="none" stroke-width="1.800"/><rect x="12" y="20" width="27" height="64" rx="5" fill="#c23b2e"/><rect x="81" y="20" width="27" height="64" rx="5" fill="#c23b2e"/><path d="M12 30h27M12 74h27M81 30h27M81 74h27" fill="none" stroke="#e2b33c" stroke-width="3"/></g><g fill="#fff6dc" stroke="${TINTA}" stroke-width="1.400">${[38, 47, 56, 65].map((y) => `<circle cx="21" cy="${y}" r="3.200"/><circle cx="30" cy="${y + 2}" r="3.200"/><circle cx="94" cy="${y + 1}" r="3.200"/>`).join('')}</g></svg>`;
type Pieza = { dibujo: () => string; trae: () => Promise<string>; fuerza: number };
const efecto = (que: string) => async () => (await import('../grabados')).GRABADOS[que]!;
export const SUENAN: Record<string, Pieza> = {
  quiqui: { dibujo: () => miniatura('gallo'), trae: efecto('quiqui'), fuerza: 0.6 },
  pito: { dibujo: () => miniatura('willys'), trae: efecto('pito'), fuerza: 0.6 },
  cumbia: { dibujo: () => TAMBORA, trae: () => traerCancion('cumbia'), fuerza: 0.4 },
  vallenato: { dibujo: () => ACORDEON, trae: () => traerCancion('vallenato'), fuerza: 0.4 },
  abuelo: { dibujo: () => retrato('saluda'), trae: () => traerCarta('valle-3')!, fuerza: 0.7 },
};

let ctx: AudioContext | null = null, sigue: { b: HTMLElement; f?: AudioBufferSourceNode } | null = null;
/** El juego sigue sonando detrás de la guía: se le pide que calle su música mientras tanto. */
const avisa = (que: 'guia-suena' | 'guia-calla') => { if (parent !== window) parent.postMessage(que, location.origin); };
function calla() { const v = sigue; sigue = null; if (!v) return; if (v.f) { v.f.onended = null; v.f.stop(); } v.b.setAttribute('aria-pressed', 'false'); avisa('guia-calla'); }
async function toca(b: HTMLElement, p: Pieza) {
  const era = sigue?.b === b; calla(); if (era) return;
  const c = ctx ??= new AudioContext(), esta: NonNullable<typeof sigue> = sigue = { b }; void c.resume(); b.setAttribute('aria-pressed', 'true');
  try {
    const pista = await abrirSonido(c, await p.trae()); if (sigue !== esta) return;
    const f = c.createBufferSource(), g = c.createGain(); f.buffer = pista; g.gain.value = p.fuerza; f.connect(g).connect(c.destination);
    f.onended = () => { if (sigue === esta) calla(); }; esta.f = f; avisa('guia-suena'); f.start();
  } catch { if (sigue === esta) calla(); }
}
export function botonQueSuena(cual: string, dice: string): HTMLElement {
  const p = SUENAN[cual]!, b = document.createElement('button'), d = document.createElement('span'), i = document.createElement('i');
  b.type = 'button'; b.className = 'suena'; b.setAttribute('aria-label', `Oír: ${dice}`); b.setAttribute('aria-pressed', 'false');
  d.innerHTML = p.dibujo(); i.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="toca" d="M8 5.500v13l11-6.500z"/><path class="para" d="M7 6h4v12H7zM13.500 6h4v12h-4z"/></svg>';
  b.append(d, i); b.onclick = () => void toca(b, p); return b;
}
