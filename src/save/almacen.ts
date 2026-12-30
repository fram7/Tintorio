/** Algunos navegadores no dejan guardar cuando el juego va dentro de otra página. Ahí se guarda en memoria: se puede jugar, pero se pierde al salir. */
export let sinGuardado = false;
if (typeof window !== 'undefined') try {
  localStorage.setItem('pachorio-prueba', '1'); localStorage.removeItem('pachorio-prueba');
} catch {
  sinGuardado = true;
  const d = new Map<string, string>();
  Object.defineProperty(window, 'localStorage', { configurable: true, value: { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => { d.set(k, String(v)); }, removeItem: (k: string) => { d.delete(k); } } });
}
