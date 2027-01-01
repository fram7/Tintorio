# 13 · Guía, textos y dibujos

Cómo le gusta a Francisco que se vea y se lea Tintorio. Lo aprendido de lo que aprobó y de lo que devolvió.

## La guía (`guia.html`, `src/guia/guia.ts`)
Es la página bonita del juego, no un manual. Se abre con el botón Guía, o directo.

- **Se lee sola del juego.** Recetas, precios, niveles y dibujos salen de `src/data/` y `src/render/`. **Nunca escribas a mano una cifra que ya esté en los datos.** Al agregar una pieza aparece casi todo solo; revisa que se vea bien.
- **Crece con la historia:** muestra solo hasta la finca a la que se llegó. Los botones «Hasta» devuelven a las anteriores. Para verla completa: `guia.html?finca=sierra`.
- **Mucho dibujo y poco texto.** Tarjetas crema, una idea por tarjeta, y se compara de un vistazo.
- **Hasta la última parada:** las rutas del café incluyen el tostado y el empaque.

| Pestaña | Qué tiene | Cuándo tocarla |
|---|---|---|
| Rutas del café | Cada proceso con 100 kg de cereza: por dónde pasa, cuánto demora, cuánto paga. Después, lo que sobra y a quién se le vende | Un proceso, producto o comprador nuevo: `RUTAS` |
| Piezas y niveles | Cada pieza en sus tres versiones, con lo que cambia y lo que cuesta. Primero el café, y al final «Conectar» | Casi nunca: sale de los datos |
| La casa | En orden: la casa, los colores, las mascotas, las mejoras de adentro, el patio y el orgullo | Un cuarto o un adorno de otro tipo |
| Novedades | Lo de cada versión, con dibujos | **En cada versión** |
| Quién lo hizo | Francisco, la inspiración, cómo se hizo con IA, las cifras (tokens, modelos y versiones hasta la 0.9.1) y los enlaces a GitHub e Instagram | Solo si lo pide |

## Novedades (`src/data/novedades.ts`)
- La primera debe tener la versión de `package.json`. Se escribe **antes** de publicar.
- Versión: el último número sube con arreglos y detalles (0.8.1); el del medio, con un cambio grande (0.9.0).
- Título corto y con gracia; luego de 2 a 7 líneas: qué es, y qué gana quien juega. Sin nombres de archivos ni detalles técnicos.
- **Resumen:** cada versión puede llevar `resumen`, una frase corta que sale antes de la lista y dice de qué va y qué es lo más importante.
- **Con dibujos** de lo nuevo: edificios y productos. Francisco prefiere el **producto dibujado**, no el logo suelto.
- **No cuentes las sorpresas.** Lo que hay dentro de la nevera, la alacena, el armario y la cama no se nombra ni se muestra. Se dice «hay algo nuevo en la cocina».

Claves para los dibujos (`dibujoNuevo` en `guia.ts`; una prueba revisa que existan):

| Clave | Ejemplo |
|---|---|
| `pieza-<tipo>-<nivel>` | `pieza-tienda`, `pieza-brazo-1` |
| `icono-<textura>` | `icono-lulo` |
| `cosa-<adorno>` | `cosa-gallo` |
| `casa-<región>-<tamaño>` | `casa-huila-2` |
| `producto-<clave de PROD>` | `producto-leche` |
| `local-<comprador>` | `local-tostadora` |
| `carro-0`, `carro-1`, `carro-2`, `moto`, `mecedora` | Willys, Servientrega, Avianca, Rappi y la mecedora |

## Textos
- Español de Colombia, sencillo y con todas las tildes. El juego y el abuelo **tutean**.
- Frases de una línea. Primero qué se gana o qué hacer; después el chiste.
- Humor de finca: tinto, sancocho, la visita, la vereda. Nunca burla de quien juega.
- Ningún texto supone el género. Nada de «bienvenido»: «ya estás en tu finca».
- El juego se explica con el nombre que se ve en pantalla (Despacho), no con el interno (`muelle`).
- Números con punto de miles y coma decimal: 1.200 y 0,5. Sin emojis.
- Palabras del café: cereza, baba, pergamino húmedo y seco, verde, excelso, supremo, pasilla, pulpa, cisco. No inventes datos: el café real está en [la investigación](investigacion-cafe-colombia.md), con fuentes. Lo que sea licencia del juego no se presenta como dato.

## Dibujos de las máquinas (`src/render/maquinas/`)
- Vista desde arriba, colores planos, luz pareja y sombra suave. Todo es código: no hay imágenes sueltas, salvo los logos.
- **Tres niveles que se distinguen de lejos:** cambian los materiales y la forma, no un borde de color. Lo común es palo o guadua, luego hierro con motor, y al final acero con tablero. Suben en tamaño o cantidad dentro del mismo cuadro.
- **Fiel a la máquina real** y reconocible: busca cómo es de verdad antes de dibujar.
- Las máquinas de `nuevas.js` reciben el segundo `t` y lo mueven todo. Al cambiar una, `node herramientas/vueltas.mjs` dice cada cuánto repetirla para que no se note el empalme.
- La animación se dibuja a velocidad de nivel 1: el mapa la acelera sola según la mejora. No la aceleres en el dibujo.
- La guía las mueve en Rutas del café, Piezas y niveles y Novedades con `pintarFigura`: solo anima las que están a la vista y respeta `prefers-reduced-motion`.
- Algo se mueve mientras trabaja (`mueve`, `gira`), y el dibujo cabe en su cuadro: lo revisa `tests/menu.test.ts`.
- La pieza muestra lo que lleva o lo que hace: la fruta en la olla, los kilos en la pesa, el producto en el letrero.
- Lo que **devolvió**: demasiados detalles que saturan, una herramienta más grande que su máquina, matas donde no van, un fondo recargado, adornos que no se entienden, banderas mal hechas.

**Cómo proponer un dibujo:** haz una hoja con los tres niveles en grande y en su tamaño del mapa, sobre el verde del suelo. Con 2 o 3 opciones si es un rediseño. Se la muestras, escoge y solo entonces va al juego.

## Marcas (`src/render/marcas/`)
- `logos/` tiene los logos; `arte.js`, los productos (`PROD`) y los locales; `casa.js`, lo que hay en los cuartos.
- **Se dibuja el producto con mucho detalle y se reconoce de una:** forma, colores y etiqueta reales. Un cuadro con un logo encima no sirve.
- **Tamaño real y proporcional** entre cosas del mismo cuarto. Varios productos se devolvieron por grandes.
- Sutil en el mapa, con detalle al acercarse.
- **Despacho:** el letrero redondo de quien compra va en el mismo lado del patio en los tres transportes, junto al vehículo, sin tapar la firma ni la carga; si no cabe, se quita un adorno del piso (`LETRERO` en `vista.ts`, `PATIO` en `arte.js`).
- **Vehículos:** las ruedas van dentro de su guardafango; nada que parezca flotar (el Yipao, 0.8.2).
- Las de la 0.8.0 tienen permiso, y Café Pergamino reemplazó a Differente Coffee en la 0.9.0. Una nueva se pregunta antes de publicar: el repositorio es público y el logo queda en el historial.
- Fotos de referencia que mande Francisco: úsalas para dibujar, no las subas.

## La casa
- **Todo responde al tocarlo:** se mueve, suena y dice una frase corta. Lo que se abre, se vuelve a cerrar.
- Los cuartos no se llenan: si entra algo, mira qué sobra.
- La cámara se acerca a lo que se toca (`data-cerca`), y «Ver todo» la devuelve.

Para agregar algo que responda: dibujarlo con `class="vivo"` y `data-v="nombre"` (`casona.ts` o `marcas/casa.js`), y decir qué hace en `HACE` (`src/ui/cuartos.ts`). Las partes que se mueven llevan una clase propia, como `tapa`. `tests/cuartos.test.ts` y `tests/casa.test.ts` lo cuidan.

## Sonido y música
Los 39 efectos y las cinco canciones se hicieron con ElevenLabs, y Francisco los escogió oyéndolos. Ya no hay nada hecho por código.

- Están en `src/sonidos/<nombre>.mp3` y `src/canciones/<id>.mp3`, y viajan dentro del código armado: la licencia deja usarlos en el juego, no repartirlos sueltos. Los pedidos exactos están en `borradores/sonidos/` de este computador.
- Francisco decidió tenerlos también en GitHub (31 de diciembre de 2026). No lo vuelvas a preguntar.
- Un efecto nuevo necesita su nombre en `Sonido` (`src/sonido.ts`) y su archivo; una canción, su línea en `CANCIONES`. Una prueba revisa que no falte ni sobre ninguno.
- Los que se repiten mucho (botones, poner, girar) van bajitos: `FUERZA`.
- **Cambiar una frase hablada cuesta créditos** (0,4 por letra): `borradores/voces/pedir.mjs` pide solo las que falten, en grupos, y las corta. Máximo tres pedidos a la vez.
- **La voz del abuelo es Lalo**, de la biblioteca de ElevenLabs; la escogió Francisco entre Iván, Solomon y Óscar. Fórmula: modelo `eleven_v4`, `[elderly voice]` al comienzo de cada párrafo y estabilidad en 0. Si cambia un texto de `historia.ts`, hay que volver a grabar esa carta: borra su archivo en `borradores/sonidos/abuelo/cartas/` y corre `pedir-cartas.mjs`, que solo pide las que falten.
- En las novedades, un dibujo `suena-…` se toca para oírlo (`src/guia/suena.ts`).
- Las canciones van a -16 LUFS, para que todas suenen igual de duro.
- ElevenLabs gasta créditos: preguntar antes. Nada de copiar canciones conocidas: solo el ritmo y el ambiente.

Una IA no puede oírlas: después de un cambio, pídele a Francisco que las escuche.

## Pantallas
- Paleta: crema `#fbf1d9`, tinta `#33241a`, verde `#2f6f4f`, amarillo `#f2b632`, azul `#1d5f8a`, rojo `#c8352b`. Letra Bricolage Grotesque.
- **Sin bordes que sobren y nada recargado.** Si una ficha tiene mucha información, se quita o se esconde antes que achicar la letra.
- **Mostrar mejor que explicar:** depósitos que se llenan, tablas con iconos y el mejor precio en verde.
- Botones de 44 px o más. Los recuadros de una misma columna, del mismo ancho. Sin deslizar si se puede evitar.
- **Avisos que suben desde abajo:** en computador, el de Nequi va a la izquierda, en el espacio del menú; en celular, al centro.
- El título de cada edificio lleva su nivel.
