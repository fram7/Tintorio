/** La voz del abuelo, hecha con ElevenLabs: una grabación por carta (`vozDe` en `historia.ts`) y una por frase (`vozDeFrase`). Cada una se baja solo cuando le toca. */
const VOCES = import.meta.glob<string>(['./abuelo/*.mp3', './abuelo/frases/*.mp3'], { query: '?inline', import: 'default' });
export const traerCarta = (id: string): Promise<string> | null => VOCES[`./abuelo/${id}.mp3`]?.() ?? null;
/** El archivo de una frase sale de sus propias letras: si el texto cambia, se queda callado en vez de decir otra cosa. */
export function vozDeFrase(texto: string): string { let h = 0x811c9dc5; for (const c of texto) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193) >>> 0; return `frases/${h.toString(36)}`; }
export const hayVoz = (id: string) => `./abuelo/${id}.mp3` in VOCES;
