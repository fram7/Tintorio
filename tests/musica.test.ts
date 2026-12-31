import { expect, it, vi } from 'vitest';
import { CANCIONES, Tocadiscos } from '../src/musica';
import { HISTORIA, vozDe } from '../src/data/historia';
import { hitosDe } from '../src/data/casa';
import { CLASES } from '../src/data/clases';
import { LECCIONES } from '../src/data/escuela';
import { NIVELES, type IdNivel } from '../src/data/niveles';
import { hayVoz, vozDeFrase } from '../src/voz';
import codigo from '../src/sonido.ts?raw';

const nombresDe = (archivos: Record<string, unknown>) => Object.keys(archivos).map((r) => r.split('/').at(-1)!.slice(0, -4)).sort();

it('hay cinco canciones de ritmos distintos, y cada una tiene su archivo', () => {
  expect(new Set(CANCIONES.map((c) => c.ritmo)).size).toBe(5);
  expect(nombresDe(import.meta.glob('../src/canciones/*.mp3'))).toEqual(CANCIONES.map((c) => c.id).sort());
});
it('cada efecto del juego tiene su archivo, y no sobra ninguno', () => {
  const tipo = /export type Sonido = ([^;]+);/.exec(codigo)![1]!, nombres = [...tipo.matchAll(/'(\w+)'/g)].map((m) => m[1]!);
  expect(nombresDe(import.meta.glob('../src/sonidos/*.mp3'))).toEqual(nombres.sort());
});

function armar(traer: (id: string) => Promise<string>) {
  const puestas: { onended: (() => void) | null; stop: () => void }[] = [];
  const nodo = () => ({ gain: { value: 1, setTargetAtTime: vi.fn() }, connect: (a: unknown) => a });
  const ctx = { currentTime: 0, decodeAudioData: async () => ({}), createGain: nodo, createBufferSource: () => { const f = { ...nodo(), buffer: null, onended: null, start: () => { puestas.push(f); }, stop: vi.fn() }; return f; } };
  return { ctx, puestas, t: new Tocadiscos(ctx as unknown as BaseAudioContext, nodo() as unknown as AudioNode, traer) };
}
it('una canción sigue a la otra después de un silencio, y no suenan dos a la vez', async () => {
  const { ctx, puestas, t } = armar(async () => 'data:,');
  await Promise.all([t.seguir(), t.seguir()]); await t.seguir(); expect(puestas).toHaveLength(1);
  puestas[0]!.onended!(); expect(t.cual).toBe(1);
  await t.seguir(); expect(puestas).toHaveLength(1);
  ctx.currentTime = 4; await t.seguir(); expect(puestas).toHaveLength(2);
});
it('si se cambia mientras baja, la anterior ya no suena', async () => {
  const llegan: (() => void)[] = [], { puestas, t } = armar(() => new Promise((r) => llegan.push(() => r('data:,'))));
  const una = t.seguir(); t.pasar(); llegan.forEach((f) => f()); await una; await new Promise((r) => setTimeout(r));
  expect(puestas).toHaveLength(1); expect(t.cual).toBe(1);
});
it('si una no baja, pasa a la otra sin quedarse callada', async () => {
  let n = 0; const { ctx, puestas, t } = armar(async () => { if (!n++) throw new Error('sin red'); return 'data:,'; });
  await t.seguir(); expect(puestas).toHaveLength(0); ctx.currentTime = 11; await t.seguir(); expect(puestas).toHaveLength(1);
});
it('cada carta del abuelo tiene su grabación, y no sobra ninguna', () => {
  const van = (Object.keys(HISTORIA) as IdNivel[]).flatMap((f) => [...HISTORIA[f].llega, HISTORIA[f].logra].map((c) => vozDe(f, c)));
  expect(van).toHaveLength(10); expect(nombresDe(import.meta.glob('../src/abuelo/*.mp3'))).toEqual(van.sort());
});
it('cada frase que lee el abuelo tiene su grabación, y no sobra ninguna', () => {
  const pasos = (l: readonly { dice: string; haz?: string; logra?: string }[]) => l.flatMap((q) => [`${q.dice} ${q.haz ?? ''}`.trim(), ...(q.logra ? [q.logra] : [])]);
  const frases = [...NIVELES.flatMap((n) => hitosDe(n).flatMap((h) => h.dice ?? [])), ...pasos(LECCIONES), ...Object.values(CLASES).flatMap((c) => [c.invita, ...pasos(c.pasos)])];
  const van = [...new Set(frases.map(vozDeFrase))], sin = [...new Set(frases.filter((f) => !hayVoz(vozDeFrase(f))))];
  expect(sin, 'si cambió un texto, hay que volver a grabarlo').toEqual([]);
  expect(nombresDe(import.meta.glob('../src/abuelo/frases/*.mp3')).map((x) => `frases/${x}`)).toEqual(van.sort());
});
