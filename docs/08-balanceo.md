# 08 · Balanceo

## Reglas vigentes
Es lo que hay que respetar al mover un número. Más abajo está la historia de las mediciones, en orden: **ahí hay cifras que ya cambiaron**. Las de hoy están en `src/data/` y en [07](07-como-funciona-hoy.md).

### Qué se busca
| Regla | Medida |
|---|---|
| La primera venta llega pronto | Unos 5 minutos a 1×, nunca más de 8 (`tests/historia.test.ts`) |
| Cada finca dura un rato, no una tarde | Valle unos 65 min, Cauca 95, Huila 106 y Sierra 111, a 1× |
| No hay esperas largas sin nada que hacer | Lo más largo sin poder comprar: 19 min. Si un cambio lo sube, no sirve |
| Se llega a cada finca con lo justo | 85, 250, 800 y 2.000 monedas. **No debe alcanzar para un desbloqueo grande en el minuto 0**: ya pasó y se corrigió |
| Procesar más paga más | Cada paso, al menos 15 % más por kilo de cereza que el anterior (`tests/balanceo.test.ts`) |
| En el Valle vale la pena secar | 30 % más que vender húmedo |
| Mejorar compite con repetir | Doblar una máquina cuesta 4 veces su precio; ahorra espacio, brazos y bandas |
| Cada comprador es el mejor para algo | Ninguno gana en todo |
| La variedad se paga, menos en el cofermentado | Castillo 1, Caturra 1,3, SL28 2,4 y Geisha 4 veces. En el cofermentado, máximo +12 % |
| El mejor empaque sube el precio | +5 y +10 % por nivel; la bolsa de 250 g, 30 % más por kilo |
| La plata llega seguido | Costales pequeños: mejor cobrar el doble de veces que un golpe grande |
| Nadie se castiga por probar | Quitar devuelve el 100 % |

**De dónde sale la gracia:** el café más caro (Geisha) rinde menos y pide más cuidado; el proceso que más paga (anaeróbico) es más lento o pide más máquinas; el rápido y barato (cofermentado) paga menos que el anaeróbico. Un café nuevo debe tener un pero.

### Cómo cambiar un número
1. **Mide antes:** `npm run medir`. Da la ganancia de cada producto por kilo de cereza y el ingreso de cada finca de muestra.
2. Cambia **una cosa a la vez**, en `src/data/catalogo.ts`, `mejoras.ts`, `finca.ts` o `niveles.ts`.
3. Mide otra vez y corre `npm test`. Si una prueba de balance falla, pregúntate primero si la regla sigue siendo buena; no la aflojes para que pase.
4. Si abarata algo ya comprado, no hay que devolver: cada pieza guarda lo que costó.
5. Anota aquí qué cambió, por qué y el antes y después, y corrige las tablas de 07.
6. Prefiere cambiar precios a sumar mecánicas.

**Qué no dice la medición.** `npm run medir` mide fincas de muestra ya terminadas, no cuánto se demora alguien en llegar. Solo el Valle tiene un jugador automático completo, en `tests/historia.test.ts`; los que midieron Cauca, Huila y Sierra no se conservaron. Para volver a medir esas duraciones habría que escribirlos. Y ningún número dice si la espera aburre: para eso están la gente que prueba y [los datos de juego](12-publicar.md).

### Punto de partida (31 de diciembre de 2026, versión 0.8.1)
Ingreso por minuto de las fincas de muestra, una hora después de 30 minutos de arranque: Valle 25, Cauca 279, Huila 1.422 y Sierra 1.119. No comparan una región con otra, porque cada muestra tiene un tamaño distinto: sirven para comparar **la misma finca antes y después**.

Monedas por kilo de cereza Castillo con el mejor comprador, sin mejoras y ya pagada la fruta:

| Producto | | Producto | |
|---|---:|---|---:|
| Cereza | 0,68 | Cofermentado | 3,41 |
| Pergamino húmedo | 0,88 | Supremo | 3,86 |
| Pergamino seco | 1,50 | Anaeróbico | 5,01 |
| Verde | 1,77 | Tostado en kilo | 6,61 |
| *Honey* | 2,84 | Anaeróbico tostado, kilo | 8,72 |
| Natural | 3,35 | Anaeróbico tostado, 250 g | 11,34 |

### Metas directas a lo nuevo (31 de diciembre de 2026)
Francisco vio excesivo que el Cauca y el Huila abrieran repitiendo el tutorial del Valle. Se quitaron las metas de arranque y de crecimiento: en el Cauca quedan 6 de 11 (`exporta`, `mejora`, `casa`, `caturra`, `garrucha`, `honey`), en el Huila 3 de 10 (`supremo`, `bio`, `sl28`) y en la Sierra 6 de 8 (`geisha`, `tostado`, `cofer`, `geishaTostado`, `marca`, `oro`). Son las mismas metas de procesos nuevos que ya existían, con sus mismos totales. No cambian precios, recetas ni ingresos de las fincas de muestra. Para que la casa siga alcanzando con menos metas, cada meta que queda vale más (Cauca 32, Huila 119, Sierra 77) y el orgullo total de cada finca queda prácticamente igual al de antes (la diferencia es de 1 o 2 puntos). Las duraciones de la tabla de «Reglas vigentes» se midieron con las metas viejas: falta volver a medir Cauca, Huila y Sierra. Además, desde la 0.9.1 el Reactor pide primero Proceso natural y queda después de Natural en el árbol, porque la guía lo usa solo en las rutas de natural: el camino al Reactor en el Huila cuesta 2.500 monedas más. El Cofermentado queda de último en el árbol y pide Tienda y Natural: es una decisión de historia, no porque la receta use el biorreactor (la guía lo hace con cofermentador, secadora y fruta de la Tienda).

### Abierto
- **La entrada:** de 12 personas que abrieron el Valle, 4 vendieron y 1 lo terminó (31 de diciembre de 2026). Son pocas, pero es lo primero que hay que mirar.
- **Sobra plata al final:** unas 106.000 monedas en el Huila y 525.000 en la Sierra. Faltan cosas en qué gastar.
- **El precio del gancho filtro** (250 el desbloqueo) puede ser alto para lo poco que se entiende.
- **El *honey* tostado** gana un poco menos que el lavado tostado (6,20 contra 6,61), aunque en verde gana más. Falta decidir si se corrige.
- **Mejoras de la casa** que no se notaban al medir: almuerzo, canastos, cuartel y máquinas. Después se abarataron, y almuerzo y canastos ahora también dan un poco más de café; falta medirlas otra vez.

# Historia de las mediciones

Medido el 28 de diciembre de 2026 con la simulación real, no a ojo. Un bot juega cada finca desde cero, con la plata y los desbloqueos de la historia, y siempre con el mismo recorrido. Las cifras del juego viven en `src/data/`; las vigentes están en [07](07-como-funciona-hoy.md).

**En corto:** había productos y mejoras que no valía la pena comprar. Secar casi no pagaba más que vender húmedo, y el natural rendía menos que el *honey*, que se desbloquea antes. Se corrigieron con precios, sin mecánicas nuevas.

## Cómo se midió
- **Seis recorridos:** el Valle, el Cauca con y sin mejoras de la casa, y Huila en tres órdenes de compra. En Cauca y Huila se repitió cada uno diez veces con pequeños desfases, porque los costales caen de a uno y mueven el resultado varios minutos.
- **Todo a 1×.** El bot no se distrae ni se equivoca de lugar, pero tampoco optimiza. Una persona puede tardar más o menos.
- **Plata por kilo de cereza:** lo que paga un costal dividido por toda la cereza que gastó. Sirve para comparar procesos cuando el café es lo que falta.

## Lo que se encontró

### 1. Dos procesos no compensaban
Monedas por kg de cereza en Castillo, con el mejor comprador que se tenga:

| Se vende como | Antes | Después |
|---|---:|---:|
| Cereza | 0,50 | 0,68 |
| Pergamino húmedo | 0,94 | 0,94 |
| Pergamino seco | **1,00** | 1,25 |
| Verde lavado | 1,77 | 1,77 |
| Verde *honey* | 2,85 | 2,85 |
| Verde natural | **2,68** | 3,35 |
| Verde anaeróbico | 5,01 | 5,01 |

- **Seco:** en el Valle pagaba apenas 7 % más que venderle húmedo al intermediario, después de gastar 250 en el Secado. Ahora paga 33 % más.
- **Natural:** costaba 2.000 y rendía menos que el *honey*. Ahora rinde 18 % más, aunque sigue siendo el más lento y sin pulpa para abono.

### 2. Mejorar salía peor que repetir
- Tener 4 personas costaba 125 agrandando una casa y 80 con dos casas. Ahora cuesta 90 agrandándola: el pequeño recargo es por ahorrar espacio.
- Doblar una máquina costaba 7 veces su precio, y poner otra igual, 1 vez. Ahora cuesta 4 veces, y ahorra espacio, brazos y bandas.
- Las camas costaban 16,8 monedas por kg/min de natural y la marquesina 10. Ahora cuestan 12,6 y siguen siendo obligatorias para el anaeróbico.

### 3. Ritmo de cada finca
Minutos de juego, en promedio. «Espera mayor» es el rato más largo sin poder hacer la compra que sigue.

| Recorrido | Total antes | Total después | Espera mayor antes | Espera mayor después |
|---|---:|---:|---:|---:|
| Valle | 69 | 56 | 10 | 8 |
| Cauca | 107 | 97 | 20 | 15 |
| Cauca, comprando mejoras de la casa | 125 | 114 | 16 | 13 |
| Huila | 161 | 161 | 25 | 24 |
| Huila, comprando mejoras de la casa | 163 | 156 | 18 | 17 |
| Huila, Geisha primero | 199 | 179 | 38 | 38 |

- **Valle:** con los precios de este estudio bajó de unos 70 a 65 minutos; el arranque nuevo lo dejó en 56. La prueba `tests/historia.test.ts` compra en otro orden y tarda unos 65.
- **Cauca** abría con 20 minutos esperando las 600 monedas del café de exportación. Ahora son 12, porque el seco paga más.
- **Huila casi no cambió** en el recorrido directo: la diferencia cabe en el ruido (156 a 167 minutos). Se nota si se busca primero la Geisha.
- **Al final sobra plata.** En Huila la última compra del recorrido llega hacia el minuto 72 y las metas terminan hacia el 161. Al cumplirlas quedan unas 50.000 monedas.

### 4. Mejoras de la casa
Ingreso de Huila con cada mejora al máximo. Es el promedio de cinco corridas; sin ninguna entran 704 por minuto (673 a 771).

| Mejora | Ingreso por minuto | Costo total | ¿Se nota? |
|---|---:|---:|---|
| Cultivo | 859 | 8.500 | Sí, +22 % |
| Buen nombre | 812 | 7.400 (antes 12.800) | Sí, +15 % |
| Descanso | 749 | 3.500 | Dentro del ruido |
| Roya | 748 | 3.650 | Dentro del ruido |
| Canastos | 704 | 4.250 | No |
| Máquinas | 695 | 8.800 | No |
| Almuerzo | 687 | 5.500 | No |
| Cuartel | 657 | 3.800 | No |

En esa finca falta café, no gente ni máquinas: por eso las cuatro últimas no ayudan. Con más matas sembradas podrían servir. Buen nombre se pagaba en unos 119 minutos, y ahora en unos 69.

### 5. Cuellos de botella
- **El secado manda.** En la medición inicial, las marquesinas del Cauca estaban ocupadas entre el 76 y el 100 % del tiempo; despulpadoras, trilladoras y ensacadoras esperan café.
- **El despacho nunca se llena.** Trabaja entre 0 y 8 % del tiempo: puede sacar 12 costales por minuto y las fincas medidas producen menos de uno.

### 6. Compradores: sin cambios
Cada uno sigue siendo el mejor para algo: el intermediario en cereza y húmedo, la Federación en seco, la tostadora en Castillo verde y en casi todo *honey*, y el exportador en Geisha y anaeróbico.

## Cambios

| Qué | Antes | Después | Por qué | Medición |
|---|---:|---:|---|---|
| Costal de seco | 160 | 200 | Secar casi no pagaba | De +7 % a +33 % sobre el húmedo |
| Costal de natural | 1.200 | 1.500 | Rendía menos que el *honey* | De −6 % a +18 % sobre el *honey* |
| Desbloquear natural | 2.000 | 1.200 | Era más caro para ganar menos | Sin recorrido propio: el bot no lo usa |
| Desbloquear biorreactor | 3.500 | 2.500 | Espera más larga de Huila | La espera casi no bajó: de 25 a 24 min |
| Desbloquear Geisha | 3.000 | 2.500 | Quien la busca primero se demoraba más | Ese recorrido, de 199 a 179 min |
| Agrandar la casa | 25 y 60 | 20 y 30 | Era mejor poner otra | 4 personas: de 125 a 90 |
| Velocidad de máquinas | ×2 y ×5 | ×1 y ×3 | Era mucho mejor repetir | Doblar: de 7 a 4 veces el costo |
| Camas africanas | 60 | 45 | Muy caras para lo que secan | De 16,8 a 12,6 por kg/min |
| Buen nombre | 800, 3.000, 9.000 | 600, 1.800, 5.000 | Tardaba demasiado en pagarse | De 119 a 69 min |

Los recorridos completos miden todos los cambios juntos, no cada uno por separado. La excepción es el paso de 3.000 a 2.500 en biorreactor y Geisha, que se comparó aparte: el recorrido «Geisha primero» bajó de 201 a 179 minutos.

**Arranque del Valle, de otra tanda de trabajo el mismo día:** el costal de cereza pasó de 15 a 20 y el Beneficio de 150 a 90, y ahora es la primera meta. No lo decidió este estudio, pero las columnas «Después» ya lo incluyen. **Desde la 0.5.7** el Beneficio no se compra: viene de entrada, con 5 brazos gratis y 25 kg lavados en la primera ensacadora. El Valle baja a unos 65 min y la primera venta llega a los 5.

## Lo que hacen otros juegos
- **Juegos incrementales:** los costos crecen más rápido que la producción, y el tiempo en pagarse sirve para comparar compras ([The Math of Idle Games](https://gamedeveloper.com/design/the-math-of-idle-games-part-i), [calculadora de crecimiento](https://west-games.com/idle-game-growth-rate-calculator/)). Aquí se usó ese tiempo para «Buen nombre».
- **Stardew Valley:** el barril y el frasco compiten porque uno gana por fruta y el otro por día ([Preserves Jar](https://stardewvalleywiki.com/Preserves_jar)). Es la idea del natural: más plata por cereza, menos por marquesina.
- **Factorio:** ajustaron las recetas de ciencia con hojas de cálculo y calculadoras ([Friday Facts 275](https://factorio.com/blog/post/fff-275)).

Se consultaron en resúmenes de búsqueda, no leyendo cada artículo completo.

## Dudas pendientes
1. **Costales por viaje no sirve hoy.** El despacho está casi siempre libre, y con el exportador es peor: espera un viaje más grande. Habría que quitarla o darle otro uso.
2. **Final de Huila:** faltan cosas en qué gastar, o metas más cortas. Bajar «25 costales de verde» acortaría la espera, pero es una decisión de historia.
3. **Almuerzo, canastos, cuartel y máquinas** no se notaron. Conviene probarlos en una finca con más campos que gente antes de cambiarles el precio.
4. **Banda rápida (350), ya retirada:** ningún recorrido la necesitó. Una banda normal mueve 120 por minuto, más que cualquier fila medida.
5. **Falta probar con personas.** El bot mide números, no si la espera aburre.

## Qué lo cuida
`tests/balanceo.test.ts` exige que cada proceso pague al menos 15 % más por kilo de cereza que el anterior, que en el Valle secar pague 30 % más que vender húmedo, y que agrandar una casa cueste parecido a poner otra. `tests/historia.test.ts` juega el Valle completo.

Las partidas guardadas abren igual: no cambió el formato. Lo ya construido devuelve lo que costó en su momento, y lo desbloqueado sigue desbloqueado.

## Cuatro fincas (29 de diciembre de 2026)
Medido a 1× con un jugador automático por finca, desde cero hasta la última meta: Valle 70 minutos, Cauca 136, Huila 150 y Sierra Nevada 216.

- **Huila:** la meta de supremo pasó de 3 a 2 costales, y ya no hace falta resembrar.
- **Sierra:** se llega con 6.000 monedas, el Tostado cuesta 2.000 y las metas bajaron (15, 5, 3 y 1). Venderle al exportador al comienzo la alarga: pide 15 costales juntos y la plata tarda más de una hora en llegar. La tostadora paga menos, pero de una vez.
- Con 100 kg de cereza Castillo, al que mejor paga: seco 125, verde 177, excelso 234, supremo 343 y tostado 490. Cada paso vale la pena; lo comprueba `tests/sierra.test.ts`.

### SL28 y cofermentado sencillo
Medido otra vez: Cauca 136 minutos, Huila 151 y Sierra 193.

- **SL28** (Huila) cuesta 1.200 y paga 2,4 veces con dos tercios de la cosecha. **Geisha** pasó a la Sierra.
- **Cofermentado:** el costal bajó de 3.400 a 1.900, la mejora de 4.000 a 1.800 y el lulo de 6 a 5. Sin flotador ni choque térmico, la Sierra se acorta 23 minutos.

### Mejoras por finca y cafetales más grandes
Valle 78 minutos, Cauca 132, Huila 146 y Sierra 163.

- Sin mejorar piezas, el Valle subía a 92 minutos. Abono bajó de 200 a 130, Secado de 250 a 180 y la meta de seco, de 3 a 2 costales.
- Los cafetales grandes compensan de sobra los topes en las otras tres.

### Compradores variados y puente aparte
Las cuatro fincas quedaron igual de largas: 78, 132, 146 y 163 minutos.

- **Compradores:** el intermediario ganaba en casi todo lo del Valle. Ahora gana en cereza, pasilla y abono, y la Federación en pergamino húmedo (70 contra 60) y seco (200 contra 180). Al avanzar conviene cambiar de comprador.
- **Puente:** antes venía de una y costaba 2. Ahora se desbloquea por 90 y cuesta 12 por casilla. Para no alargar el Valle, Cruces bajó de 90 a 60 y el terreno de El Samán, de 150 a 110.

### Esperas y ganancias de la Sierra
Los precios de arriba son de cuando el costal pesaba 70 kg. La plata llegaba en pocos golpes grandes: en el Cauca no entraba nada entre el minuto 40 y el 61.

- **Costales a la mitad:** verde de 35 kg, seco de 20 y tostado en cajas de 20, a mitad de precio. Se gana lo mismo por kilo y se cobra el doble de veces. Al abrir una partida vieja, lo que falta de cada costal sin vender vuelve en plata y las cuentas se doblan.
- **Tostado:** su caja de 20 kg paga 1.200, un 20 % más por kilo. Usaba el doble de máquinas que el anaeróbico y pagaba casi lo mismo. Desde la 0.5.7 esa caja es una paca de 20 bolsas de un kilo, al mismo precio. La de 250 g paga 30 % más por kilo; con 100 kg de cereza Castillo, el tostado pasa de 588 a 764 con el que mejor paga (`tests/empaque.test.ts`).
- **Más baratos:** Trilla 450, *honey* 1.000 y biorreactor 2.000. La Sierra arranca con 9.000.

| Finca | Dura antes | Dura ahora | Más largo sin poder comprar, antes | Ahora | Más largo sin cobrar, ahora |
|---|---:|---:|---:|---:|---:|
| Valle | 78 | 74 | 12 | 12 | 6 |
| Cauca | 132 | 95 | 21 | 16 | 10 |
| Huila | 146 | 106 | 37 | 14 | 13 |
| Sierra | 163 | 111 | 29 | 19 | 19, mientras sale el primer costal |

**Sierra contra Huila.** Con el mismo montaje (seis cafetales, dos filas de anaeróbico al máximo por cafetal y el exportador), la Sierra con Geisha gana 6.343 por minuto y Huila con SL28, 4.488. Antes ganaba menos porque ni las metas ni el recorrido llevaban al Geisha anaeróbico; ahora es una meta. En los recorridos, medido durante dos horas: 1.112 contra 978 por minuto.

### Plata de llegada (29 de diciembre de 2026)
En una partida real se llegaba con demasiado: en la Sierra se compraron los cuatro desbloqueos en el minuto 0, y en Huila la doble selección antes de vender el primer costal. La línea básica cuesta apenas entre 110 y 310 monedas.

| Finca | Antes | Ahora | Primera mejora grande, con una sola línea |
|---|---:|---:|---|
| Cauca | 600 | 250 | Exportación: del minuto 9 al 21 |
| Huila | 2.500 | 800 | Doble selección: del 15 al 25 |
| Sierra | 9.000 | 2.000 | Tostado: del 15 al 25; el Geisha, después |

Además, las bandas y las primeras máquinas ya solo son gratis en el Valle. Los minutos son de un jugador automático que monta una línea y no la agranda: una persona que crece llega antes. No se midió la finca completa.

## Bandas y brazos a 30, 60 y 120 (29 de diciembre de 2026)
Antes las bandas iban a 60, 120 y 240 y los brazos a 20, 40 y 75. Ingreso por minuto de las fincas de muestra, con bandas y brazos en el nivel 1 y en el 3 (una corrida de 80 minutos cada una):

| Finca | Antes, nivel 1 | Ahora, nivel 1 | Antes, nivel 3 | Ahora, nivel 3 |
|---|---:|---:|---:|---:|
| Valle | 25 | 25 | 25 | 25 |
| Cauca | 277 | 277 | 298 | 285 |
| Huila | 881 | 1.194 | 1.208 | 1.224 |
| Sierra | 1.382 | 1.457 | 1.428 | 1.424 |

Lo que frenaba eran los brazos, no las bandas: por eso nada se ahoga. A cambio, mejorar bandas y brazos se nota menos en la plata.

## Compradores con marca (30 de diciembre de 2026)
Starbucks reemplaza al intermediario y Café Pergamino a la tostadora de especialidad. El precio del mejor comprador casi no cambia:

- **Cofermentado:** lo mejor sigue siendo +20 %, ahora con el exportador, que pide viaje completo.
- **Pergamino seco:** el exportador paga +20 % en cualquier variedad. Trillarlo sigue dejando más.
- **Abono:** baja de 18 a 15 por bulto (y el premium de 36 a 30), porque solo lo compra la Federación.
- **Húmedo:** no cambia; la Federación ya era la mejor.

## Honey y natural más caros (31 de diciembre de 2026)
Se sintió que honey salía barato para lo que rinde y que natural no cobraba suficiente por ser el siguiente salto. Se subieron los desbloqueos y los edificios, sin tocar precios de venta ni recetas.

| Cosa | Antes | Ahora |
|---|---:|---:|
| Desbloquear *honey* | 1.000 | 1.600 |
| Desbloquear camas africanas | 900 | 1.500 |
| Desbloquear natural | 1.200 | 2.500 |
| Desbloquear biorreactor | 2.000 | 4.000 |
| Desbloquear cofermentado | 1.800 | 3.500 |
| Camas africanas (edificio) | 45 | 80 |
| Biorreactor (edificio) | 120 | 250 |
| Cofermentador (edificio) | 200 | 400 |
| Secadora mecánica (edificio) | 250 | 500 |

- La marquesina sigue en 25: es el secado básico del lavado y se compra desde el Valle. El salto de precio va en camas, reactor, cofermentador y secadora.
- `npm run medir` da los mismos ingresos por kilo y por minuto: no cambió ningún precio de venta. No se volvió a medir la duración de Cauca, Huila y Sierra porque no hay bots guardados de esas fincas; el Valle no se toca.
- La prueba `tests/balanceo.test.ts` ahora exige que *honey* cueste más que la trilla, que natural y biorreactor cuesten más que *honey* y camas, y que los edificios de natural cuesten más que las camas.
