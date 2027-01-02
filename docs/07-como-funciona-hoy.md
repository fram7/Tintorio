# 07 · Cómo funciona hoy

Lo que **ya está construido y se puede jugar**. Los documentos 01 a 04 y el 06 son el diseño completo, con ideas que todavía no existen; si algo no coincide, manda este. Todas las cifras son valores de juego y viven en `src/data/`.

## La escuelita
Antes del Valle, el abuelo pregunta «¿Te enseño a jugar?». Quien dice que sí aprende en el terreno de verdad del Valle (`src/data/escuela.ts`, `src/ui/escuela.ts`), con 20 lecciones de una sola instrucción: sembrar, Recibo, casa, ver coger, despulpadora, tanque, lavadora y sus brazos, ensacadora, banda, girar, despacho, ver vender y quitar. El menú tiene una sola pieza, el sitio brilla y solo ahí se puede poner, así que nada sale mal. Todo va por cuenta del abuelo.

Al final pregunta: **Seguir con esta finca** (queda como partida del Valle, con lo construido, lo vendido y las metas que ya cumplió) o **Empezar de nuevo**. Si se salta a la mitad, lo armado también se puede dejar y el menú sigue mostrando la pieza que falta. Si se cierra el juego, se retoma en la misma lección. La banda queda donde después cabe justo la marquesina. Se repite desde Ajustes («La escuelita») solo para practicar: nunca toca un Valle ya empezado.

Ya en el Valle, la primera línea también se guía: el menú resalta la pieza que sigue, su sitio brilla en el mapa y, si se toca ahí, cae justo ahí (`src/sim/linea.ts`). Mientras el café crece, la meta dice qué ir poniendo o que solo falta esperar. Termina con la primera venta.

### Las clases de cafés especiales
Honey, natural, anaeróbico y cofermentado tienen cada uno una clase corta (`src/data/clases.ts`), en un terreno de práctica con el cafetal, el Recibo y la casa ya puestos. Quien juega pone las máquinas y el abuelo pone los brazos; termina al vender el primer costal. Nada se guarda ni toca la finca.
- **Invitación:** al desbloquear ese café, una sola vez. Después quedan en Ajustes y en Mejoras, dentro de cada café ya desbloqueado.
- **Al final se adelanta** el secado y casi todo el costal, para no esperar varios minutos; la clase lo dice.
- No recogen datos de juego.

## La partida en un minuto
1. Toca la tierra arada junto a la casa y siembra Castillo. El primer campo pequeño es gratis.
2. Pon un **Recibo** cerca y una **Casa**: salen 2 personas a coger lo maduro y lo pesan en el Recibo.
3. Con brazos, el café pasa por la **despulpadora**, el **tanque**, la **lavadora** y la **ensacadora**, y el costal llega al **Despacho**, que paga.
4. Con las monedas se construye, se mejora cada pieza, se avanza en el árbol y se arregla la finca.

En la historia, el panel «Metas» guía ese camino y dice cuánto falta para pasar a la otra finca. El menú resalta la pieza que pide la meta, y Mejoras se abre en lo que hay que desbloquear para cumplirla. El aviso de orgullo espera a que se cierren la ficha y el árbol.

## Modo historia
Cuatro fincas, en orden (`src/data/niveles.ts`). Cada una empieza sin nada construido, con más plata y con lo aprendido en las anteriores. Al cumplir las metas se abre la siguiente, y las otras quedan guardadas como se dejaron (`pachorio-historia-…`). Mientras se juega en una, las otras siguen trabajando: al volver se ponen al día, hasta una hora, sin que la roya avance.

| | 1. Valle del Cauca | 2. Cauca | 3. Huila | 4. Sierra Nevada |
|---|---|---|---|---|
| Mapa | 64 × 64, 2 cafetales | 128 × 96 | 96 × 160 | 128 × 128, 14 cafetales |
| Su terreno | Plano, río Cauca y quebrada | Altiplano rojizo partido por cañones | Valle largo entre cordilleras | Del mar a la nieve, con terrazas y ríos |
| La cerca | Guadua | Tabla encalada | Cerca viva y alambre | Muro de piedra; boyas en el mar |
| Cafetales, en promedio | 34 matas | 72 | 90 | 125 |
| Mejorar piezas | No se puede | Hasta el nivel 2 | Hasta el nivel 3 | Hasta el nivel 3 |
| Mejoras de la casa | No hay | 1 nivel, solo mecánico y fama | 2 niveles | Todas |
| Monedas al llegar | 85 | 250 | 800 | 2.000 |
| Comprarla cuesta | Te la da el abuelo | 200 | 2.000 | 10.000 |
| Se aprende | Bodega, cruces, puente, divisor, abono, secado | Caturra, gancho, garrucha, exportación, *honey* | Selección, camas, natural, biorreactor, SL28 | Tienda, cofermentado, Geisha, tostado, marca propia |
| Metas | Despulpar, fermentar, lavar, 3 costales de húmedo, El Samán, un puente, 4 trabajadores, 8 kg de abono, 3 de seco | 4 costales de verde, mejorar una máquina, una mejora de la casa en el Taller, 8 de Caturra, cafetal al otro lado de un cañón con garrucha, 3 de *honey* | 3 de supremo, 8 de anaeróbico, 8 de SL28 | Sembrar Geisha, 4 pacas de tostado, 3 costales de cofermentado, 1 paca de Geisha tostado, 4 pacas de 250 g con marca propia, 4 costales de Geisha anaeróbico |
| Duración con las metas anteriores, a 1× | 65 min | 95 min | 106 min | 111 min |

- **En el Valle la plata inicial solo alcanza para el cafetal pequeño**, que es gratis. El Samán cuesta 150: 110 del terreno y 40 de semilla. Las 85 monedas quedan libres: toda la primera línea, hasta el café lavado, se arma con piezas gratis.
- **El Beneficio (despulpadora, tanque y lavadora) viene de entrada.** Antes se compraba y tocaba quitar lo armado para rehacerlo. A quien ya lo había comprado se le devuelven las 90 monedas y conserva su orgullo.
- **La primera ensacadora trae 25 kg de café lavado** que dejó el abuelo (`REGALO_LAVADO`): la primera venta llega a los 5 minutos a 1×, y no a los 8.
- Lo que se aprende en otra finca no se muestra, ni en el menú ni en el árbol. En gris queda solo lo que se puede desbloquear ahí.
- El Valle se completa en unos 65 minutos a 1×; lo comprueba `tests/historia.test.ts`, que lo juega desde cero. Las otras duraciones salen de un jugador automático: una persona puede tardar más o menos.

## Mapa, pruebas y empezar de cero
- **Mapa de Colombia** (botón Mapa): las cuatro fincas en su sitio. Al tocar una se ve cuánto gana y cuánto lleva trabajando sola, y desde ahí se viaja (`src/ui/colombia.ts`).
- **Modo de pruebas** (botón Ajustes): plata sin fin y todas las fincas abiertas. Guarda aparte, así que la historia no cambia. Los topes de mejora de cada finca siguen iguales.
- **Finca ya armada:** en el modo de pruebas, Ajustes puede cambiar la finca por una de muestra que cumple todas sus metas (`src/data/muestras.ts`; lo comprueba `tests/muestra.test.ts`).
- **Borrar todas las fincas**, también en Ajustes. Al rehacer los mapas el 29 de diciembre de 2026 se borraron una vez las partidas de antes (`EDICION` en `src/save/fincas.ts`).

## Terreno que manda
- **El agua** se cruza con **puente**: se desbloquea después de Cruces (90) y cuesta 12 por casilla. Ya desbloqueado, se arma solo al arrastrar una banda sobre el agua.
- **El camino** lo cruza la banda a ras, sin puente, al precio normal. Lo demás no va encima. Donde el camino ya tiene su puente, la banda pasa por ahí: es la vuelta larga mientras no se tenga el propio.
- **Barrancos:** no dejan construir ni pasar a la gente. Solo los cruza la **garrucha** (40 cada torre y 2 por casilla de cable), que lleva 30 por minuto por el aire (60 y 120 al mejorarla) hasta 24 casillas por cable. Cada cable va en línea recta, pero una torre puede pasarle el café a otra hacia un lado: al arrastrar en diagonal se arma la L con una torre en la esquina, y al arrastrar desde una torre de llegada el cable sigue. A una torre de paso también se le arrima café con una banda por detrás. La subterránea no pasa bajo agua ni barranco.
- **La gente no cruza agua ni barrancos:** un cafetal del otro lado pide su propio Recibo y su Casa. La ficha del Recibo dice a cuáles no llegan.
- **Pozos:** tanque y canal de lavado van un 50 % más rápido a 7 casillas o menos.
- El río del Valle es café a propósito: el Cauca baja cargado de sedimento. La quebrada baja clara.

## Selección y tueste
- **Zaranda:** 1.ª pasada, verde a excelso; 2.ª pasada, excelso a supremo (doble selección). Lo descartado sale como **pasilla**.
- **Mesa de escogida:** el *honey*, el natural y el anaeróbico se escogen a mano y salen **selectos** (600, 1.075 y 1.575 el costal). También pasa excelso a supremo. Al mejorarla se sientan 2, 3 y 4 personas.
- **Pasilla:** son los granos partidos o con defecto.
- **Tostador:** supremo, *honey* selecto, natural selecto, anaeróbico selecto y verde cofermentado a **café tostado**. La pasilla se tuesta como café corriente, el del tinto de pueblo.
- **El tostado va en bolsa, con su propia máquina** (`empacadora` y `dosificadora` en `src/data/catalogo.ts`). La ensacadora ya no lo recibe. Las dos van con un producto a la vez, como la ensacadora, y tienen tres versiones.

| | Empacadora de kilo | Empacadora de 250 g |
|---|---|---|
| Se aprende con | Tostado en la finca (2.000) | Marca propia (3.000), que pide Tostado |
| Cuesta | 250 | 600 |
| Cada paca | 20 bolsas de un kilo, 20 kg | 40 bolsas de 250 g, 10 kg |
| Velocidad sin mejorar | 100 kg/min | 30 kg/min: alcanza para un tostador |
| Paga | Lo de siempre | 30 % más por kilo |
| Café corriente | Sí | No |
| Versiones | Con báscula, canal inclinado, línea automática | Al vacío, de rollo, multicabezal |
| Subir de versión | 250 y 750; suma 5 y 10 % al pago | 600 y 1.800; suma lo mismo |

En **Producción** cada bolsa tiene su fila, en kilos por minuto y con el precio de la paca; desde que hay bolsa, la fila del tostado suelto deja de mostrar precio, para no contarlo dos veces.

En las partidas viejas, la ensacadora que estaba empacando tostado se convierte sola en la empacadora de kilo, con sus mejoras. Los nombres internos siguen siendo `caja…` (kilo) y `bolsa…` (250 g).

| Precio de la Federación, Castillo | Monedas |
|---|---:|
| Excelso, 35 kg | 475 |
| Supremo, 35 kg | 800 |
| Tostado en kilo, paca de 20 kg | 1.200 |
| Tostado en kilo de *honey*, cofermentado, natural y anaeróbico | 900, 1.300, 1.450 y 1.900 |
| Tostado de 250 g, paca de 10 kg | 780 |
| De 250 g: *honey*, cofermentado, natural y anaeróbico | 585, 845, 945 y 1.235 |
| Pasilla, 35 kg | 75 |
| Corriente en kilo, paca de 20 kg | 100 |

## La historia del abuelo
El abuelo te entrega la finca del Valle y te pide seguir con el legado. Pregunta tu nombre (se puede dejar vacío) y lo usa al hablarte.

- **Al llegar** a cada finca cuenta algo corto; se puede saltar. **Al cumplir una meta** comenta en un aviso que no para el juego. **Al completar la finca** felicita, y la siguiente queda **en venta**: se paga con las monedas de la finca en la que estés, desde el cartel, las metas o el mapa. Quien ya había abierto fincas las conserva sin pagar.
- **Final:** al completar la Sierra dice que ya es un emporio, y se puede seguir jugando.
- **Once máquinas se dibujan enteras en función del tiempo** (`src/render/maquinas/nuevas.js`). El mapa prepara una vez los cuadros de una vuelta por tipo y nivel, poco a poco, y las iguales los comparten (`src/render/tiras.ts`). Mientras se preparan se ven quietas.
- **El dibujo va a la velocidad real:** una máquina se mueve tanto más rápido como trabaja, por su nivel, el mecánico y el pozo (`rapidez` en `mundo.ts`).
- **También lee** la escuelita, las clases, la invitación a cada clase y lo que dice al cumplir una meta (`src/abuelo/frases/`). El nombre del archivo sale de las letras de la frase (`vozDeFrase` en `src/voz.ts`): si cambia un texto se queda callado, y una prueba avisa que hay que regrabarlo. Los tips y las presentaciones de finca van solo escritos.
- **Lee sus cartas en voz alta** (`src/abuelo/`, una grabación por carta). La voz no dice el nombre de quien juega, que solo sale escrito. Mientras habla, la música baja. En la carta está «Callar» u «Oír»: si se calla, las siguientes tampoco suenan hasta pedirlo. Sigue el control de «Sonidos»: bajito, habla bajito; apagado, no habla ni sale el botón. En la primera carta hay que tocar algo antes: el navegador no deja sonar sin un toque.
- **Para volver a leerlo o cambiar el nombre:** Ajustes → Volver a oír al abuelo.
- Los textos están en `src/data/historia.ts` y en `dice`, dentro de cada meta de `src/data/niveles.ts`; el dibujo, en `src/ui/abuelo.ts`. Ningún texto supone el género de quien juega.

## Guía del café
Junto al título sale la versión, y la pestaña **Novedades** (`guia.html#novedades`) cuenta lo que trajo cada una (`src/data/novedades.ts`). Se abre dentro del juego, con el botón Guía, o directo en `guia.html`. **Crece con la historia:** en el Valle solo muestra lo del Valle, y los botones de arriba dejan volver a mirar las fincas anteriores. **Rutas** compara cada proceso con 100 kg de cereza: por dónde pasa, cuánto queda, cuánto demora y cuánto paga según variedad, comprador y nivel de las máquinas (los botones «Máquinas»); la ensacadora es la última parada. **Piezas y niveles** muestra cada pieza en sus tres niveles. **La casa** muestra tamaños, colores, adornos, mascotas, mejoras de adentro y cómo se gana el orgullo. Lee las mismas recetas, precios y dibujos del juego (`src/guia/guia.ts`), así que no hay que actualizarla a mano.

## Unir líneas
No hay pieza de unión: una banda que termina contra el costado de otra se une y se turnan. El divisor solo reparte: parejo, o llenando primero la salida que se escoja en su ficha (`primero`, contada desde el frente; en el mapa, una flecha amarilla). Lo que no quepa ahí va por las otras. En el filtro la prioridad es entre los dos lados, para lo que no sigue derecho.

## Planos y copiar
- **Plano** (el lápiz del menú, o `P`): se dibuja la fábrica sin gastar, incluso con piezas por desbloquear. *Construir* pone lo que alcance, en el orden en que se dibujó, y sigue solo a medida que entra la plata o se desbloquea lo que falta. Se puede pausar, borrar y deshacer, y se guarda con la partida (`src/sim/planos.ts`).
- **Copiar** (en la ficha de una pieza, o `Cmd C`): deja otra igual en la mano, con su giro, su filtro, su comprador y su nivel.
- **Velocidad:** 1×, 3× y 10×. La de 10× es para pruebas.

## Borradores, mover y copiar en grupo
- **Sin plata queda en borrador:** lo que no alcanza se dibuja en azul y espera a que lo compren. Deshacer una compra lo deja otra vez dibujado.
- **Pestaña Planos** (a la derecha, junto a Deshacer; muestra cuántos borradores hay):

| Herramienta | Tecla | Qué hace |
|---|---|---|
| Comprar todo | `Enter` | Compra lo que alcance, en el orden en que se dibujó, y dice cuánto falta |
| Comprar uno | `B` | Compra el borrador que se toque, o todos por los que se arrastre |
| Copiar | `C`, `Cmd C` | Copia un pedazo y lo pone las veces que se quiera, con el mismo nivel: cuesta la pieza más sus mejoras |
| Reubicar | | Pasa un pedazo a otro sitio con sus mejoras y lo que lleva, sin costo |
| Cortar | `Cmd X` | Quita un pedazo, devuelve la plata y lo deja en la mano |
| Subir nivel | | Sube un nivel las piezas y borradores que marques; a las puestas las cobra normal |
| Bajar nivel | | Baja un nivel las piezas y borradores que marques; a las puestas les devuelve la plata |
| Dibujar | `P` | Todo lo que se ponga queda en borrador, aunque haya plata. Con `Shift` hundido pasa lo mismo sin entrar al modo |
| Automático | | Los borradores se compran solos apenas alcance (`Planos.activo`). Viene apagado |
| Borrar todo | | Borra los borradores |

- **La mano y Pegar:** al copiar o cortar un pedazo, queda pegado al cursor y el siguiente clic en el mapa lo pega. Mientras lo llevas, el mismo botón de Copiar o Cortar pasa a decir **Pegar**; al soltarlo vuelve a su nombre.
- **Subir y bajar nivel:** arrastrando un rectángulo sobre piezas y borradores, a cada pista de las piezas que queden adentro le sube o le baja un nivel, hasta el tope de la finca. Los borradores cambian su costo; las piezas puestas cobran la mejora o devuelven lo que costó ese nivel. Se deshace como un solo paso.

- **Reubicar una sola pieza** (ficha o `V`): igual, sin costo. Las bocas subterráneas solo se mueven dentro de un pedazo.
- **Vaciar** (ficha de bandas y brazos): bota lo que llevan encima sin quitar la pieza, o toda la línea. Deshacer lo devuelve.
- **Vender abono:** la ensacadora empaca 40 kg en un bulto. Solo lo compra la Federación: 15 el corriente y 30 el premium.
- **Las iguales / Toda la línea:** sube de una vez todas las piezas del mismo tipo que van en el mismo nivel; en las bandas, solo las unidas entre sí.
- **Cuánto falta:** Mejoras y «Comprar todo» estiman los minutos con lo vendido en los últimos 5 (`mundo.demora`).
- **Girar e invertir garruchas, puentes y subterráneas** son dos botones de la ficha. «Girar» (o `R`) sale en la última torre de un cable y cambia hacia dónde entrega: al frente, derecha o izquierda (`girarPar`). «Invertir» sale en todas las puntas y voltea el sentido completo, con lo que lleva (`invertirPar`). Si hay otra torre esperando en la misma línea, no se deja, para no unir cables sin pagarlos.
- **El Cauca, el Huila y la Sierra no repiten el tutorial:** sus metas van directo a lo nuevo de cada finca (`exporta`, `mejora`, `casa`, `caturra`, `garrucha`, `honey`; `supremo`, `bio`, `sl28`; `geisha`, `tostado`, `cofer`, `geishaTostado`, `marca`, `oro`). Ya no están las de sembrar, poner el Recibo ni armar la línea. **Puente y garrucha** solo cumplen su meta cuando algo cruza (`cruzo`, `src/data/niveles.ts`): quien probó instaló la garrucha y nunca la usó. Todas las metas llevan `clave`; las viejas se migran al abrir la partida (`METAS_VIEJAS` en `src/save/partida.ts`) y lo que se quitó pasa a regalo, para no perder orgullo.
- **Tips del abuelo** (`src/sim/tips.ts`): quien probó no lee ayudas, así que salen cuando pasa el problema, una vez por visita, en una frase, y brillan el sitio y la pieza. El más nuevo es el del **brazo que no sirve** (`src/sim/destinos.ts`): si nada de lo que sale de una pieza le sirve a la siguiente, o el comprador no lo compra, dice adónde va. Sale a los 8 segundos, o al tercer intento de quien pone y quita. Los otros dos: brazo que tranca la banda (gancho filtro) y roya (abono).
- **Las mejoras de la casa** dicen primero qué ganas, en una frase completa (`ver`, `src/data/finca.ts`), y después el nombre y el cuento. Quien probó vio «Todos pagan +5 %», no lo entendió y lo ignoró.
- **El abono** era un hueco: quien probó no supo que se vende ni cómo ponérselo a las matas, y esperaba que la gente lo cargara. Ahora la meta «Abona un cafetal» viene después de «Haz abono»; en las dos brilla dónde va la pieza que sigue cuando se puede saber (`loDelAbono`, `src/sim/linea.ts`), y las fichas de la compostera y del cafetal dicen que lo lleva un brazo y cuánto pagan por el que sobre.
- **Brazos al revés:** era lo que más enredaba a quien empieza. `malPuesto` (`src/sim/mundo.ts`) sabe cuándo un brazo claramente mira al lado equivocado: compara lo que produce una pieza con lo que recibe la otra. Con eso:
  - Al poner una máquina, los brazos que la esperaban al lado se voltean solos (`acomodarBrazos`), menos los que se giraron a mano y lo que se pega copiado.
  - Al que quede al revés le sale un botón amarillo encima, y se acomoda con un solo toque o clic. También los ganchos.
  - Si ya se giró a mano, se respeta y se puede seguir girando por los cuatro lados aunque el aviso siga; no vuelve solo a la dirección que el juego prefiere.
  - Al poner, tocar o girar un brazo salen los letreros «Agarra» y «Suelta».
  - El tutorial lo practica dos veces, con el mismo botón.
- **Girar:** en el computador, doble clic; un clic abre la ficha. En el celular, el primer toque abre la ficha y los siguientes giran. Con una pieza en la mano, un toque gira. Al soltar una pieza suelta (brazo, máquina, casa…) se cierra el modo de construir y la pieza queda puesta; un toque más abre su ficha (para escoger el doblez del brazo o ver lo que lleva). «Listo» queda para las trazas (bandas, puentes, garruchas y subterráneas). Sostener una pieza puesta abre su ficha aunque se esté construyendo, y mover el mapa cierra la ficha abierta. Acostado, Mejoras, Ajustes, Controles y las fichas caben sin deslizarse.
- **El lindero:** el mapa se corre por los cuatro lados lo que tapan los menús, hasta ver la cerca completa. Afuera sigue la tierra del vecino, más oscura, donde no se construye. Donde pasa el camino hay un portón.

### Velocidad de bandas y brazos
Cada nivel dobla y cambia la cara de la pieza: palo, pintada y dorada (`paso` en `PISTAS`).

| Pieza | Nivel 1 | Nivel 2 | Nivel 3 | Precio de cada mejora |
|---|---:|---:|---:|---:|
| Banda | 30/min | 60/min | 120/min | 1 y 3 por casilla |
| Puente | 30/min | 60/min | 120/min | 12 y 36 por casilla |
| Subterránea | 30/min | 60/min | 120/min | 4 y 12 por boca |
| Garrucha | 30/min | 60/min | 120/min | 20 y 60 por torre |
| Brazo | 30/min | 60/min | 120/min | 4 y 12 |
| Brazo largo | 30/min | 60/min | 120/min | 6 y 18 |
| Gancho filtro | 30/min | 60/min | 120/min | 15 y 45 |
| Gancho filtro largo | 30/min | 60/min | 120/min | 18 y 54 |

Un brazo mueve lo mismo que la banda de su nivel. El gancho va igual que un brazo: su gracia es escoger qué lleva. El borde de la boca subterránea toma el color de su nivel: café, verde o amarillo.

El filtro manda el producto escogido por la salida que se le diga (`aparta`, contada desde el frente; en el mapa, la flecha amarilla) y lo demás por las otras, parejo o llenando primero una (`primero`).

La subterránea llega más lejos en cada nivel: 6, 8 y 10 casillas de boca a boca (`alcanceDe`). Al trazar una banda por encima de otra línea atravesada o de un edificio, el trazo pone solo las dos bocas, en el nivel que necesiten para llegar (`src/trazo.ts`); si no hay cómo, queda como antes. En la primera y la última casilla del trazo no cruza: se une. Al poner una boca suelta, la vista previa ya muestra si será entrada o salida (`bocaPara` en `mundo.ts`): la segunda se ve girada antes de ponerla.

La garrucha cobra el cable por distancia (`CABLE`): lo paga la torre que lo tiende (`hilo`) y vuelve al quitar cualquiera de las dos puntas. Si el trazo pasa de 24 casillas, pone torres por el camino, lo más lejos que se pueda y en suelo firme. Las torres de antes conservan lo que costaron.

El divisor y el filtro van siempre a 240/min. Banda, puente, subterránea y garrucha hacen una sola línea (`esTramo`): «Toda la línea» las sube juntas y suma lo que cuesta cada una. Con «Esta», las dos bocas de una subterránea suben juntas, y también todas las torres de un mismo cable. Las garruchas de partidas viejas quedaron regaladas en el nivel 2, que es la velocidad que tenían (`cables` en la partida). Los puentes y subterráneas de partidas viejas quedaron regalados en el nivel más alto que permite su finca (`tramos` en la partida). Ya no hay banda rápida aparte: es la banda en su nivel 3. Las que había quedaron así, con lo que costaron. Lo construido antes de este cambio quedó en el nivel 2, que es la velocidad que tenía (`pasos` en la partida). Medido en el Valle con una sola línea: 88 minutos sin tocar los brazos y 69 subiendo cuatro, que cuestan 16 monedas.

## Controles en computador
- **Trackpad:** dos dedos mueven el mapa y pellizcar acerca o aleja. La rueda de un ratón sigue acercando; `esTrackpad` (`src/controles.ts`) los distingue por `wheelDelta`. En Safari no siempre se pueden distinguir: ahí la rueda podría mover el mapa, y `Cmd` + rueda siempre acerca.
- **Mac:** `Cmd C` copia lo señalado, `Borrar` lo quita, y Control + clic (o clic con dos dedos) es clic derecho.
- **Teclas:** `Q` y `E` cambian de pestaña del menú, `H` abre los controles, `+` y `-` acercan y alejan, `0` vuelve a la casa, `M` abre Mejoras y `F` pone pantalla completa. La lista entera está en el botón «Controles» (`src/data/controles.ts`): con ratón muestra teclas; con los dedos, gestos.

## Menú y ventanas
- **Pestañas:** Conectar va de primero por ser lo más usado, aunque la finca abre en Campo; su icono es un enchufe. Campo, Lavado, Honey, Natural, Cofer y Vender siguen el camino del café, con las máquinas en orden; Conectar tiene lo que lleva el café, y la bodega va en Campo con la casa y la compostera; Planos, los borradores. Honey y Natural muestran solo Camas africanas si ya las tienes; mientras tanto, Marquesina. Natural junta natural y anaeróbico con el Biorreactor de primero, en gris hasta investigarlo; Cofer tiene su pestaña con icono de naranja. En Vender va primero la Ensacadora y luego el Despacho, y Trilladora, Zaranda y Escogida viven en sus procesos (Lavado, Honey, Natural y Cofer). Una máquina que sirve en varios caminos sale en varios. Todo está en `src/data/menu.ts`.
- **Ventanas:** Mejoras (al tocar la plata), Mapa, Guía, Controles y Ajustes tienen cada una su botón. En el celular están en ☰.
- **Reportar:** en Ajustes, «Reportar un bug o sugerencia» abre un formulario que envía el texto a `/api/reporte` (`src/servidor/reporte.js`, copiada a `publico/_worker.js` al publicar). La función de Cloudflare crea el issue en GitHub con el token `GITHUB_TOKEN` guardado como secreto; quien juega no necesita cuenta de GitHub ni sale del juego. El issue es público y no lleva el nombre de la persona ni el de la finca. Si el token falta, el formulario dice que no se pudo enviar.
- **Mientras carga:** al cambiar de finca, entrar a la escuelita o a una clase, recargar o poner al día una finca que estuvo sola, cubre la pantalla un panel crema con un pocillo de tinto y su humo animado (`#cargando` en `index.html`, `src/ui/cargando.ts`). El HTML lo trae puesto, así que se ve antes de que cargue el juego; se quita cuando ya hay un cuadro dibujado debajo y respeta `prefers-reduced-motion`.
- **Escoger producto:** el selector de filtros, ganchos, bodega y empaque va por familias.

## Sonido
Los 40 efectos (`src/sonidos/`) y las cinco canciones (`src/canciones/`) se hicieron con ElevenLabs y Francisco los escogió oyéndolos. Las canciones rotan, con tres segundos de silencio entre una y otra (`src/musica.ts`): pasillo, cumbia, bambuco, porro y paseo vallenato. Cada una se baja cuando le toca; en Ajustes se ve cuál suena y se pasa a otra. Las gallinas, las vacas y los peces contestan al tocarlos. Empieza después del primer toque, se calla si la pestaña no está a la vista, y el volumen de música y de sonidos se cambia en Ajustes.

## Regiones y campos
- **Mapas libres** (`src/data/libre.ts`, `src/sim/libre.ts`, `src/ui/libre.ts`): **se abren al completar las cuatro fincas** (`libreAbierto`); antes, «Mapa» muestra cuántas van, y un enlace compartido avisa y espera. Los que ya estaban creados se siguen abriendo. En «Mapa» se crea uno escogiendo región, tamaño (64, 96 o 128 de lado; 4, 8 o 14 cafetales), tecnología (desde cero, a medio camino o todo), plata (normal o sin fin) y semilla. Se guardan solos y caben doce (`pachorio-libre-1` a `12`), con Guardar, Abrir, Cerrar, Copia, Compartir y Borrar. Cerrado, un mapa libre no avanza; «Cerrar» vuelve a la última finca de la historia.
  - El código lo dice todo: `H22N-CAFETO` es Huila, mediano, a medio camino, plata normal y semilla CAFETO. Con el mismo código sale el mismo mapa, casilla por casilla. **El generador no se cambia**: si cambia, los mapas compartidos y los guardados dejan de coincidir. `tests/libre.test.ts` guarda una huella de cada región para avisar.
  - Cada mapa trae siempre los sitios históricos de su región (`SITIOS`), y al tocarlos cuentan qué son.
  - Se comparte con el enlace `?mapa=CÓDIGO`. Quien lo abre escoge si lo juega; sus fincas no cambian. La semilla no se manda a las estadísticas.
- La historia usa cuatro mapas propios. Dos fincas de versiones viejas se conservan para quien ya las jugó: Huila (160 × 160, `pachorio-partida-huila`) y el Valle con lotes (128 × 128, `pachorio-partida`). Se viaja desde «Mapa».
- En un campo cada casilla es una mata: brote, joven, flor, verde, pintona y madura. La semilla se paga por mata; el primer campo pequeño de Castillo es gratis, para que nadie quede sin salida.
- En el Valle del juego libre no hay campos: se ponen lotes de 3 × 3. Los 3 primeros son gratis; después, Castillo cuesta 9, Caturra 36, SL28 90 y Geisha 180.
- Al lado de cada campo hay casa, platanera, almácigo, estanque de tilapia, huerta, potrero, gallinero o colmenas. Por ahora solo ambientan: no producen.

## La gente
- **Solo se cosecha a mano**, en las dos regiones: los brazos sacan la cereza del Recibo, no de las matas. En cada casa viven 2 personas, que se pueden subir a 4, y trabajan para el Recibo más cercano. Sin casa, el Recibo avisa que no tiene gente.
- **El Recibo escoge qué cereza recibe** (`recibe` en `Recibo`): cuando tiene dos o más variedades cerca, en su ficha salen chips para cortar Todas, Castillo, Caturra, SL28 o Geisha. Lo escogido se guarda con la partida y se deshace; si ninguna de las escogidas queda cerca, vuelve a cortar lo que haya. Si no hay dos variedades cerca, el control no aparece y todo sigue igual.
- Cogen solo lo maduro. Cargan 12 kg, sin mezclar variedades, y vuelven a pesar.
- Una persona coge unos 20 kg por minuto con el café cerca: más o menos **1 por cada 30 matas** sin abono. Con abono o si el campo queda lejos se necesitan más.
- La ficha del campo dice cuántas tiene cerca y cuántas pide.
- Quien no tiene puesto en ningún Recibo espera frente a su casa (`mundo.enCasa`), hasta cuatro a la vista.
- La pesa del Recibo muestra los kilos que hay: corre por el brazo, da la vuelta al reloj o sale en la pantalla, según el nivel.

## El cultivo
Al tocar un campo, o un lote en el Valle, se escoge qué sembrar. Los cafés bloqueados o que no alcanzan salen en gris; los bloqueados llevan al árbol. **Las variedades no son piezas del menú.**
- **Cambiar** cobra o devuelve la diferencia de semilla. **Reiniciar** (solo en campos) no cuesta: matas nuevas y sin roya. **Arrancar** devuelve la semilla.
- La ficha muestra matas maduras, rendimiento, lo que vale en cereza, kilos cogidos, recolectores, roya y abono.

### Variedades
| Variedad | Rinde | Paga | Roya | Semilla por mata |
|---|---:|---:|---|---:|
| Castillo | 100 % | 1 vez | Resiste | 1 |
| Caturra | 95 % | 1,3 veces | Le da | 4 |
| SL28 | 65 % | 2,4 veces | Le da | 10 |
| Geisha | 40 % | 4 veces | Le da | 20 |

En la historia cada finca trae la suya: Castillo en el Valle, Caturra en el Cauca, SL28 en el Huila y Geisha en la Sierra.

Cada grano lleva su variedad (`cereza_geisha`); las recetas se generan una por variedad, así que nunca se mezclan. Un filtro puede dejar pasar todo lo de una variedad.

### Qué abono recibe cada una
| Variedad | Recibe |
|---|---|
| Castillo y Caturra | Abono o abono premium; gasta primero el premium |
| SL28 | Solo abono premium |
| Geisha | Abono premium **y** fertilizante, los dos a la vez: con uno solo no hace nada |

El fertilizante se compra en la Tienda en nivel 3 (10 por kilo) y llega con un brazo, como el abono. Sin abonar, SL28 y Geisha siguen dando café, pero les da roya. La regla está en `VARIEDADES` (`abonos`, `juntos`) y `abonar`.

### La roya
- Le da a Caturra, SL28 y Geisha, nunca a Castillo ni a matas recién sembradas.
- Con el abono que recibe se cura sola y no vuelve mientras dure. Fumigar la borra de una vez por unas monedas, según el tamaño del campo.
- Era más fuerte (4 minutos y 70 %) y se suavizó porque se sentía agresiva.

## Procesos
| Proceso | Ruta | Secado (10 kg de baba o 20 de cereza) | A favor | En contra |
|---|---|---:|---|---|
| Lavado | Despulpadora, tanque, lavadora, marquesina | 60 s | Seca rápido y deja pulpa | Pide más máquinas |
| *Honey* | Despulpadora de honey, marquesina o camas africanas | 90 s (63 s en camas) | Paga más, no lava y deja menos pulpa | Ocupa más marquesinas |
| Natural | Cereza entera a la marquesina | 120 s | Paga 2,5 veces el lavado; sin despulpar | El más lento, sin pulpa y con más cisco |
| Natural anaeróbico | Biorreactor 90 s y camas africanas (o secadora) | 84 s | El que mejor paga | Pide biorreactor y camas |
| Cofermentado | Cofermentador con fruta de la Tienda y secadora | 45 s | Un café sencillo con más sabor: rápido y de pocas máquinas | Hay que pagar la fruta; vale menos que el anaeróbico |

La marquesina reconoce el proceso por lo que recibe. *Honey* y natural se desbloquean con monedas; antes de eso no se los recibe. Las **camas africanas** secan honey y natural un 30 % más rápido que la marquesina y reciben la cereza del biorreactor, que la marquesina no recibe; más adelante también la seca la secadora.

La **despulpadora de honey** (80 monedas, se aprende con Proceso *honey* en el Cauca) recibe 4 kg de cereza y saca 3 kg de baba de honey y solo 1 kg de pulpa; la despulpadora normal sigue sacando 2 y 2 para el lavado. La baba de honey se seca en la marquesina o en las camas (15 kg de baba de honey dan 5 de honey seco, el mismo rendimiento de antes: 25 kg de honey seco por cada 100 de cereza, pero la mitad de pulpa). Las líneas viejas de *honey*, que secaban la baba normal en la marquesina o en las camas, siguen funcionando al abrir una partida de antes de la 0.9.0 (`heredadas` en `Mundo` y `src/save/partida.ts`).

**Cofermentado sencillo.** El cofermentador recibe una sola fruta a la vez y la muestra en la olla; cambia a otra cuando no le alcanza para una tanda más y lleva 10 segundos sin recibirla (el resto se bota). Sin fruta sale un aviso. La fruta (naranja, maracuyá o lulo) se escoge tocando el cofermentador o la Tienda. Tenía además flotador y choque térmico, y pagaba más que todos; se simplificó y abarató porque en la vida real suele hacerse con café corriente. **La variedad casi no se paga** (`PAGA_COFER`): Caturra +4 %, SL28 +8 % y Geisha +12 %, y ningún comprador la premia ni la castiga; la fruta la tapa.

La **pulpa** y el **cisco** van juntos a la compostera para el abono premium. **La ficha de cada edificio** muestra depósitos: a la izquierda lo que entra, en el centro la eficiencia y a la derecha lo que sale. Verde es lo que hay, amarillo casi lleno, rojo lo que tiene parado al edificio y punteado lo que le falta. Está en `src/ui/depositos.ts`.

**Si cualquiera de las salidas de una máquina se llena, la máquina para**, también con pulpa, cisco o pasilla; la ficha y el aviso dicen cuál. Solo mientras no se tengan ni la Bodega ni el Abono (al empezar) la pulpa se bota sola. El cisco también se composta sin pulpa (10 kg dan 2 de abono), para las fincas que solo hacen natural.

## Transporte y empaque
- Las bandas tienen **un solo carril**. Se probaron dos, como en Factorio, y se quitaron porque complicaban el juego.
- Al poner una banda sobre otra de distinto tipo se cambia sin perder la carga ni la dirección.
- Todo edificio que guarda algo muestra cuánto tiene: azul lo que espera ser usado; verde, amarillo y rojo lo que espera salir.
- Un costal es una sola pieza: 40 kg de cereza o pergamino húmedo, 20 de seco o 35 de café verde, medio saco de exportación, para que la plata llegue seguido. La bodega cuenta kilos, no piezas.
- **El empaque se paga:** cada costal vale según cómo se empacó, no según la ensacadora que haya al venderlo. Si hay mezclados, se paga el promedio. Se suma a lo que mejora el transporte.
- **Una bodega, un producto.** Se queda con lo primero que llega y su letrero muestra el icono; vacía, el letrero queda en blanco. Para cambiar se toca «Vaciar» o se escoge otro producto.
- **Lista de productos.** Cerrada muestra lo fijado con el pin y lo nuevo (marcado hasta abrir la lista, o tres minutos). Sin pines, el juego escoge la cereza y los tres mejor pagos de lo que está saliendo. Abierta están todos, con el icono de quien compra; un clic en uno dice cuánto va y qué ofrece cada comprador. Los pines se guardan en cada finca (`fijados`, `vistos`).
- **Ficha del Despacho.** Una tabla: columna por comprador, fila por producto (icono), el mejor precio en verde. Tocar una columna le vende a ese; tocar un icono dice qué es y quién lo paga mejor (`tablaPrecios`).
- **Dónde toma y suelta un brazo.** En cualquier pieza que mueva café: banda, puente, divisor, filtro, las dos bocas de una subterránea y las torres de garrucha. De un túnel o un cable solo toma lo que está en esa casilla. El brazo se orienta solo por la boca: saca de la salida y lleva a la entrada; no al revés.
- **Los brazos doblan** (`dobla`, `entregaDe`, `doblar`). Los cuatro toman por detrás y entregan derecho, a la izquierda o a la derecha; se escoge en su ficha, en «Entrega». Cuesta y rinde igual que derecho. Al ponerlo sale derecho; si adelante no hay nada y al lado hay una máquina, bodega, banda o Despacho que reciba, se dobla solo (`sugerir`). Girar, copiar, los borradores y cambiar un brazo por otro conservan el doblez. Se hizo así, y no como un edificio en L, para no llenar el menú.
- **Gancho filtro largo** (`ganchoLargo`). Lleva solo lo escogido y alcanza a dos casillas. Se aprende junto con el gancho filtro.
- **Brazo «Solo lo que sobre».** En la ficha de cualquier brazo se escoge si saca siempre o solo cuando está llena la pieza de donde toma (`exceso`, `rebosa`). Sirve para vender el abono que el campo ya no recibe. En el mapa lleva un canasto amarillo; se copia y se guarda con la pieza.
- **Puestos del Recibo.** Cada persona va al Recibo más cercano que tenga puesto; si no hay en ninguno, se queda en la casa (`sinPuesto`) y sale un aviso. Los números salen de medir: con 2 por Recibo los robots terminan las cuatro fincas en el mismo tiempo que sin límite, y las fincas terminadas usaban entre 3 y 8. Los recibos de partidas viejas quedaron regalados en el nivel que necesitaban (`puestos` en la partida).
- **Una ensacadora, un producto a la vez.** Se queda con lo primero que llega y lo muestra en su letrero, o se escoge en su ficha. Si nadie lo escogió y pasan 10 segundos sin que llegue más, cambia a lo nuevo y guarda el resto para cuando vuelva; así no se tranca al pasar de cereza a pergamino. Si le llegan cafés mezclados, avisa que hace falta otra (`ESPERA_CAMBIO`, `empacaDe`).

## Monedas y desbloqueos
En el juego libre se empieza con 60 monedas (la herencia); en la historia, con lo que dice cada finca. Siempre está lo mínimo: semilla, recibo, casa, banda, brazo, ensacadora y despacho. Las demás piezas se ven en gris en el menú. **El menú solo muestra lo que cuesta construir**; lo que cuesta desbloquear se ve en el árbol de Mejoras, que se abre al tocar una pieza gris. Al vender costales se ganan monedas.

**Poner cuesta, quitar devuelve todo.** Cada pieza guarda lo que costó (`pagado`) y lo que se le metió en mejoras (`invertido`); al quitarla vuelve el 100 %, igual que la semilla al arrancar un campo. No se devuelven los desbloqueos ni la fumigada. Las primeras son gratis (`GRATIS`), para que siempre se pueda armar una línea que venda: 25 bandas, 6 brazos, recibo, casa, ensacadora, despacho, una despulpadora, un tanque y una lavadora. **Después del Valle** solo son gratis el recibo, la casa, 3 brazos, la ensacadora y el despacho (`GRATIS_LUEGO`). Del segundo despacho en adelante cuestan 400. Los costos están en `COSTO`.
| Pieza | Monedas | Pieza | Monedas |
|---|---:|---|---:|
| Banda | 1 | Despulpadora, tanque, lavadora | 20 |
| Despulpadora de honey | 80 | | |
| Subterránea | 4 | Camas africanas | 80 |
| Divisor, filtro | 5 | Biorreactor | 250 |
| Brazo | 4 | Trilladora | 60 |
| Brazo largo | 6 | Compostera | 20 |
| Gancho filtro | 15 | Ensacadora | 15 |
| Gancho filtro largo | 18 | | |
| Recibo | 30 | Bodega | 15 |
| Casa | 40 | Despacho, desde el segundo | 400 |
| Puente | 12 | Marquesina | 25 |
| Garrucha | 40 cada torre y 2 por casilla | Zaranda | 150 |
| Tienda | 80 | Mesa de escogida | 200 |
| Cofermentador | 400 | Tostador | 400 |
| Secadora | 500 | Empacadora de kilo | 250 |
| | | Empacadora de 250 g | 600 |

**Mejorar una pieza:** al tocarla se abre su ficha con lo que se le puede subir (`PISTAS`).

| Pieza | Mejora | Niveles | Monedas |
|---|---|---|---|
| Casa | Recolectores | 2, 3, 4 | 20, 30 |
| Recibo | Puestos: cuánta gente le cabe | 2, 4, 6 | 30, 70 |
| Recibo | Rapidez al coger | 100, 150, 225 % | 40, 110 |
| Recibo | Alcance | 10, 14, 18 casillas | 30, 70 |
| Bodega | Rancho, bodega y bodegón | 1.000, 2.000, 4.000 kg | 30, 90 |
| Ensacadora | Bolsa de papel, costal de fique y empaque al vacío | 100, 150, 200 %; el costal paga +0, +5 y +10 % | 60, 400 |
| Máquinas | Velocidad | 100, 150, 200 % | 1 y 3 veces su costo |
| Despacho | Transporte: Willys, camión de Servientrega y avión de Avianca Cargo | 4, 8 y 12 costales; paga +0, +6 y +12 % | 120, 1.200 |

## Árbol de mejoras
Se abre con el botón **Mejoras** o al tocar una pieza gris. Al llegar desde una pieza, su mejora salta y se marca en rojo todo lo que falta comprar antes. Está en `src/data/mejoras.ts`.

| Mejora | Monedas | Pide | Abre |
|---|---:|---|---|
| Bodega | 30 | – | Bodega |
| Cruces | 60 | – | Subterránea y brazo largo |
| Puente | 90 | Cruces | Puente |
| Divisor y filtro | 150 | – | Divisor y filtro |
| Caturra | 300 | – | Semilla de Caturra |
| Gancho filtro | 250 | Divisor y filtro | Gancho, corto y largo |
| Abono | 130 | – | Compostera |
| Secado | 180 | – | Marquesina |
| SL28 | 1.200 | Caturra | Semilla de SL28 |
| Geisha | 2.500 | SL28 | Semilla de Geisha |
| Café de exportación | 450 | Secado | Trilladora |
| *Honey* | 1.600 | Café de exportación | Despulpadora de honey y proceso *honey* |
| Camas africanas | 1.500 | *Honey* | Camas |
| Natural | 2.500 | *Honey* | Proceso natural |
| Biorreactor | 4.000 | Natural | Natural anaeróbico |
| Garrucha | 300 | Puente | Garrucha |
| Selección | 1.000 | Café de exportación | Zaranda y mesa de escogida |
| Tienda | 500 | Abono | Tienda |
| Cofermentado | 3.500 | Tienda y Natural | Cofermentador y secadora |
| Tostado | 2.000 | Selección | Tostador y empacadora de kilo |
| Marca propia | 3.000 | Tostado | Empacadora de 250 g |

## La Tienda
Compra sola, 20 kg por pedido. Es una sola tienda con tres niveles, y cada nivel es una cadena (`CADENAS` en `src/data/catalogo.ts`): llega más rápido y suma productos (`nivel` en `INSUMOS`). No hay descuentos. Los nombres y logos se usan por convenio con las tres empresas.

| Nivel | Suma (monedas por kilo) | Demora | Cuesta subir |
|---|---|---:|---:|
| D1 | Naranja (2) y abono (3) | 30 s | |
| Olímpica | Maracuyá (4) y abono premium (8) | 20 s | 80 |
| Carulla | Lulo (5) y fertilizante (10) | 12 s | 240 |

El premium también sale gratis en la compostera, con pulpa y cisco. El letrero de la Tienda muestra lo que está comprando. Al abrir una partida anterior, la tienda que pedía algo de una cadena mejor queda en ese nivel sin costo.

## La casa y la finca
Al estrenar una finca nueva, el juego le pone al azar un título de los 58 aprobados en `src/data/nombres-fincas.json` («Finca…» o «Hacienda…»), sin repetir entre las fincas guardadas ni los nombres ya usados en ese navegador. La del abuelo en el Valle, en modo historia, nace con el nombre fijo «La finca del abuelo»; en modo libre también recibe uno al azar. Las fincas viejas que tenían el nombre genérico reciben uno al abrirse. El nombre se cambia con el lápiz que tiene al lado, arriba a la izquierda (en computador) o al abrir la casa; si se escribe un nombre de la lista, queda apartado para el sorteo. Tocando la casa principal en el mapa se ven sus cifras (Afuera) y se compran mejoras para toda la finca (adentro, desde el Cauca). En el Valle todavía no hay mejoras, así que no se muestran los cuartos. Están en `src/data/finca.ts`, son permanentes y no se devuelven.

| Mejora (`FINCA`) | Niveles, con sus nombres | Efecto | Monedas |
|---|---|---|---|
| Almuerzo | Sancocho con presa, asado huilense, lechona los viernes | Cogen +15, +30, +50 % y sale +4, +8, +12 % más café | 300, 1.200, 3.500 |
| Descanso | Radio con carrilera, hamacas en el corredor, la siesta sagrada | Caminan +30, +70, +120 % | 100, 350, 1.000 |
| Canastos | Coco más grande, correa acolchada, faja del abuelo | Cargan 16, 20, 24 kg y sale +2, +5, +8 % más café | 200, 700, 2.000 |
| Cuartel (`camarotes`) | Camarotes, que vengan los primos | +1, +2 personas por casa | 200, 600 |
| Cultivo (`luna`) | Sembrar en menguante, visita del agrónomo, hablarles a las matas | El café da +10, +20, +30 % | 500, 2.000, 6.000 |
| Roya (`sombra`) | Sombrío de guamo, sábila en la puerta, promesa a San Isidro | Avanza −25, −50, −75 % | 250, 900, 2.500 |
| Máquinas (`mecanico`) | Alambre y cinta, un primo que sabe, repuestos originales | Van +10, +20, +30 % | 200, 700, 2.000 |
| Buen nombre (`fama`) | Tinto para el que llegue, cancha de tejo, reinado del café, concurso de taza, subasta en el exterior | Todos pagan +5, +10, +15, +22, +30 % | 600, 1.800, 5.000, 12.000, 30.000 |

## Leer la finca de un vistazo
- **Tocar una pieza** abre su ficha; el giro está explicado en «Borradores, mover y copiar en grupo». Filtro, gancho, bodega y las máquinas de empacar abren además su selector de producto. En gancho y filtro salen primero, con su nombre, los productos que pasan por ahí; el resto está en «Ver los demás productos».
- **El nivel va junto al nombre en la ficha** (Zaranda, Nivel 1), en todo lo que se mejora. El del Recibo es el de su dibujo: el mayor entre puestos y rapidez. En el Valle no sale, porque allá nada se mejora.
- **Eficiencia:** recibos, máquinas y despachos miden su último minuto (`src/sim/uso.ts`). La luz es verde si trabajan el 90 % o más, amarilla si les falta café y roja si están trancados porque no les sacan lo que producen. La ficha dice el porcentaje y la causa.
- **Los edificios evolucionan:** cada mejora cambia su dibujo. La casa de trabajadores pasa a teja y a dos pisos; las máquinas, a plateado y dorado. La casa principal crece al ampliarla (ver «La casa principal»).

## La casa principal

Se abre tocándola en el mapa. Cada finca tiene la suya. Los datos están en `src/data/casa.ts`, los dibujos en `src/render/casona.ts` y la pantalla en `src/ui/casa.ts`. Mientras se está adentro la finca sigue produciendo.

**Por dentro, con monedas.** Solo hay mejoras que cambian la finca, y solo se compran ahí. Los cuartos se abren al ampliar la casa (`TAMANO_DE`), y en la fila salen con candado los que todavía faltan. Cada finca muestra solo los que puede tener (`topeFinca`): en el Cauca, el Taller y la Sala; desde el Huila, todos. Un cuarto donde ya se había comprado algo queda abierto.

| Cuarto | Se abre con | Mejoras que aparecen ahí |
|---|---|---|
| Cocina | Ranchito, al llegar | Almuerzo |
| Corredor | Casa de familia | Descanso y canastos |
| Taller | Casa de familia | Mecánico |
| Sala | Casa grande | Fama |
| Alcoba | Casa grande | Camarotes y luna |
| Patio | Casona | Sombra |

**Las mascotas.** El perro pasa por todos los cuartos abiertos, sale al patio y a la finca, y llega a donde uno esté. El gato vive afuera, en el patio y en la finca, y nunca entra. Al tocarlos contestan «¡Guau!» y «Miau».

**Por fuera, con orgullo.** No cambia la producción: es para lucirla. Se amplía, se pinta y se decora.

| Tamaño | Orgullo | Hasta dónde llega |
|---|---|---|
| Ranchito | viene con la finca | |
| Casa de familia | 20 | Valle |
| Casa grande | 40 | Cauca |
| Casona | 70 | Huila |
| Casona con mirador | 120 | Sierra |

- **El orgullo** se gana una sola vez por cada logro de la finca: cumplir una meta, desbloquear algo que se aprende ahí y llegar a 5, 20, 60, 140, 280 y 600 costales o pacas vendidos. Cada finca lleva el suyo. En todas alcanza para comprar todo lo de afuera (`hitosDe`).
- **Nada se tapa:** cada cosa tiene un sitio donde cabe aunque esté todo comprado. Al soltar una sobre otra queda en el sitio libre más cercano (`sitioLibre`). `tests/casa.test.ts` lo revisa en las cuatro fincas, también moviendo todo al azar.
- **Las cosas se mueven** arrastrándolas o con las flechas, y se pueden guardar y sacar sin pagar.
- **Banderas de departamento:** cada finca vende solo la suya: Valle 15, Cauca 25, Huila 40 y Magdalena 45 (la Sierra del juego queda ahí). No pasa de una finca a otra.
- **Mascotas:** en cada finca se estrena una, y es lo más caro que llega a su patio: Despertador, el gallo (25, Valle); Terca, la mula (45, Cauca); Tinto, el gato (70, Huila), y Tocayo, el perro (90, Sierra). Las de fincas anteriores también se consiguen. La mula se sienta cuando la tocan. Caminan solas por el patio y por la finca, no ocupan sitio y saludan al tocarlas (`MASCOTAS`, `src/render/paseo.ts`). Quien ya tenía el perro lo conserva y no se le cobra la diferencia.
- **Cuartos vivos:** el fuego y el vapor se mueven solos. Lo que viene con la casa y lo que se compra responde al tocarlo, con su sonido y una frase. En `casona.ts`, `V(...)` marca lo fijo y `q(...)` las partes que se mueven; en `src/ui/cuartos.ts`, `HACE` dice qué hace cada una. Las ventanas, las luces y el televisor siguen como los dejaron hasta recargar.
- **Adornos que responden:** al tocarlos en la finca o dentro de la casa, una matera se quiebra y la reponen, el naranjo suelta sus naranjas, a la fuente le cae una moneda, el farol se prende o se apaga y el Yipao pita (`jugar` y `PatioVivo`, `src/ui/adornos.ts`). La fuente siempre bota agua y las banderas ondean. Nada de esto se guarda en la partida. En la finca, los demás adornos y la casa abren la casa; adentro, para mover un adorno hay que arrastrarlo.
- **El piso** mejora solo al ampliar la casa.
- **Partidas anteriores:** lo que se había comprado con monedas para decorar se devuelve, y lo de afuera queda regalado (`traerCasa`).
- **Arquitectura:** en el Valle y el Cauca, casa cafetera de teja con corredor y chambrana; en el Huila, tapia o bahareque con columnas gruesas y alas alrededor del patio, y techo de paja al comienzo; en la Sierra, madera y zinc sobre pilotes con quiosco de palma. Los pilotes, el quiosco y los colores de la Sierra son interpretación nuestra.

## A quién se le vende
Cada despacho tiene su comprador (`COMPRADORES`), que se cambia al tocarlo. Los precios son del juego.

| Comprador | Qué compra | Paga | Se interesa |
|---|---|---|---|
| La Federación | Todo | Precio fijo. La mejor para el pergamino húmedo y la única que compra abono | Siempre |
| Starbucks (`intermediario`) | Solo cereza, pasilla y tostado corriente | +35 % cereza, +40 % pasilla y corriente | Siempre |
| Café Pergamino (`tostadora`) | Solo café verde, sin el cofermentado | +10 a +25 %, y 10 % más por Caturra y Geisha, 20 % por SL28 | 3 costales de verde vendidos |
| Exportador | Pergamino seco, café verde y tostado, en viaje completo | +20 % seco y cofermentado; +15 a +50 % en lo demás; 30 % más por Geisha, 15 % por SL28, 15 % menos por Castillo | 15 costales de verde vendidos |

Los nombres internos de los compradores no cambiaron, para no dañar las partidas guardadas. Al abrir una partida anterior, un Despacho que recibía algo que su comprador ya no quiere pasa al exportador o a la Federación.

**Marcas.** Los dibujos y logos están en `src/render/marcas/` y son de cada empresa: no se publican sin su permiso.

- **Local del comprador:** sale en la ficha del Despacho, en el aviso de comprador nuevo y en la guía. En el mapa, cada Despacho lleva el logo de su comprador en el mismo lado del patio en los tres transportes (el frente y la derecha del vehículo, siempre derecho); en Servientrega y Avianca se quitó un adorno del piso para hacerle sitio (`LETRERO` y `PATIO` en `src/render/vista.ts` y `src/render/marcas/arte.js`).
- **Nequi:** se asoma cuando un viaje paga al menos 25 % más que el último récord avisado (`mundo.mejorVenta`). No regala plata. En computador llega por la izquierda, en el espacio del menú; en celular, por el centro de abajo. Los avisos van espaciados al menos **un minuto de reloj** (`CADA_AVISO`): a 3× o 10× no se adelantan, y lo que dura en pantalla tampoco cambia.
- **Rappi:** cada 6 minutos de reloj (no de juego; a 3× o 10× no se adelanta) llega una moto a la casa y espera 40 segundos. Al tocarla paga lo que se vende en 20 segundos, mínimo 5 (`mundo.cobrarDomicilio`). No llega si no hay ventas.
- **Ajustes:** arriba quedan Sonido, Avisos, Tus fincas y Ayuda; «Aprender», «Pruebas» y «Empezar de cero» se despliegan con un toque y empiezan cerrados. Dentro de Aprender, la escuelita, cada clase desbloqueada, el abuelo y la presentación llevan su dibujo y color. Todo cabe sin deslizarse en computador, celular y acostado (`enAjustes`). El aviso de Nequi y la moto de Rappi se apagan por separado (`src/ui/visitas.ts`).
- **La nevera:** un solo tarro de Axion, que se destapa: guarda fríjoles con arroz.
- **En la casa:** la cámara se acerca a lo que se toca: nevera, congelador, alacena, mesa de la cocina, olla, mecedora, televisor y mesa del patio. Cada producto es un dibujo de `PROD` en `src/render/marcas/arte.js`.

**Precio base de la Federación, en Castillo.** Caturra paga 1,3 veces, SL28 2,4 y Geisha 4:

| Costal | Monedas |
|---|---:|
| Cereza, 40 kg | 20 |
| Pergamino húmedo, 40 kg | 70 |
| Pergamino seco, 20 kg | 100 |
| Café verde, 35 kg | 300 |
| Verde honey, 35 kg | 425 |
| Verde natural, 35 kg | 750 |
| Verde cofermentado, 35 kg | 950 |
| Verde anaeróbico, 35 kg | 1.100 |

Los despachos se ponen donde se quiera.

Cada proceso le saca más plata a la misma cereza que el anterior; el cofermentado, ya pagada la fruta, queda entre el *honey* y el anaeróbico. Las cuentas y las mediciones están en [08 · Balanceo](08-balanceo.md).

## Guardado y partidas viejas
La partida se guarda sola en el navegador cada 10 segundos y al salir (`src/save/partida.ts`). `?linea` y `?carga` no la tocan. Al abrir una partida de cuando había agua y energía, esas piezas se quitan y se devuelven las 60 monedas de la mejora. Una recolectora vieja se vuelve recibo, cada recibo recibe una casa y lo ya construido queda valiendo su costo. Las partidas anteriores a la 0.9.0 conservan las recetas viejas de *honey* con baba normal para que sus líneas sigan secando; las fincas nuevas usan la despulpadora de honey. Al empezar de nuevo se borra solo la finca de esa región.

### Copia de la partida
En Ajustes, «Guardar una copia» descarga un archivo con todas las fincas y el avance de la historia. «Traer una copia» lo revisa completo, dice qué trae y pide confirmar antes de reemplazar. Lo que había queda aparte y se puede recuperar con «Volver a lo de antes» (`src/save/respaldo.ts`). Si una partida no abre, el juego lo dice y no la borra.

## Lo que frena la finca
Bajo los botones de velocidad aparece un aviso cuando algo lleva rato mal: una máquina llena, un Recibo sin gente, un cafetal que nadie cosecha, roya o un brazo suelto. Muestra máximo tres, espera 45 segundos antes de avisar de lo recién construido y señala la última pieza trancada, no las que esperan detrás. Al tocar una frase el mapa va hasta allá (`src/sim/avisos.ts`).

## Se probó y se quitó
No volver a proponerlo sin que cambie la razón.

| Idea | Por qué salió |
|---|---|
| Bandas de doble carril | Complicaban el juego |
| Agua y energía: ruedas, postes, bombas y tuberías | Sumaban piezas, no diversión |
| Recolectora automática y brazos que arrancan café | En Colombia se coge a mano, y ese es el encanto |
| Entrada fija para vender | Es mejor poner el despacho donde convenga |
| Precio de desbloqueo sobre las piezas del menú | Se confundía con el de construir |
| Variedades como piezas del menú | Se escogen mejor tocando el cultivo |
| Flotador y choque térmico | Complicaban el cofermentado; en partidas viejas vuelven en plata |
| Subir el sueldo | Se cambió por mejoras con más gracia |

## Todavía no existe
Otros personajes, ponerle nombre a la mascota, la etiqueta diseñada por quien juega, precio variable, contratos, reputación, laboratorio, lluvia, broca, puntaje de taza y otras regiones. La platanera, las gallinas, las colmenas y la tilapia solo ambientan.

## Máquinas que evolucionan
Cada nivel de velocidad de estas máquinas y de los brazos es otra pieza, no la misma con un borde. Se dibujan en `src/render/maquinas/` (doce en `nuevas.js`; las demás, un archivo por máquina, con lo que gira, lo que va y viene —`mueve`, con movimientos comunes en `moviles.js`— y lo que brilla mientras trabaja) y los nombres de sus niveles están en `ETAPAS`.

| Máquina | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| Brazo (azul), largo (rojo) y ganchos filtro, corto y largo (morado) | Palo amarrado sobre un tronco | Celosía de hierro atornillada | Robot con codo y pistón |
| Compostera | Un cajón de guadua | Dos cajones de guadua | De ladrillo, con techo |
| Despulpadora | A mano | Con motor y correa | De acero, dos tambores |
| Despulpadora de honey | A mano | Con motor | Módulo de acero |
| Tanque | Una tina | Dos tinas | Cono de acero con agitador |
| Lavadora | Pala de palo | Rastrillo, canal de acero | Canal redondo con rastrillos que giran |
| Marquesina | De guadua, angosta | De teja, seis paseras | Invernadero con ventilador |
| Biorreactor | Caneca con válvula de aire | Tres canecas | Dos tanques de acero |
| Camas africanas | Una cama | Dos camas | Tres camas |
| Cofermentador | Caneca | Con embudo y termómetro | Dosificador, sondas y pantalla |
| Trilladora | De volante | Con motor | Con ventilador |
| Zaranda | Colgada | Vibratoria | Tres mallas, una por tamaño |
| Tostador | Manual, sobre estufa | De tambor, con bandeja | Clásico, con plato que revuelve |
| Empacadora de kilo | Tolva con báscula | Canal inclinado | Línea automática |
| Empacadora de 250 g | Selladora al vacío | De rollo | Multicabezal con balanzas |
| Secadora mecánica | Estática, de leña | De gas, con caracol de aire | Rotativa, con horno |
| Ensacadora | Bolsa de papel, mesa de palo | Costal de fique con cosedora | Banda y prensa al vacío |
| Mesa de escogida | Tablón, dos personas | Mesa con lámparas, tres | Banda con luz, cuatro |
| Recibo | Romana colgada de guadua | Báscula de hierro con reloj | Pesa digital |

Varios de los niveles altos son licencia del juego: no todos se confirmaron en fincas reales, así que la guía no los presenta como dato.
