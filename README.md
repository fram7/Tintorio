# Tintorio

Juego web 2D de automatización y gestión cafetera, ambientado en Colombia. Heredas la finca del abuelo, la llenas de café y la conviertes en una fábrica que exporta. La meta es terminar vendiendo tu propia marca.

> **La frase guía:** automatización tipo Factorio, con alma de finca colombiana. Si el realismo y la diversión chocan, gana la diversión.

**Estado:** se puede jugar. Avanzas por cuatro fincas (Valle, Cauca, Huila y Sierra Nevada), siembras tus campos, la gente coge el café a mano y tus máquinas lo llevan hasta café verde de exportación, supremo, tostado o cofermentado. Con lo que vendes construyes, mejoras cada edificio, avanzas en el árbol y arreglas la finca. La partida se guarda sola en el navegador, y desde «Ajustes» se descarga una copia. El abuelo cuenta la historia al llegar y al completar cada finca. El tostado se empaca en bolsas de kilo y de 250 g con la marca de la finca. Faltan la etiqueta diseñada por quien juega y el precio variable.

**Publicado:** <https://tintorio.pages.dev>. Lo que trajo cada versión está en la guía del juego, pestaña «Novedades».

## Jugar

```bash
npm install
npm run dev
```

**En el celular, por Tailscale:** corre `npx vite --host $(tailscale ip -4)` y abre esa dirección con el puerto que muestre.

**En el celular, por wifi:** corre `npm run dev:cel`, conecta el celular al mismo wifi y abre la dirección que aparece como `Network`.
Un dedo mueve el mapa o construye, y dos dedos acercan y mueven.

- `/guia.html`: las rutas del café comparadas, cada pieza en sus tres niveles, lo de la casa y las novedades
- `npm test`: pruebas de la simulación
- `npm run publico`: versión para publicar, en `publico/` ([cómo se publica](docs/12-publicar.md))
- `?medir` en la dirección muestra el rendimiento; `?linea` abre una fábrica completa ya montada; `?carga` abre un mapa con 5.280 objetos en movimiento

## Documentos

| Archivo | Contenido |
|---|---|
| **[07 · Cómo funciona hoy](docs/07-como-funciona-hoy.md)** | **Lo que ya se puede jugar, con cifras. Empieza por aquí** |
| **[AGENTS.md](AGENTS.md)** | **Reglas del proyecto y forma de trabajar. Lo primero que debe leer una IA** |
| **[Tareas](TAREAS.md)** | **Dónde vamos y qué sigue** |
| [01 · Visión e historia](docs/01-vision-e-historia.md) | Pilares, capítulos, personajes y tono |
| [02 · Automatización](docs/02-automatizacion.md) | Transporte, máquinas, insumos y proporciones |
| [03 · Café y calidad](docs/03-cafe-y-calidad.md) | Variedades, procesos, fermentación y puntaje de taza |
| [04 · Economía y marca](docs/04-economia-y-marca.md) | Precios, Federación, reputación, empaques, etiquetas, regiones y exportación |
| [05 · MVP y técnica](docs/05-mvp-y-tecnica.md) | Alcance original, arquitectura, reglas de celular e hitos |
| [06 · Árbol de investigación](docs/06-arbol-de-investigacion.md) | Muestras, ramas, tiendas y desbloqueos |
| **[08 · Balanceo](docs/08-balanceo.md)** | **Reglas vigentes para mover precios**, y la historia de lo medido |
| [09 · Ideas de otros juegos](docs/09-ideas-de-otros-juegos.md) | Qué hacen otros juegos y qué convendría agregar |
| [10 · Validación de UX](docs/10-ux.md) | Problemas de uso encontrados y qué se arregló |
| [11 · Ideas para después](docs/11-ideas-para-despues.md) | Lo que se guardó para más adelante |
| [12 · Publicar](docs/12-publicar.md) | Cómo sale cada versión y qué datos se recogen |
| **[13 · Guía, textos y dibujos](docs/13-guia-textos-y-dibujos.md)** | **Cómo se manejan la guía, las novedades, los textos, los dibujos y las marcas** |
| [Investigación](docs/investigacion-cafe-colombia.md) | Estado real del café en Colombia, con fuentes |

## Cómo está armado el código

| Carpeta | Qué tiene |
|---|---|
| `src/data/` | Cifras y textos: piezas, recetas y precios (`catalogo.ts`), árbol (`mejoras.ts`), metas (`niveles.ts`), historia, casa, menú, controles y novedades |
| `src/sim/` | La simulación, sin dibujo: 20 pasos por segundo. El centro es `mundo.ts` |
| `src/render/` | El dibujo con PixiJS: `vista.ts`, `atlas.ts` (iconos) y `maquinas/` (cada pieza en sus tres versiones) |
| `src/ui/` | Menús, fichas y paneles en HTML (`interfaz.ts`), la casa, el mapa de Colombia y la escuelita |
| `src/controles.ts` | Ratón, teclado y dedos |
| `src/sonido.ts`, `src/musica.ts` | Los sonidos y las cinco canciones (`src/sonidos/`, `src/canciones/`), hechos con ElevenLabs |
| `src/save/` | Guardar y abrir partidas, y convertir las de versiones viejas |
| `src/guia/` | La página de la guía |
| `tests/` | Pruebas: juegan las fincas completas, no solo piezas sueltas |
| `herramientas/` | Guiones para revisar las fincas, medir el balance y publicar |
| `video/` | El video para redes y cómo volver a armarlo |

**Al agregar una pieza:** va en `catalogo.ts` (nombre, costo, receta), se desbloquea en `mejoras.ts`, tiene tres dibujos en `render/maquinas/` y queda escrita en [07](docs/07-como-funciona-hoy.md) y en `novedades.ts`. Si cambia lo guardado, `save/partida.ts` debe poder abrir las partidas viejas.

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Vista | 2D desde arriba, tipo Factorio |
| Librería | PixiJS (se descartaron el 3D y Three.js) |
| Inicio | Heredas la finca del abuelo, con una escuelita opcional antes de empezar |
| Lugar | Cuatro fincas en orden: **Valle del Cauca**, **Cauca**, **Huila** y **Sierra Nevada**. Al completarlas se abren los **mapas libres**, que cada quien arma a su gusto |
| Construir | Poner cuesta monedas; quitar devuelve el 100 % |
| Nombres | El juego pregunta tu nombre. Las fincas nuevas estrenan un nombre al azar de una lista de 58, sin repetir (la del abuelo en el Valle nace como «La finca del abuelo»); se puede cambiar con el lápiz |
| Realismo | La automatización puede ser fantasiosa; el sabor cafetero, no |
| Agua y energía | **No hay.** Se probaron y se quitaron: sumaban piezas, no diversión |
| Recolección | **Solo a mano.** No hay recolectora automática |
| Compradores | La Federación, Starbucks, Differente Coffee y un exportador; cada uno paga distinto |
| Progreso | Hoy: árbol de mejoras y mejoras de la finca, con monedas. Plan: muestras, reputación y el cuaderno del abuelo |
| Marca propia | Hoy: bolsas de kilo y de 250 g. Plan: etiqueta diseñada por quien juega y visible en el juego |
| Tiendas | D1, Olímpica y Carulla, con nombre y logo reales por convenio |

## Por confirmar
- **Nombre de la Federación.** Dentro del juego se propone decir «la Federación», sin logos ni marcas reales. Si se publica con el nombre completo, conviene revisar permisos.
