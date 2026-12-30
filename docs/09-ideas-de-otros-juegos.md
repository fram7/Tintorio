# 09 · Ideas de otros juegos

> **Propuesta, no decisión.** Ya se construyeron la 1 (copia de la partida) y la 2 (lo que frena la finca); lo demás no. Lo que ya se puede jugar está en [Cómo funciona hoy](07-como-funciona-hoy.md). Investigado el 28 de diciembre de 2026.

## En corto
Tintorio ya tiene lo difícil: líneas que fluyen, planos, deshacer, eficiencia por edificio y mejoras con gracia. Le faltan tres cosas que otros juegos resuelven bien:

1. **Construir en grande sin cansarse.** Hoy se copia una pieza a la vez, y Huila tiene doce cafetales.
2. **Razones para seguir** después de cumplir las metas de una finca.
3. **Que la finca se sienta viva.** La huerta, las gallinas y las colmenas solo ambientan.

**Las cinco que haría primero, en este orden:**

| # | Idea | Viene de | Esfuerzo | ¿Es nueva? |
|---:|---|---|---|---|
| 1 | [Respaldo de la partida](#1-respaldo-de-la-partida) | shapez en celular | Pequeño | Sí |
| 2 | [¿Dónde está el trancón?](#2-dónde-está-el-trancón) | Factorio | Pequeño | Sí; usa la eficiencia que ya existe |
| 3 | [Copiar un pedazo de fábrica](#3-copiar-un-pedazo-de-fábrica) | Factorio, Mindustry | Mediano | Sí; amplía Copiar y Plano |
| 4 | [Encargos del pueblo](#4-encargos-del-pueblo) | Hay Day, Against the Storm | Mediano | En parte: los contratos ya están planeados |
| 5 | [Arreglar lo del abuelo](#5-arreglar-lo-del-abuelo) | Stardew Valley | Mediano | Sí |

Las dos primeras son baratas y protegen lo que ya hay. La tercera quita trabajo repetido. Las dos últimas dan motivos para producir, y la 5 aprovecha lo que se haga en la 4.

**Cómo leer el esfuerzo:** *pequeño* toca uno o dos módulos con piezas que ya existen; *mediano* agrega un sistema con guardado, interfaz y pruebas; *grande* cambia cómo funciona la simulación o pide mucho contenido.

## Qué enseñan los otros juegos

| Lo que se ve | Fuente | Qué significa para Tintorio |
|---|---|---|
| Gustan los rompecabezas fáciles de resolver y opcionales de optimizar, y ver andar lo construido | [Emergence, análisis del género](https://leafwing-studios.github.io/Emergence/high-level/genre-analysis.html) ✔ | Es lo que Tintorio ya hace. No hay que volverlo difícil a la fuerza |
| El género suele fallar en enseñar, en los controles, en metas poco claras y en avances donde solo suben los números | La misma ✔ | Las mejoras de porcentaje no bastan: hacen falta objetivos y decisiones |
| En shapez 2, un jugador se queja de que, al cumplir una tarea, la fábrica queda «completely worthless» | [Foro de Steam](https://steamcommunity.com/app/2162800/discussions/0/6929437211302478001) ✔ | Un encargo debe usar la línea que ya tienes, no obligarte a tumbarla |
| En Coffee Inc 2 elogian la profundidad y que no haya anuncios ni esperas; critican el tutorial y lo repetitivo del final | [The Gamicle](https://thegamicle.com/2026/06/26/coffee-inc-2-review-the-best-business-simulation-game-on-apple-arcade/) ✔ | Profundidad sí, oficina y trámites no |
| En shapez para celular hay reseñas de partidas perdidas y opiniones divididas sobre los controles | [Reseñas](https://justuseapp.com/en/app/6450830779/shapez-mobile/reviews) ◦ | Perder la finca sería lo peor que puede pasar |
| En Mindustry, la reseña dice que lo táctil funciona, pero es quisquilloso con los toques precisos | [Android Central](https://www.androidcentral.com/mindustry-ultimate-sandbox-tower-defense-game-mobile-android-game-week) ◦ | Mejor pocas acciones grandes que muchos toques exactos |
| En Builderment piden avance con el juego cerrado | [Reseñas](https://justuseapp.com/en/app/1558592038/builderment/reviews) ◦ | Ver la idea 6 |

✔ Página leída. ◦ Solo se vio el resumen del buscador; la página no se abrió. Los foros y reseñas son opiniones sueltas, no encuestas.

### Otros juegos de finca cafetera
- **[Cafetalero](https://devestrada.itch.io/cafetalero)** ✔: demo de simulador de vida, con cosecha a mano, beneficio, clima y vecinos.
- **[Coffee Landlord](https://vorticeinteractive.itch.io/coffee-landlord-demo/devlog/1843784/coffee-landlord-demo)** ◦: demo donde se hereda una finca y se llega a una marca internacional.
- **[Simulación de Cultivos](https://github.com/iglm/simulacion-de-cultivos)** ◦: agronomía cafetera al estilo de Cities: Skylines.

Heredar la finca y crear una marca no es exclusivo de Tintorio. En esta búsqueda no apareció otro que junte eso con **bandas y automatización**: esa mezcla es lo que conviene cuidar.

## Las cinco primeras

### 1. Respaldo de la partida
- **De dónde sale:** de las quejas por partidas perdidas en [shapez para celular](https://justuseapp.com/en/app/6450830779/shapez-mobile/reviews) ◦.
- **Qué resuelve:** la finca vive solo en el `localStorage` de un navegador. Si se borran sus datos o se cambia de celular, se pierde. Tampoco se puede pasar del computador al teléfono.
- **Cómo se vería:** en la casa, «Guardar las escrituras» descarga un archivo con todas las fincas y el avance de la historia. «Traer las escrituras» lo abre, dice qué finca y cuántas monedas trae, y pide confirmar antes de reemplazar.
- **Esfuerzo: pequeño.** `guardar()` y `cargar()` ya convierten la finca en texto. Falta juntar las claves de `PARTIDAS` y el avance, más dos botones.
- **Riesgos:** pisar una partida buena con un archivo dañado. Hay que validarlo completo antes de escribir y conservar una copia de la anterior.

### 2. ¿Dónde está el trancón?
- **De dónde sale:** de las estadísticas de Factorio, que su equipo [siguió ampliando en la 2.0](https://factorio.com/blog/post/fff-408) ✔, y del mod [Bottleneck](https://mods.factorio.com/mod/Bottleneck) ✔, que pone una luz en cada máquina para hallar los cuellos de botella. Tintorio ya tiene la luz; el paso que falta es reunirlas.
- **Qué resuelve:** cada edificio ya tiene luz y causa, pero hay que recorrer el mapa para encontrar la que falla. En Huila, y en una pantalla de celular, eso es buscar a ciegas.
- **Cómo se vería:** un botón con el número de problemas abre «Lo que dice el mayordomo»: «La lavadora está llena: nadie le saca el café», «Al recibo de El Samán le falta gente». Al tocar una frase, el mapa va hasta allá.
- **Esfuerzo: pequeño.** `Uso` ya mide el último minuto y separa *falta* de *llena*; `irA` ya mueve la cámara. Falta reunir, ordenar y agrupar.
- **Riesgos:** si lista todo, regaña. Un trancón al final llena todo lo de atrás: conviene mostrar máximo tres y empezar por el más cercano al despacho. No debe avisar de lo recién construido.

### 3. Copiar un pedazo de fábrica
- **De dónde sale:** de [copiar y pegar en Factorio](https://wiki.factorio.com/Copy_and_paste) ✔, que copia un área con su configuración, la gira y la deja como fantasma. Mindustry también [guarda y gira esquemas](https://steamah.com/mindustry-schematic-usage-guide/) ◦.
- **Qué resuelve:** repetir una línea que funciona exige volver a poner cada banda y brazo. Con doce cafetales, es la tarea más repetida del final.
- **Cómo se vería:** «Calcar» en la barra. Se arrastra un cuadro sobre la línea, aparece como papel mantequilla, se mueve, se gira y se confirma. Queda como **plano**, así que se construye a medida que entra la plata. Más adelante, un cajón para guardar «mi beneficio» con nombre.
- **Esfuerzo: mediano.** `Plano` ya guarda tipo, giro, boca, filtro y comprador, y `Planos` ya construye por partes. Falta seleccionar el área, girar el conjunto y la vista previa. El trabajo delicado está en `controles.ts`.
- **Riesgos:**
  - Con el dedo, seleccionar choca con mover el mapa: debe ser una herramienta aparte, con botones grandes de girar, confirmar y cancelar.
  - Los edificios de más de una casilla y las subterráneas necesitan pruebas al girar.
  - Emergence señala que [copiar diseños óptimos](https://leafwing-studios.github.io/Emergence/high-level/genre-analysis.html) ✔ le quita gracia al género. Por eso conviene abrirlo desde el Cauca, cuando ya se armó una línea a mano, y no traer diseños hechos.

### 4. Encargos del pueblo
- **De dónde sale:** de los pedidos de camión y barco de [Hay Day](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/HayDay) ◦ y las órdenes de [Against the Storm](https://hoodedhorse.com/wiki/Against_the_Storm/Orders) ◦.
- **Qué resuelve:** cuando se cumplen las metas, solo queda juntar monedas, y casi siempre conviene vender lo más caro. Un encargo le da valor a la variedad.
- **Qué ya estaba planeado:** contratos con cantidad, fecha y penalidad ([04](04-economia-y-marca.md)). **Lo nuevo** es una versión liviana: opcional, sin reloj ni castigo, y escogida entre tres.
- **Cómo se vería:** un tablero en la casa con tres papelitos. «Doña Rosalba, de la panadería: 4 costales de Caturra para el aguinaldo». «El colegio: 3 de *honey* para la rifa». Se escoge uno, se vende como siempre, y al completarlo pagan una prima y dan las gracias con una frase. Es una puerta sencilla para los personajes.
- **Esfuerzo: mediano.** Las metas de `niveles.ts` ya cuentan lo vendido. Un encargo sería una meta que cuenta desde que se acepta. Faltan plantillas, guardado y panel. No cambia los despachos.
- **Riesgos:**
  - Pedir algo que aún no se puede hacer, crítica que [recoge TV Tropes sobre Hay Day](https://tvtropes.org/pmwiki/pmwiki.php/YMMV/HayDay) ◦. Solo deben salir productos ya desbloqueados.
  - Que se vuelva mandado repetido: pocas plantillas buenas, y se puede cambiar un papelito sin pagar.
  - La prima se define cuando el balance esté quieto.

### 5. Arreglar lo del abuelo
- **De dónde sale:** del [Centro Comunitario de Stardew Valley](https://stardewvalleywiki.com/Bundles) ◦: se entregan cosas, se arregla un cuarto y ese arreglo cambia el mundo.
- **Qué resuelve:** los adornos están dibujados junto a los campos, pero no hacen nada, y las mejoras de la finca se compran en una lista lejos del mapa.
- **Cómo se vería:** cada lugar empieza descuidado y se toca para arreglarlo con algo que la fábrica ya produce. Al terminar cambia el dibujo, cuenta un recuerdo del abuelo y deja una ventaja pequeña:

| Lugar | Se arregla con | Ventaja posible | Recuerdo |
|---|---|---|---|
| Colmenas | Costales de cereza | El campo vecino da un poco más | «El abuelo las saludaba por el nombre» |
| Platanera | Abono | Sombra: menos roya al lado | «Aquí se escondía a dormir» |
| Huerta | Abono | La gente cercana coge más rápido | «El secreto del sancocho» |
| Gallinero | Cisco, para la cama | Abono de regalo cada tanto | «La gallina mandaba más que él» |

- **Esfuerzo: mediano.** `mapa.adornos` ya tiene lugar y tamaño, y `efecto()` ya aplica mejoras. Faltan estado por lugar, entrega, dibujos y guardado. Empezaría **solo con las colmenas y la platanera**.
- **Riesgos:** que se convierta en otra cadena de producción. La regla: se arregla **una vez**, no pide mantenimiento y no agrega piezas al menú. El juego libre del Valle no tiene los mismos campos; habría que revisarlo.

## Las que siguen

| # | Idea | Viene de | Qué resuelve y cómo se vería | Esfuerzo | Riesgo | ¿Es nueva? |
|---:|---|---|---|---|---|---|
| 6 | **Mientras no estabas** | [Builderment](https://justuseapp.com/en/app/1558592038/builderment/reviews) ◦, donde lo piden | Las otras fincas se detienen al salir. El compadre las cuida y, al volver, cuenta en una frase qué se vendió, con un tope | Mediano | Regalar plata y dañar el ritmo; que se sienta como juego de esperar | Ya planeado para otras fincas ([05](05-mvp-y-tecnica.md)); lo nuevo es el resumen y el tope |
| 7 | **Mañas del abuelo** | [Recetas alternativas de Satisfactory](https://satisfactory.wiki.gg/wiki/Hard_Drive) ✔ | El árbol termina igual para todos. Una página del cuaderno ofrece dos mañas y se escoge una: «Fermento largo» demora más y paga mejor; «A la carrera», al revés. La otra queda para después | Mediano | Que una siempre sea mejor; explicar bien el cambio | Amplía el cuaderno ya planeado |
| 8 | **El cuaderno de cuentas** | [Factorio](https://factorio.com/blog/post/fff-408) ✔ | El contador dice cuánto sale por minuto, no si sube o baja. Una curva corta por producto, con lo que se hace y lo que se gasta | Pequeño a mediano | Llenar de gráficas una pantalla pequeña | Sí |
| 9 | **El mercado se cansa** | [Offworld Trading Company](https://www.designer-notes.com/otc-designer-notes-2-free-markets/) ✔, donde el precio único volvió el mercado parte del juego | Conviene vender siempre lo mismo. Si un comprador recibe mucho de un café, paga algo menos por un rato y se recupera solo | Mediano | Castigar al que automatizó bien. La Federación debe seguir fija | El precio variable ya está planeado; lo nuevo es que responda a lo que vendes |
| 10 | **Cosecha y traviesa** | Las temporadas de Stardew Valley | Todo el año es igual. Llega la cosecha, avisada: más café maduro, vienen recolectores y se prueba si la fábrica aguanta | Grande | Que la línea quede sobrada el resto del tiempo; las fuentes [se contradicen en el calendario](https://cenicafe.org/es/publications/cartilla_19_recoleccion_de_cafe.pdf) ◦ | Amplía las temporadas ya planeadas |
| 11 | **Pasar el plano** | [Mindustry](https://steamah.com/mindustry-schematic-usage-guide/) ◦ | Un código para mandar tu beneficio por WhatsApp | Pequeño, después de la 3 | Validar lo que se pega; copiar en vez de pensar | Sí |
| 12 | **El reto de la vereda** | [Mini Motorways](https://dinopoloclub.com/2023/05/04/buckle-up-for-new-daily-challenges-with-the-extra-for-experts-update/) ◦ | Una finca corta con una regla rara: «sin divisores», «solo Geisha». Sirve al que ya terminó | Mediano | Hacerlo antes de que la historia esté completa | Sí |

**Sonido:** ya está en el plan (hito 6) y no compite con esta lista. Vale la pena adelantar tres sonidos: el costal que cae, la despulpadora y el Willys que llega. No encontré una fuente sólida para medir cuánto aporta; es criterio propio.

## Las que descarto

| Idea | De dónde | Por qué no |
|---|---|---|
| Energía, agua o combustible | Factorio, Satisfactory | Ya se probó y se quitó: sumaba piezas, no diversión |
| Recolectora, drones o robots que cosechen | Factorio, Dyson Sphere Program | Se coge solo a mano; ese es el encanto |
| Ataques y defensa | Factorio, Mindustry | Rompen el tono. Emergence señala el [combate mediocre](https://leafwing-studios.github.io/Emergence/high-level/genre-analysis.html) ✔ como problema común del género |
| Bandas de dos carriles | Factorio | Ya se probó y complicaba el juego |
| Circuitos y lógica | Factorio, shapez | Mucha complejidad en pantalla pequeña; el filtro y el gancho rápido cubren lo necesario |
| Esperas largas, energía para jugar, anuncios o moneda paga | Muchos juegos de celular | Va contra «es tuyo». En Coffee Inc 2 elogian [justo que no los tenga](https://thegamicle.com/2026/06/26/coffee-inc-2-review-the-best-business-simulation-game-on-apple-arcade/) ✔ |
| Encargos con reloj y castigo, por ahora | Hay Day, Against the Storm | Agobian mientras se aprende. Pueden llegar con los contratos de exportación |
| Oficina, nómina y juntas | Coffee Inc 2 | La reseña dice que manejar personal y oficinas [se vuelve pesado](https://thegamicle.com/2026/06/26/coffee-inc-2-review-the-best-business-simulation-game-on-apple-arcade/) ✔. No es una finca |
| Triturar sobrantes por cupones | [Satisfactory](https://satisfactory.wiki.gg/wiki/AWESOME_Shop) ◦ | La Federación ya compra todo, y «nada se bota» se cumple mejor con el abono |
| Caminar con un personaje y hablar con cada vecino | Stardew Valley, Cafetalero | Es otro juego. Los encargos traen a la gente sin cambiar la vista |
| Multijugador | Factorio, Mindustry | Pide servidores y rehacer el guardado; pasar planos da parte del gusto |

## Qué decidir
1. ~~¿Se empieza por las ideas 1 y 2?~~ Hechas el 28 de diciembre de 2026.
2. **¿Calcar se abre desde el Cauca o desde el principio?** Recomiendo el Cauca.
3. **¿Los encargos llegan antes que la historia?** Recomiendo que sí: prueban personajes y tono con poco texto.

## Límites de esta investigación
- Se leyeron completas pocas páginas; de la de Satisfactory, solo una parte. Varias bloquearon la lectura, entre ellas las reseñas de celular, TV Tropes y la wiki de Stardew Valley.
- No se jugaron los juegos ni se probó Tintorio en un celular para esto.
- Los esfuerzos salen de leer el código, no de un prototipo. Los nombres, frases y ventajas son ejemplos.
