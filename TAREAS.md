# Tareas de Tintorio

## Dónde vamos
**Al terminar cada sesión, actualiza esta parte.** Es lo que lee la siguiente IA para no empezar de cero.

*1 de enero de 2027*

| | |
|---|---|
| Publicado en tintorio.pages.dev | **0.9.2**, con el menú por procesos (Conectar con enchufe, Natural con Biorreactor de primero, Cofer con naranja y Vender con Ensacadora primero), el filtro de variedades del Recibo, Subir y Bajar nivel en Planos y el botón Pegar; incluye todo lo de 0.9.1 |
| En GitHub | **0.9.2**, con etiqueta `v0.9.2` |
| En la carpeta | Sin cambios pendientes; publicar incluye página, commit, etiqueta y push a GitHub |

**Qué trae la 0.9.2 (publicada):** el menú por procesos y su orden; el Recibo con chips para escoger qué variedades corta; Subir y Bajar nivel en Planos aplicando a piezas puestas (cobra o devuelve normal) y borradores, con deshacer; y el botón activo de Copiar o Cortar que pasa a decir Pegar mientras llevas un pedazo en la mano.

**Qué trae la 0.8.1:** música y sonidos nuevos, hechos con ElevenLabs; el abuelo lee sus cartas con la voz de Lalo; dibujos que suenan en las novedades; los mapas libres se abren al completar las cuatro fincas; un solo tarro de Axion en la nevera, que se destapa; novedades con dibujos; las fincas nuevas estrenan nombre al azar de los 58 aprobados en `src/data/nombres-fincas.json`, sin repetir, y la del abuelo en el Valle nace fija como «La finca del abuelo». Está probada.

**Qué trae la 0.8.2:** clases aparte de honey, natural, anaeróbico y cofermentado, con invitación al desbloquear; el tip y el aviso del brazo que lleva el café adonde no lo reciben (quien probó no entendió el anaeróbico); el letrero del Despacho va en el mismo lado del patio en los tres transportes, el aviso de Nequi llega por la izquierda en computador, la llanta del Yipao va metida en su guardafango y Rappi pasa cada 6 minutos de reloj, no de juego.

**Qué trae la 0.9.0:** el barco del exportador es La Gaviota, con contenedores de diez navieras, con permiso confirmado (`gaviota` en `src/render/marcas/arte.js`); doce máquinas con dibujo nuevo de fotos reales (`src/render/maquinas/nuevas.js`, animadas con `src/render/tiras.ts`); la despulpadora de honey (80 monedas, se aprende en el Cauca con Proceso honey: 4 kg de cereza dan 3 de baba de honey y solo 1 de pulpa; las líneas viejas de honey siguen funcionando con recetas heredadas en las partidas de antes de la 0.9.0); Café Pergamino reemplaza a Differente Coffee (logo, local, emblema, aviso de Nequi y comprador; con permiso confirmado, y las 4 frases de las clases ya regrabadas); el dibujo de cada máquina va más rápido según su mejora; la guía anima las máquinas en Rutas del café, Piezas y niveles y Novedades; el abuelo habla en la escuelita, las clases y las metas; la moto de Rappi pita al tocarla; la subterránea muestra en la vista previa si la boca será entrada o salida (la segunda ya se ve girada antes de ponerla), el brazo se orienta por la boca para sacar de la salida y llevar a la entrada, toma de la subterránea aunque las bocas se hayan puesto una por una, el reactor y el cofermentado quedan arriba del natural en el árbol de Mejoras, suben los precios de honey y natural (desbloqueos y edificios), y el aviso de Nequi espera un minuto de reloj entre uno y otro.

**Agregado después a la 0.9.0, sin cambiarle el número:** «Quién lo hizo», en la guía, trae el retrato de Francisco (`src/guia/retrato.js`; al tocarlo se sube las gafas), cómo se hizo con Claude, un tablero con cifras medidas (`src/guia/cifras.ts`) y enlaces a GitHub e Instagram. La etiqueta `v0.9.0` quedó en el commit anterior.

**Qué trae la 0.9.1 (publicada):** mejoras de jugabilidad móvil, ventanas que caben acostadas, brazos girados a mano respetados, pantalla de carga con un tinto, metas del Cauca, Huila y Sierra directo a lo nuevo, Bodega en Campo y mejoras en grupo. El Reactor ahora pide Natural y queda después de Natural en el árbol, y el Cofermentado queda de último y pide Tienda y Natural (por historia). La guía estrena el resumen de la versión y el tablero de «Quién lo hizo» ya no muestra horas por día: deja tokens, modelos y versiones. En Ajustes se puede reportar un bug o sugerencia: una función de Cloudflare (`publico/_worker.js`) crea el issue en GitHub sin salir del juego ni pedir cuenta; el secreto `GITHUB_TOKEN` quedó cifrado en Cloudflare y se probó con el issue #1. Ajustes quedó rediseñado: lo importante arriba, Aprender con dibujos y color por clase, Pruebas y Empezar de cero plegables y todo sin deslizarse; el bicho de reportar es un grano de café con su raya y sin ojos.

**Forma nueva de trabajar (31 de diciembre de 2026):** quien habla con Francisco orquesta y los agentes hacen el trabajo; ver «Cómo se reparte el trabajo» en `AGENTS.md`. Ya trabajó el revisor; faltan por estrenar el constructor, el dibujante y todos en opencode. Si algo estorba, ajústalo.

**Esperando a Francisco**
- [?] Decidir los secados nuevos (honey, natural y anaeróbico; ver propuesta en `borradores/guia-honey.html`). Los precios de la 0.9.0 ya los aprobó.
- [x] Los dibujos de las otras doce máquinas y la despulpadora de honey ya pasaron al juego.
- [?] Mirar el borrador (`borradores/guia-honey.html`; capturas `guia-honey-pc.png` y `guia-honey-cel.png`) y confirmar: nueva despulpadora principal de volante grande con tarrito amarillo (rueda, cerezas y pulpa animadas), despulpadora de honey de tambor azul con embudo amarillo, biorreactor del natural con caneca azul, varias canecas azules abiertas con café en el nivel 2 y tanques pro de acero con sensores en el nivel 3, tostador nuevo en tres niveles (manual sobre estufa, tambor negro con manijas de madera y clásico negro con plato redondo), trilladora nueva en tres niveles vistos desde arriba inspirada en la de tolva cuadrada y malla perforada, zaranda nueva en tres niveles (colgada, vibratoria y de tres mallas), secadora nueva (estática, de gas y rotativa), ensacadora y empacadoras de kilo y de 250 g nuevas, segunda vuelta de dibujos en `borradores/maquinas-v2.js` (todos en grande en `borradores/hoja.html`), todo lo que ya tenía animación también se mueve en la guía de prueba, honey en marquesina o camas (el secado titila entre las dos, sin texto de tiempo), natural solo en camas y los tiempos de secado nuevos.
- [?] Ver y oír el video corregido (`video/tintorio-teaser-0.9.0.mp4`): con voces del abuelo y de Lina, edificios quietos y efectos nuevos.
- [?] Oír las frases nuevas del abuelo en la escuelita, las clases y las metas. Faltan por grabar las 4 presentaciones de finca (unos 270 créditos).
- [?] «Nu», que mencionó para las novedades: ¿es Nequi o el banco Nu? Si es Nequi y quiere sorpresa, quitar «Nequi te avisa» de la 0.8.0. Si es Nu, sería una marca nueva.
- [?] ¿Quiere una hoja con la imagen de cada marca, para mostrarla a las empresas?
- [?] Oír en el juego publicado la música, los sonidos y las cartas del abuelo, y decir si algo hay que repetir. Lo de la licencia del audio está en `PRIVADO.md`.
- [?] Que quien probó el anaeróbico juegue la 0.8.2 y cuente si ahora se entiende.
- [?] ¿Un tip del abuelo en el Valle: «Guarda para El Samán»?

## Qué sigue
Lo que falta, en orden. `[ ]` pendiente · `[~]` a medias · `[?]` espera una decisión.

- [ ] Que alguien que nunca ha jugado haga la escuelita y el Valle sin ayuda, y mirar dónde se enreda
- [ ] Probar en un celular de verdad, con el sonido puesto
- [ ] Mirar en PostHog cómo le va a la gente en el Huila y la Sierra
- [ ] Guiar el comienzo de la Sierra, como se hizo en Cauca y Huila
- [ ] Lo más preocupante del balance es la entrada: de 12 personas que abrieron el Valle, 4 vendieron y 1 lo terminó. Mirar los primeros 10 minutos
- [?] Balance del final: al terminar sobran unas 106.000 monedas en el Huila y 525.000 en la Sierra. Propuesto, sin aprobar: darle uso a esa plata y acortar las metas del Huila; no subir precios
- [ ] Balance abierto: precio del gancho filtro y *honey* tostado ([08](docs/08-balanceo.md))
- [~] Con el celular acostado, Mejoras, Ajustes y algunas fichas todavía se deslizan
- [ ] Girar otros edificios además del Despacho, si se siente necesario
- [?] Correo de contacto para los términos, y licencia del código

## Ideas, sin fecha
Están en [Ideas para después](docs/11-ideas-para-despues.md). No empezarlas sin que las pida.

## Hecho
Lo de cada versión está en `src/data/novedades.ts` y en el historial de git, con una etiqueta por versión publicada.
