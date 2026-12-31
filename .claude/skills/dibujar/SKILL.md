---
name: dibujar
description: Dibujar o corregir máquinas, locales, objetos o iconos de Tintorio con el estilo del juego. Úsala cuando pidan redibujar algo, hacerlo más real, según una foto, o cambiar una animación.
---
# Dibujar en Tintorio
| Qué | Dónde |
|---|---|
| Las doce máquinas de fotos reales | `src/render/maquinas/nuevas.js`: cada nivel es una función `(g, t)`, con `t` en segundos |
| Las demás máquinas | Un archivo por cada una en `src/render/maquinas/` |
| Locales, productos y marcas (SVG) | `src/render/marcas/arte.js` |
| Fotos de referencia | `borradores/referencias/`, con su `LEEME.md` |

## Estilo
- Vista desde arriba, borde oscuro, luz arriba a la izquierda y sombra abajo a la derecha. 64 px por casilla.
- **Nada se sale de su cuadro**, y tres niveles bien distintos: a mano, con motor, de acero.
- Algo se mueve siempre: grano, agua, vapor, volantes. Se dibuja a velocidad de nivel 1; el juego la acelera según la mejora.
- En las que empacan, arriba a la izquierda va el letrero del producto: deja ahí la tolva.
- Se copian las formas de la foto, no sus logos.
- `docs/13` tiene la paleta y lo demás.

## Pasos
1. Si es una idea nueva, propón 2 o 3 opciones en `borradores/`, sin tocar el juego.
2. Míralo quieto y en grande: `node herramientas/mirar.mjs "herramientas/hoja.html?m=tanque,lavadora&t=1.7" --pc --todo`. Muestra las doce de `nuevas.js` como están en el juego; las demás, míralas en el mapa.
3. Míralo al tamaño del juego, en el mapa, el menú y la guía.
4. Si cambiaste `nuevas.js`, corre `node herramientas/vueltas.mjs` y pon en su lista los segundos que recomiende, para que la animación no brinque.
5. Si cambió el nombre de un nivel, actualiza `ETAPAS` en `src/data/catalogo.ts` y la tabla de `docs/07`.
