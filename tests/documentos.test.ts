import { expect, it } from 'vitest';
import doc from '../docs/07-como-funciona-hoy.md?raw';
import { FINCA } from '../src/data/finca';
import { MEJORAS } from '../src/data/mejoras';

const plata = (n: number) => n.toLocaleString('de-DE'), orden = (a: string[]) => [...a].sort();
const parte = (titulo: string) => doc.split(`\n## ${titulo}\n`)[1]!.split('\n## ')[0]!.split('\n').filter((l) => l.startsWith('| ')).map((l) => l.split('|').map((x) => x.trim()));

// Quien llega nuevo al proyecto se guía por ese documento: si cambia un precio, se corrige también allá.
it('el documento 07 dice los mismos precios del juego', () => {
  expect(orden(parte('Árbol de mejoras').slice(1).map((f) => f[2]!)), 'árbol').toEqual(orden(MEJORAS.map((m) => plata(m.precio))));
  expect(orden(parte('La casa y la finca').slice(1).map((f) => f[4]!)), 'casa').toEqual(orden(Object.values(FINCA).map((f) => f.precios.map(plata).join(', '))));
});
