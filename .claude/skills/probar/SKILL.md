---
name: probar
description: Comprobar un cambio de Tintorio con las pruebas y con fotos del juego en computador y celular. Úsala al terminar cualquier cambio, o cuando pidan revisar, probar o mirar cómo quedó algo.
---
# Probar Tintorio
| Para qué | Comando |
|---|---|
| Todo, en pocas líneas | `npm run revisar` |
| Solo tipos y pruebas | `npm run revisar -- rapido` |
| Una prueba | `npx vitest run tests/casa.test.ts` |
| Fotos de una página | `node herramientas/mirar.mjs "?nivel=huila" --clic Mejoras` |
| Las doce máquinas de `nuevas.js`, en grande | `node herramientas/mirar.mjs "herramientas/hoja.html?m=tanque" --pc --todo` |

- El juego ya está prendido casi siempre. Si no abre, mira `PRIVADO.md` antes de prender otro.
- `mirar.mjs` deja las fotos en `herramientas/fotos/`, que no va a git. Sus opciones están al comienzo del archivo. Mira las fotos: que no haya errores no quiere decir que se vea bien.
- Para armar una situación: `--js "(() => { const { mundo: m, camara: c } = window.pachorio; m.gratis = true; /* m.construir(tipo, x, y, 0) */ })()"`. `m.impedimento(tipo, x, y)` dice si ahí no cabe.
- No escribas un guion de navegador nuevo si `mirar.mjs` alcanza. Si hace falta, usa `herramientas/navegador.mjs`, que bloquea PostHog.
- Si una prueba se pasa de tiempo, repítela sola antes de culpar al cambio.
- **No se puede** oír el sonido ni probar un celular de verdad: dilo.
