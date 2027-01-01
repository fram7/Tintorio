# Publicar el juego

## Paso a paso
**Cada versión necesita el permiso de Francisco.** Un sí anterior no sirve para la siguiente.

1. Sube `version` en `package.json` y en `package-lock.json` (`npm version 0.9.0 --no-git-tag-version`).
2. Escribe lo nuevo en `src/data/novedades.ts`, de primero ([cómo](13-guia-textos-y-dibujos.md)).
3. `npm run fincas`, y mira en el juego lo que cambió.
4. `bash herramientas/publicar.sh 0.9.0 --ensayo`: tipos, pruebas, versión armada, datos privados y ZIP. No sube nada.
5. **Con el sí de Francisco:** `bash herramientas/publicar.sh 0.9.0`. Usa la sesión de Cloudflare de este computador. Al final debe decir «0 distintos», «errores []» y la versión nueva. Si aparece la anterior, espera unos segundos y corre `npm run publica`.
6. Publicar incluye subir a GitHub: `git add -A`, `git commit`, `git tag -a v0.9.0 -m v0.9.0` y `git push --follow-tags origin main`. Corre antes `npm run privados`.
7. Pon al día «Dónde vamos» en `TAREAS.md`.

**Si algo sale mal:** vuelve a la etiqueta anterior en otra carpeta (`git worktree add ../tintorio-antes v0.8.0`), arma ahí con `npm install` y `npm run publico`, y publica esa carpeta. También pide permiso.

`npm run publico` arma en `publico/` la versión para la gente: sin modo de pruebas, sin velocidad 10× y sin direcciones que abran fincas cerradas. Funciona en cualquier carpeta y dentro de otra página.

## Dónde
- **Página propia** (Cloudflare Pages, Netlify o GitHub Pages): la partida se guarda mejor, porque el juego no va metido en otra página. Recomendada como casa del juego.
- **itch.io:** sirve para que lo descubran. Se sube un ZIP con `index.html` en la raíz ([requisitos](https://itch.io/docs/creators/html5)). En iPhone y iPad hay reportes de partidas que se borran al cerrar ([ejemplo](https://itch.io/t/2636350/localstorage-doesnt-work-for-html5-games-on-ipad-by-default)), así que conviene poner ahí el enlace a la página propia.

Cambiar de dirección no lleva las partidas: cada quien usa Ajustes → Guardar una copia.

## Datos de juego
Se mandan a PostHog al jugar, según los términos: se aceptan en «Empezar» (o en un aviso, si ya venía jugando), se leen en Ajustes → Términos y no hay interruptor para apagarlo. Antes de aceptar no sale nada. Ya está configurado en `.env.publico` (nube de Estados Unidos, proyecto 855841). Si se vacían `VITE_DATOS_URL` y `VITE_DATOS_CLAVE` y se vuelve a armar, no se pregunta ni se manda nada. La clave es la del proyecto (`phc_`), que es pública; nunca una personal (`phx_`). En PostHog hay que activar que descarte la dirección IP.

| Evento | Cuándo | Para qué sirve |
|---|---|---|
| `abre` | Al abrir una finca | Cuánta gente entra, número de visita, días sin venir y de qué sitio llega |
| `paso` | Al dar cada uno de los 3 primeros pasos del Valle; hasta la 0.5.6 eran 5 | Dónde se enreda quien empieza y cuánto tarda |
| `escuela` | Al cumplir cada lección de la escuelita: cuál y cuánto tardó | Qué lección no se entiende |
| `escuela_salta`, `escuela_termina` | Al saltarla, con la lección en la que iba, o al acabarla | Si sirve o cansa |
| `escuela_sigue` | Al salir del tutorial: si sigue con lo armado, empieza de nuevo o vuelve a su finca | Si sirve como inicio |
| `meta` | Al cumplir una meta | En cuál se queda la gente y cuánto tarda |
| `desbloquea`, `primera_pieza`, `siembra`, `primera_venta`, `comprador`, `mejora_pieza`, `mejora_finca`, `decora` | La primera vez de cada cosa en cada finca | Qué se usa y qué no |
| `no_pudo` | La primera vez de cada motivo en la visita | Qué confunde al construir |
| `sigue` | Cada 5 minutos de juego | Resumen: piezas, campos, máquinas trancadas (`llenas`) o sin café (`esperando`), tiempo en cada velocidad, botones usados, fluidez (`cuadros_seg`), segundos sin tocar (`quieto`) y en la meta actual (`en_meta`) |
| `sale` | Al esconder o cerrar (no más de una cada 20 s de juego) | El mismo resumen: la última es donde se fue |
| `compra_finca`, `completa` | Al comprar o terminar | Cuántos llegan a cada finca |
| `opina` | Al terminar una finca | Me encantó, estuvo bien o me aburrió |
| `error` | Si algo falla | Arreglarlo |

**Plan gratis:** un millón de eventos al mes ([precios](https://posthog.com/pricing)). Un robot que terminó las cuatro fincas gastó 230; una persona gastará algo más. Cada aparato tiene un tope de 300 al día (`TOPE_DIA`); pasado ese tope solo salen los más valiosos. Los clics no son eventos: se suman y viajan en el resumen.

Todos llevan finca, minuto, meta actual, monedas, ingreso, versión, tamaño de pantalla y si es táctil, y un número al azar por aparato. **Nunca** el nombre de la persona ni el de la finca. «Borrar todas las fincas» borra el número de este navegador. Si cambia lo que se recoge, hay que actualizar los términos (`verTerminos` en `src/ui/interfaz.ts`) y subir `TERMINOS` en `src/datos.ts` para que se vuelvan a mostrar.

**Las cuatro preguntas para empezar:** embudo de `paso` y `meta` en el Valle (dónde se cae la gente), `sale` agrupado por `meta`, promedio de `quieto` por `meta` (dónde solo esperan) y `opina` por `finca`.

El código está en `src/datos.ts`. Se probó con un servicio de mentira y, el 29 de diciembre de 2026, con PostHog: recibió el evento `abre`.

## Volver a una versión anterior
Desde la 0.5.9 el proyecto tiene historial de git, con una etiqueta por versión publicada (`v0.5.9`). `git tag` las lista y `git diff v0.5.9` muestra lo que cambió desde entonces. Está en <https://github.com/fram7/Tintorio>, que es **público**: antes de cada commit, revisar que no lleve correos, claves personales ni direcciones propias. Por fuera quedan lo que se vuelve a armar (`node_modules`, `publico`, el ZIP) y las tomas del video (`video/assets/tomas`), que pesan mucho y se graban otra vez con `video/captura/`, y la música y los efectos sueltos, por su licencia.

Al publicar cada versión: `git add -A`, `git commit`, `git tag vX.Y.Z` y `git push --follow-tags origin main` (la etiqueta con `-a`).

## Reportes de bugs y sugerencias
Ajustes → «Reportar un bug o sugerencia» manda el texto a `/api/reporte`. La función vive en `src/servidor/reporte.js` y `publicar.sh` la copia a `publico/_worker.js`; Cloudflare la despliega junto con la página. Crea un issue en `fram7/Tintorio` usando el secreto `GITHUB_TOKEN` del proyecto de Cloudflare Pages: un token fino de GitHub con permiso **Issues: leer y escribir** sobre ese repositorio. Si falta el secreto, la función responde 503 y el formulario lo avisa. Tiene límite de tamaño (2.000 caracteres) y un envío cada 20 segundos por IP.

## Publicado
Está en <https://tintorio.pages.dev> desde el 29 de diciembre de 2026 (Cloudflare Pages, proyecto `tintorio`). Antes de cada publicación se escribe lo nuevo en `src/data/novedades.ts` (sale en la guía, pestaña «Novedades»; una prueba revisa que la primera sea la versión actual) y se sube `version` en `package.json` (0.2.0 → 0.3.0; se ve junto al título y en Ajustes, y viaja con los datos). Para actualizar: `npm run publico` y luego `npx wrangler pages deploy publico --project-name tintorio --branch main`. No cambiar la dirección: las partidas viven en el navegador y se quedan en la vieja. Por dentro las partidas siguen llamándose `pachorio-…`; tampoco hay que cambiarlo.
