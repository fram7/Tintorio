/** La voz del abuelo: una grabación por carta (`vozDe` en `historia.ts`), hecha con ElevenLabs. Cada una se baja solo cuando le toca. */
const CARTAS = import.meta.glob<string>('./abuelo/*.mp3', { query: '?inline', import: 'default' });
export const traerCarta = (id: string): Promise<string> | null => CARTAS[`./abuelo/${id}.mp3`]?.() ?? null;
