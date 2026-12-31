/** Los 39 efectos, hechos con ElevenLabs. Van dentro del código armado: su licencia es para usarlos en el juego, no para repartirlos sueltos. */
export const GRABADOS: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./sonidos/*.mp3', { eager: true, query: '?inline', import: 'default' })).map(([ruta, datos]) => [ruta.slice(10, -4), datos]));
