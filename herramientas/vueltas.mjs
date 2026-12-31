/** Busca cada cuántos segundos conviene repetir la animación de cada máquina de `nuevas.js`, para que no se note el empalme. Necesita el juego prendido (`npm run dev`). */
import { abrir, abrirChrome, JUEGO } from './navegador.mjs';
const b = await abrirChrome(), { p } = await abrir(b, JUEGO + 'guia.html', 'pc');
console.log(await p.evaluate(async () => {
  const { NUEVAS, despulpadoraHoney } = await import('/src/render/maquinas/nuevas.js'), sale = [];
  for (const [tipo, d] of Object.entries({ ...NUEVAS, despulpadoraHoney })) {
    const c = new OffscreenCanvas(64, 64), g = c.getContext('2d', { willReadFrequently: true }), k = 64 / (d.lado * 64);
    const foto = (n, t) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 64, 64); g.scale(k, k); d.vivo(g, n, t); return g.getImageData(0, 0, 64, 64).data; };
    let ms = performance.now(), fotos = 0;
    const vueltas = [0, 1, 2].map((n) => {
      const de = [10, 11.3].map((t) => [t, foto(n, t)]); let mejor = [Infinity, 0];
      for (let v = 2.4; v <= 4.8; v += 0.05) { let dif = 0; for (const [t, a] of de) { const z = foto(n, t + v); fotos++; for (let i = 0; i < z.length; i += 4) dif += Math.min(120, Math.abs(z[i] - a[i])) + Math.min(120, Math.abs(z[i + 2] - a[i + 2])); } if (dif < mejor[0]) mejor = [dif, v]; }
      return +mejor[1].toFixed(2);
    });
    sale.push(`${tipo}: [${vueltas.join(', ')}] · ${((performance.now() - ms) / fotos).toFixed(2)} ms por cuadro`);
  }
  return sale.join('\n');
}));
await b.close();
