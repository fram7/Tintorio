/** Lo nuevo de cada versión publicada, de la más reciente a la primera. La primera de la lista debe ser la de `package.json`. */
export interface Novedad { version: string; fecha: string; titulo: string; /** Una frase corta que cuenta de qué va la versión, antes de la lista. */ resumen?: string; /** Dibujos de lo nuevo, para que se note: su clave en la guía y lo que dice debajo. */ dibujos?: readonly (readonly [cual: string, dice: string])[]; cambios: readonly (readonly [que: string, dice: string])[] }

export const NOVEDADES: readonly Novedad[] = [
  { version: '0.9.2', fecha: '1 de enero de 2027', titulo: 'Cada cosa en su sitio',
    resumen: 'El menú queda ordenado por procesos, el Recibo aprende a escoger qué cereza corta y Planos estrena subir y bajar nivel.',
    cambios: [
      ['Cada proceso, en su pestaña', 'Conectar estrena un enchufe. Honey y Natural usan Camas africanas si ya las tienes; mientras tanto, Marquesina. Natural junta natural y anaeróbico con el Biorreactor de primero, en gris hasta investigarlo, y Cofer tiene su propia pestaña con una naranja. En Vender va primero la Ensacadora y Trilladora, Zaranda y Escogida pasan a sus procesos.'],
      ['El Recibo escoge la cereza', 'Si hay dos o más variedades cerca, en su ficha salen chips para escoger qué corta: Todas, Castillo, Caturra, SL28 o Geisha. Lo escogido se guarda con la partida, se deshace y se acomoda solo si resembras un campo. Sin dos variedades cerca, el control no aparece.'],
      ['Subir y bajar nivel en Planos', 'Dos herramientas nuevas al final de Planos: arrastra sobre piezas y borradores para subirles o bajarles un nivel. A las piezas puestas les cobra la mejora normal o les devuelve lo que costó ese nivel, y todo se deshace como un solo paso.'],
      ['Pegar con el mismo botón', 'Al copiar o cortar un pedazo, el botón que quedó activo dice Pegar mientras lo llevas en la mano; al soltarlo vuelve a decir Copiar o Cortar. Así se entiende sin ocupar otro puesto.'],
    ] },
  { version: '0.9.1', fecha: '31 de diciembre de 2026', titulo: 'A gusto en el celular',
    resumen: 'Esta versión se concentra en que jugar desde el celular sea más cómodo y en que cada finca vaya directo a lo nuevo. También estrena la pantalla de carga con un tinto y pule el modo de construir.',
    cambios: [
      ['Mejoras en jugabilidad móvil', 'Al soltar una pieza suelta se cierra el modo de construir y un toque más abre su ficha. Deshacer y Rehacer quedan abajo, junto a la barra, y «Listo» arriba; sostener una pieza abre su ficha aunque estés construyendo, y mover el mapa la cierra.'],
      ['Dos dedos y brazos a tu gusto', 'Dos dedos juntos mueven el mapa y pellizcar solo acerca o aleja, sin moverlo. Los brazos girados a mano se respetan y se pueden seguir girando por los cuatro lados; el brazo entre una bodega y una banda ya no marca el aviso amarillo.'],
      ['Ventanas que caben acostado', 'Mejoras, Ajustes, Controles y las fichas caben en el celular acostado sin deslizarse, hasta en 740 × 360.'],
      ['Un tinto mientras carga', 'Al cambiar de finca, entrar a la escuelita o a una clase, o poner al día una finca que estuvo sola, te acompaña un pocillo de tinto con su humo animado.'],
      ['Metas directas a lo nuevo', 'En el Cauca, el Huila y la Sierra se acabaron las metas que repetían el tutorial y las de llenar la finca de cafetales: ahora cada finca te pide lo nuevo que trae.'],
      ['Bodega en Campo y mejoras en grupo', 'La bodega queda en Campo, junto a la casa y la compostera. Al mejorar con «Las iguales» o «Toda la línea», la selección vuelve a «Esta».'],
      ['El árbol, como la guía', 'Proceso natural queda antes del Reactor y el Reactor ahora pide Natural. El Cofermentado queda de último y pide Tienda y Natural: es una decisión de historia, no una dependencia de la receta.'],
      ['Reportar en GitHub', 'En Ajustes hay un botón para contar un bug o una sugerencia: el issue se crea en GitHub sin salir del juego y sin cuenta de GitHub.'],
      ['Ajustes más a mano', 'Lo que se usa seguido queda arriba: Sonido, Avisos, Tus fincas y Ayuda. Aprender, Pruebas y Empezar de cero se abren y se cierran con un toque, cada clase tiene su dibujo y el bicho de reportar es un grano de café. Todo cabe sin deslizarse.'],
    ] },
  { version: '0.9.0', fecha: '31 de diciembre de 2026', titulo: 'Máquinas como las de verdad', dibujos: [
    ['local-exportador', 'La Gaviota'], ['pieza-despulpadoraHoney', 'La despulpadora de honey'], ['pieza-biorreactor', 'El biorreactor'], ['pieza-tostador', 'El tostador'], ['pieza-zaranda', 'La zaranda'],
  ], cambios: [
    ['El abuelo habla más', 'Lee la escuelita, las clases de cafés especiales y lo que dice al cumplir cada meta. En las clases está «Callar», y sigue el control de Sonidos.'],
    ['Máquinas como las de verdad', 'Once máquinas estrenan dibujo en sus tres niveles, sacado de fotos: despulpadora, tanque, lavadora, trilladora, zaranda, secadora, tostador, biorreactor, ensacadora y las dos empacadoras.'],
    ['La despulpadora de honey', 'El proceso honey estrena su propia despulpadora: por cada 4 kg de cereza deja 3 kg de baba de honey y solo 1 kg de pulpa. Las líneas viejas de honey siguen funcionando.'],
    ['Ahora te compra Café Pergamino', 'La tostadora estrena nombre, logo y local: Café Pergamino. El aviso de Nequi y el letrero del Despacho también cambian.'],
    ['Más rápida, de verdad', 'Al mejorar la velocidad de una máquina, su dibujo también se mueve más rápido. Con el pozo y el mecánico, otro poquito.'],
    ['La Gaviota, en el puerto', 'El exportador estrena barco, cargado con contenedores de diez navieras del mundo.'],
    ['La moto pita', 'Al tocar la moto de Rappi suena su pito antes de que caigan las monedas.'],
    ['La segunda boca se ve antes de ponerla', 'La vista previa ya muestra si la boca será entrada o salida: la segunda se ve girada antes de ponerla y no cambia de forma al colocarla.'],
    ['El brazo se orienta por la boca', 'Saca de la salida y lleva a la entrada; ya no se acomoda al revés entre una máquina, bodega o banda y una boca.'],
    ['El brazo toma de la subterránea', 'Toma de la salida aunque las bocas se hayan puesto solas, una por una, y la línea sigue por debajo de lo que cruce.'],
    ['La rama de mejoras, en orden', 'El reactor y el cofermentado quedan arriba del natural en el árbol de Mejoras.'],
    ['Honey y natural más caros', 'Honey sube a 1.600 y las camas africanas a 1.500, con la cama a 80. Natural sube a 2.500, el biorreactor a 4.000 y su edificio a 250; el cofermentado a 3.500, con cofermentador de 400 y secadora de 500.'],
    ['Nequi, en tiempo real', 'El aviso dura lo mismo y no se repite más de una vez cada minuto de reloj, aunque juegues a 3× o 10×.'],
  ] },
  { version: '0.8.2', fecha: '31 de diciembre de 2026', titulo: 'Detalles de fina coquetería', dibujos: [
    ['cosa-willys', 'El Yipao'],
  ], cambios: [
    ['Clases de cafés especiales', 'Al desbloquear honey, natural, anaeróbico o cofermentado, el abuelo te invita a hacerlo en un terreno de práctica. Tu finca no se toca, y las clases quedan en Ajustes.'],
    ['Un brazo que no sirve, avisa', 'Si llevas el café a una máquina que no lo recibe, o a quien no lo compra, el abuelo te dice adónde va.'],
    ['El Despacho, más despejado', 'El letrero de quien compra va en el mismo lado del patio en los tres transportes, junto al vehículo. En Servientrega y Avianca se quitó un adorno del piso para hacerle sitio.'],
    ['Rappi, cada 6 minutos de reloj', 'La moto ya no se adelanta al jugar a 3× o 10×: seis minutos reales entre visita y visita.'],
    ['El aviso de Nequi, a la izquierda', 'En computador llega por el espacio del menú; en celular sigue saliendo abajo, en el centro.'],
    ['El Yipao, con la llanta en su sitio', 'La rueda delantera ya va metida en su guardafango.'],
  ] },
  { version: '0.8.1', fecha: '31 de diciembre de 2026', titulo: 'El premio del final', dibujos: [
    ['suena-quiqui', 'El gallo'], ['suena-pito', 'El Yipao'], ['suena-cumbia', 'Cumbia de la cereza'], ['suena-vallenato', 'Paseo de la trocha'], ['suena-abuelo', 'El abuelo'],
  ], cambios: [
    ['Mapas libres', 'Ahora se abren al completar las cuatro fincas. En «Mapa» ves cuántas llevas. Los que ya tenías siguen ahí.'],
    ['Nombres con gracia', 'Cada finca nueva recibe al azar un nombre de una lista de 58 fincas colombianas, y no se repite entre las tuyas. La del abuelo en el Valle se queda con el suyo.'],
    ['El abuelo habla', 'Ahora te lee sus cartas. Lo callas ahí mismo, y sube o baja con «Sonidos», en Ajustes.'],
    ['Música y sonidos nuevos', 'Toca los dibujos para oírlos. Pasillo, cumbia, bambuco, porro y paseo vallenato, y otro sonido para todo: el gallo, la mula, las monedas y cada cosa de la casa.'],
    ['Una sorpresa más en la cocina', 'Hay algo guardado donde menos se espera. Toca hasta encontrarlo.'],
  ] },
  { version: '0.8.0', fecha: '31 de diciembre de 2026', titulo: 'La finca, con marcas de acá', dibujos: [
    ['local-federacion', 'La Federación'], ['local-intermediario', 'Starbucks'], ['pieza-tienda', 'D1'], ['carro-1', 'Servientrega'], ['carro-2', 'Avianca Cargo'], ['moto', 'Rappi'], ['mecedora', 'La mecedora'], ['producto-leche', 'Leche Colanta'], ['producto-diana', 'Arroz Diana'], ['producto-zenu', 'Salchichas Zenú'],
  ], cambios: [
    ['A quién le vendes', 'La Federación compra todo. Starbucks, el café corriente. Café Pergamino, el verde bueno. Y el exportador se lleva el viaje completo.'],
    ['Cambió quién compra qué', 'El abono solo lo compra la Federación. El exportador paga más que ella el pergamino seco y el cofermentado.'],
    ['Tres transportes', 'El Despacho empieza con un Willys, sigue con Servientrega y termina con un avión de Avianca Cargo que despega.'],
    ['Se ve a quién le vendes', 'Cada Despacho lleva el logo de su comprador, y te avisan cuando alguien nuevo quiere tu café.'],
    ['Te llegó plata', 'Cuando bates tu récord de venta, Nequi te avisa.'],
    ['¡Domicilio!', 'De vez en cuando pasa Rappi por un café. Toca la moto y te deja unas monedas. Los dos avisos se apagan en Ajustes.'],
    ['La casa', 'Está llena de marcas de acá. Entra a cada cuarto, abre lo que se pueda abrir y toca todo: hay sorpresas. La cámara se acerca a lo que tocas.'],
  ] },
  { version: '0.7.5', fecha: '30 de diciembre de 2026', titulo: 'Toca la casa', dibujos: [
    ['cosa-materas', 'Materas de novios'], ['cosa-naranjo', 'El naranjo'], ['cosa-fuente', 'La fuente'], ['cosa-farol', 'El farol'], ['cosa-willys', 'El Yipao'],
  ], cambios: [
    ['La casa está viva', 'El fogón arde, la olla echa vapor y el tinajero gotea. Toca lo que quieras: casi todo hace algo.'],
    ['Cuarto por cuarto', 'Quiebra un plato, voltea la arepa, cierra las ventanas, cambia de canal, mece la hamaca o prende el motor del taller.'],
    ['Lo que compras también', 'Cada mejora trae su gracia: la radio cambia de canción, el tejo revienta la mecha y San Isidro hace llover.'],
    ['Los adornos, desde la finca', 'La matera, el naranjo, la fuente, el farol y el Yipao responden ahí mismo. Para entrar, toca la casa.'],
    ['Adentro se ven mejor', 'Un toque los pone en acción, sin el marco encima. Para moverlos, arrástralos.'],
  ] },
  { version: '0.7.4', fecha: '30 de diciembre de 2026', titulo: 'Un patio con vida', dibujos: [
    ['cosa-gallo', 'Despertador'], ['cosa-mula', 'Terca'], ['cosa-gato', 'Tinto'], ['cosa-perro', 'Tocayo'], ['cosa-bandera', 'Bandera de Colombia'],
  ], cambios: [
    ['Una mascota en cada finca', 'Despertador, el gallo, en el Valle, y Terca, la mula arriera, en el Cauca. Tinto te espera en el Huila y Tocayo, en la Sierra.'],
    ['Toca los adornos', 'La matera se quiebra, el naranjo suelta las naranjas, a la fuente le cae una moneda, el farol se prende y se apaga, y el Yipao pita.'],
    ['Banderas al viento', 'Ondean todas, y la de Colombia tiene dibujo nuevo. La banca de guadua, también.'],
    ['Girar e invertir, aparte', 'En la garrucha, «Girar» cambia hacia dónde entrega la última torre, e «Invertir» manda todo en el otro sentido.'],
    ['Más orgullo', 'Las metas y las ventas dan un poco más, para que alcance para las mascotas. Tocayo ahora cuesta 90; si ya lo tenías, no pagas nada.'],
    ['La casa en la guía, en orden', 'Primero la casa, luego las mascotas, después las mejoras de adentro y al final los adornos.'],
  ] },
  { version: '0.7.3', fecha: '30 de diciembre de 2026', titulo: 'Menos espera, más construir', dibujos: [
    ['pieza-lote', 'El cafetal'], ['pieza-garrucha', 'La garrucha'], ['pieza-puente', 'El puente'], ['cosa-gato', 'Tinto'],
  ], cambios: [
    ['Huila también te lleva de la mano', 'Empieza con un cafetal y una línea, y brilla dónde va cada pieza. Luego vienen los cuatro cafetales y la gente.'],
    ['La garrucha hay que usarla', 'La meta se cumple cuando algo llega al otro lado, no al instalarla. Lleva café, abono, costales: cualquier cosa. El puente, igual.'],
    ['Menos espera en el Cauca', 'La meta de café verde baja de 8 costales a 4.'],
    ['El abuelo te da una mano', 'Si un brazo tranca la banda o a las matas les da roya, te lo dice en ese momento y brilla lo que lo arregla.'],
    ['Las mejoras de la casa, en claro', 'Primero dice qué ganas: «Todas tus máquinas trabajan 10 % más rápido». Se compran una vez y ayudan solas.'],
    ['Tinto llega antes', 'El gato ya se consigue desde el Huila. Tócalo: contesta.'],
    ['La roya, más clara', 'El juego te dice que con abono en las matas no vuelve, y que fumigar solo la quita por un rato.'],
    ['Un tip para el honey', 'Ármalo en una línea nueva, así no le quitas café a la que ya vende.'],
    ['Gracias, Josias Penagos', 'Por probar el juego finca por finca y contarnos dónde se trababa. Casi todo lo de esta versión salió de ahí.'],
  ] },
  { version: '0.7.2', fecha: '30 de diciembre de 2026', titulo: 'Llegar al Cauca sin perderse', dibujos: [
    ['pieza-casa', 'La gente'], ['pieza-despulpadora', 'La despulpadora'], ['pieza-compostera', 'La compostera'], ['pieza-muelle', 'El Despacho'],
  ], cambios: [
    ['El Cauca te lleva de la mano', 'La primera meta pedía toda la línea de una vez. Ahora va por pasos: siembra, gente, lavado y venta, y brilla dónde va cada pieza.'],
    ['Que la pulpa no te tranque', 'La guía del comienzo también te muestra dónde poner la compostera.'],
  ] },
  { version: '0.7.1', fecha: '30 de diciembre de 2026', titulo: 'Guarda tus mapas', dibujos: [
    ['pieza-bodega', 'La bodega'], ['pieza-compostera', 'La compostera'], ['icono-pulpa', 'Pulpa'], ['icono-cisco', 'Cisco'], ['icono-abono', 'Abono'],
  ], cambios: [
    ['La pulpa ya no desaparece', 'Al desbloquear la Bodega, la pulpa y el cisco dejan de botarse solos: sácalos con un brazo, o la máquina para y te avisa.'],
    ['Guarda, abre y cierra tus mapas', 'Hasta doce mapas libres, con su fecha y su plata. Al cerrarlos quedan quietos, tal como los dejaste, y puedes guardar una copia antes de ensayar algo.'],
    ['Qué hacer con el abono', 'Una meta nueva te lleva hasta las matas, brilla dónde va la compostera, y su ficha dice cuánto pagan por el que sobre.'],
    ['La guía, a un toque', 'Desde la ficha de cada máquina abres su página en la guía.'],
    ['La ficha dice la verdad', 'Antes de tener dónde guardarlos, los restos dicen «Se bota» y ya no salen en rojo.'],
  ] },
  { version: '0.7.0', fecha: '30 de diciembre de 2026', titulo: 'Tu propio mapa', dibujos: [
    ['icono-adorno-hacienda', 'El Paraíso'], ['icono-adorno-humilladero', 'El Humilladero'], ['icono-adorno-tatacoa', 'La Tatacoa'], ['icono-adorno-quinta', 'San Pedro Alejandrino'], ['icono-adorno-pueblito', 'Pueblito'],
  ], cambios: [
    ['Mapas libres', 'Escoge región, tamaño, tecnología y plata, normal o sin fin. En «Mapa» puedes tener hasta tres a la vez.'],
    ['Semillas para compartir', 'Cada mapa sale de una semilla. Comparte el enlace o dicta el código, y la otra persona juega el mismo mapa.'],
    ['Sitios de cada región', 'La hacienda El Paraíso, el puente del Humilladero, la Tatacoa, la quinta de San Pedro Alejandrino y otros. Tócalos para saber qué son.'],
    ['El tutorial ya es tu finca', 'Ahora enseña a lavar café, y al final sigues con lo que armaste o empiezas de nuevo.'],
    ['Brazos que se acomodan solos', 'Si pones la máquina después del brazo, él se voltea hacia donde sirve. Si alguno queda al revés, le sale un botón amarillo: un toque y listo.'],
    ['Agarra y suelta', 'Al poner, tocar o girar un brazo ves de qué lado agarra y en cuál suelta.'],
  ] },
  { version: '0.6.2', fecha: '30 de diciembre de 2026', titulo: 'De un vistazo', dibujos: [
    ['pieza-banda', 'Banda'], ['pieza-brazo', 'Brazo'], ['pieza-divisor', 'Divisor'], ['pieza-filtro', 'Filtro'],
  ], cambios: [
    ['Fichas que se entienden de un vistazo', 'Al tocar un edificio ves lo que entra y lo que sale como depósitos que se llenan, con la eficiencia en el centro. Lo que falta sale punteado y lo que tranca, en rojo.'],
    ['Todo necesita salida', 'Si a una máquina se le llena la pulpa, el cisco o la pasilla, para hasta que los saques. La ficha dice qué la tiene parada, y la compostera ahora también recibe cisco solo.'],
    ['Conectar va de primero', 'Bandas, brazos y divisores son lo que más se usa: ahora abren el menú.'],
    ['La ficha del filtro se ve completa', 'En computador es más ancha: las variedades y los productos ya no quedan cortados.'],
  ] },
  { version: '0.6.1', fecha: '30 de diciembre de 2026', titulo: 'Porro, cumbia y gallinas', dibujos: [
    ['cosa-gato', 'Tinto'], ['pieza-cofermentador', 'El cofermentador'],
  ], cambios: [
    ['Cinco canciones', 'Porro, cumbia, paseo vallenato, currulao y pasillo, que se van turnando. En Ajustes ves cuál suena y puedes pasar a otra.'],
    ['Los animales contestan', 'Toca las gallinas, las vacas y los peces.'],
    ['Tinto vive afuera', 'El gato anda por el patio y por la finca, y ya no entra a la casa.'],
    ['Quién lo hizo', 'La guía tiene una pestaña con la historia del juego y su inspiración.'],
    ['Una sola fruta en la olla', 'El cofermentador muestra la fruta que recibe, una a la vez, y avisa si le falta.'],
  ] },
  { version: '0.6.0', fecha: '30 de diciembre de 2026', titulo: 'Más fácil de jugar', dibujos: [
    ['casa-huila-4', 'La casa grande'], ['icono-maracuya', 'Maracuyá'], ['icono-lulo', 'Lulo'], ['icono-abonoPremium', 'Abono premium'], ['icono-fertilizante', 'Fertilizante'],
  ], cambios: [
    ['El menú sigue el camino del café', 'Las pestañas ahora son Campo, Lavado, Honey, Natural y Vender, con las máquinas en el orden en que se usan. Bandas, brazos, divisores y bodega están en Conectar.'],
    ['Cada cosa en su botón', 'Mejoras, Mapa, Guía, Controles y Ajustes ya no comparten ventana.'],
    ['Controles claros', 'En computador salen las teclas; en celular, los dedos. Con Q y E cambias de pestaña, y el clic derecho quita una pieza.'],
    ['Escoger producto', 'Filtros, ganchos y bodega muestran los productos por familias, sin listas largas.'],
    ['Pon las piezas ya mejoradas', 'Clic derecho sobre una pieza del menú, o deja el dedo encima, y escoge con qué nivel sale. Desde el Cauca, hasta el nivel que permita la finca.'],
    ['La Tienda trae más al subirla', 'D1 vende naranja y abono; Olímpica suma maracuyá y abono premium; Carulla, lulo y fertilizante. Su letrero muestra lo que está comprando.'],
    ['La casa crece por dentro', 'Al ampliarla se abren cuartos: el corredor y el taller, después la sala y la alcoba, y al final el patio.'],
    ['Gira el Despacho', 'El burro puede salir por el lado que quieras.'],
    ['Las máquinas se mueven', 'La zaranda se sacude, la cosedora cose, las bolsas avanzan, el tostador echa humo y las lombrices trabajan.'],
    ['La pesa dice la verdad', 'La del Recibo muestra los kilos que hay. Y quien no tiene puesto espera frente a su casa.'],
    ['Música y sonidos', 'Un pasillo en guitarra y sonidos al construir y vender. El volumen está en Ajustes.'],
    ['Tocayo y Tinto', 'El perro anda por toda la casa y contesta «guau». El gato no sale de adentro, y dice «miau».'],
  ] },
  { version: '0.5.9', fecha: '30 de diciembre de 2026', titulo: 'Las bolsas en Producción', dibujos: [
    ['icono-cajaHoney', 'De a kilo'], ['icono-bolsaHoney', 'De 250 g'], ['pieza-zaranda', 'La zaranda'],
  ], cambios: [
    ['Producción', 'El café empacado después de tostar ya sale en la lista, en kilo y de 250 g, con lo que sacas por minuto y lo que te pagan por cada paca.'],
    ['Nivel en la ficha', 'Al tocar una pieza, su nivel sale junto al nombre: Zaranda, Nivel 1.'],
  ] },
  { version: '0.5.8', fecha: '30 de diciembre de 2026', titulo: 'Brazos que doblan la esquina', dibujos: [
    ['pieza-largo', 'Brazo largo'], ['pieza-gancho', 'Gancho filtro'], ['pieza-ganchoLargo', 'Gancho filtro largo'],
  ], cambios: [
    ['Entrega de lado', 'Cualquier brazo puede entregar derecho, a la izquierda o a la derecha. Tócalo y escoge en «Entrega». Si al ponerlo solo hay algo al lado, se dobla solo.'],
    ['Gancho filtro largo', 'Lleva solo lo que escojas y pasa por encima de una banda. Se aprende junto con el gancho filtro.'],
    ['Novedades en la guía', 'Esta pestaña, y el número de la versión junto al título.'],
  ] },
  { version: '0.5.7', fecha: '30 de diciembre de 2026', titulo: 'Aprender paso a paso', dibujos: [
    ['pieza-despulpadora', 'La despulpadora'], ['pieza-tanque', 'El tanque'], ['pieza-lavadora', 'La lavadora'], ['pieza-empacadora', 'Empaca de a kilo'], ['pieza-dosificadora', 'Empaca de 250 g'],
  ], cambios: [
    ['La escuelita', 'El abuelo te enseña a jugar en 13 lecciones cortas. La repites cuando quieras desde Ajustes.'],
    ['Lavar café desde el comienzo', 'La despulpadora, el tanque y la lavadora ya no se desbloquean, y el juego señala dónde va cada pieza de la primera línea.'],
    ['Café tostado en bolsa', 'Dos máquinas nuevas en la Sierra Nevada: una empaca de a kilo y la otra de a 250 g, con tu marca y 30 % más de pago por kilo.'],
  ] },
  { version: '0.5.6', fecha: '29 de diciembre de 2026', titulo: 'La Tienda crece', dibujos: [
    ['pieza-tienda', 'D1'], ['pieza-tienda-1', 'Olímpica'], ['pieza-tienda-2', 'Carulla'],
  ], cambios: [
    ['D1, Olímpica y Carulla', 'Son los tres niveles de la Tienda. Cada uno trae el pedido más rápido y más barato.'],
  ] },
  { version: '0.5.5', fecha: '29 de diciembre de 2026', titulo: 'Tiendas con dibujo propio', cambios: [
    ['Tienda', 'Cada nivel tiene su local: caseta, tienda con vitrina y supermercado. Al mejorarla baja el precio y la demora.'],
  ] },
  { version: '0.5.4', fecha: '29 de diciembre de 2026', titulo: 'Menos enredos', cambios: [
    ['Avisos', 'Los del abuelo y los de orgullo esperan a que cierres la ficha: ya no tapan botones.'],
    ['Mejoras', 'El árbol abre en lo que pide la meta.'],
    ['Metas más cortas', 'Lavar café va por pasos, y el menú resalta la pieza que sigue.'],
    ['Cauca', 'Dos metas nuevas te muestran cómo mejorar una máquina y la casa. Las demás mejoras de la casa llegan en el Huila.'],
    ['Gancho y filtro', 'Muestran primero, con su nombre, lo que pasa por ahí.'],
  ] },
  { version: '0.5.3', fecha: '29 de diciembre de 2026', titulo: 'Mascotas y banderas', dibujos: [
    ['cosa-gato', 'Tinto'], ['cosa-banderaValle', 'Valle'], ['cosa-banderaCauca', 'Cauca'], ['cosa-banderaHuila', 'Huila'], ['cosa-banderaMagdalena', 'Magdalena'],
  ], cambios: [
    ['Tinto y Tocayo', 'Un gato y un perro que caminan por la casa y por la finca. Se consiguen en la Sierra.'],
    ['Banderas', 'Cada finca puede poner la de su departamento.'],
    ['La casa en la guía', 'Tamaños, colores, adornos, mejoras y cómo se gana el orgullo.'],
  ] },
  { version: '0.5.2', fecha: '29 de diciembre de 2026', titulo: 'El Recibo pesa', dibujos: [
    ['pieza-recibo', 'Romana de campo'], ['pieza-recibo-1', 'Báscula de reloj'], ['pieza-recibo-2', 'Pesa digital'],
  ], cambios: [
    ['Recibo', 'Pasa de romana de campo a báscula de reloj y a pesa digital.'],
    ['Guía', 'Las rutas se pueden ver con máquinas de nivel 1, 2 o 3.'],
  ] },
  { version: '0.5.1', fecha: '29 de diciembre de 2026', titulo: 'Más dibujos por nivel', dibujos: [
    ['pieza-brazo', 'De palo'], ['pieza-brazo-1', 'De hierro'], ['pieza-brazo-2', 'Robot'], ['pieza-camas', 'Las camas'], ['pieza-secadora', 'La secadora'],
  ], cambios: [
    ['Brazos', 'De palo, de hierro y robot.'],
    ['Máquinas', 'Dibujos nuevos para compostera, lavadora, camas, secadora, ensacadora y mesa de escogida, y para el divisor y el filtro.'],
  ] },
  { version: '0.5.0', fecha: '29 de diciembre de 2026', titulo: 'Máquinas que evolucionan', dibujos: [
    ['pieza-tostador', 'Tostador, nivel 1'], ['pieza-tostador-1', 'Tostador, nivel 2'], ['pieza-tostador-2', 'Tostador, nivel 3'], ['pieza-trilladora', 'Trilladora, nivel 1'], ['pieza-trilladora-2', 'Trilladora, nivel 3'],
  ], cambios: [
    ['Dibujos por nivel', 'Al mejorar una máquina cambia por completo: de guadua o leña a acero con pantalla.'],
    ['Velocidades parejas', 'Bandas y brazos mueven 30, 60 y 120 por minuto según su nivel.'],
    ['Filtro', 'Escoges por cuál de las tres salidas va el producto.'],
    ['Plata inicial', 'Cauca, Huila y la Sierra empiezan con menos monedas, para que cada compra cuente.'],
    ['Velocidad en el celular', 'El botón de 1× y 3× ya no desaparece.'],
  ] },
  { version: '0.4.2', fecha: '29 de diciembre de 2026', titulo: 'Arreglo del mapa', cambios: [
    ['Mapa', 'Ya puedes viajar a cualquiera de tus fincas, no solo al Huila.'],
  ] },
  { version: '0.4.1', fecha: '29 de diciembre de 2026', titulo: 'Más cafés para tostar', dibujos: [
    ['pieza-tostador', 'El tostador'], ['icono-tostHoney', 'Honey'], ['icono-tostNatural', 'Natural'], ['icono-tostBio', 'Anaeróbico'], ['icono-tostCofer', 'Cofermentado'],
  ], cambios: [
    ['Tostador', 'También tuesta honey, natural, anaeróbico y cofermentado.'],
    ['Guía', 'Incluye las rutas de esos tostados.'],
  ] },
  { version: '0.4.0', fecha: '29 de diciembre de 2026', titulo: 'Panel de producción más claro', dibujos: [
    ['pieza-loteSl28', 'SL28'], ['pieza-loteGeisha', 'Geisha'], ['icono-abonoPremium', 'Abono premium'], ['icono-fertilizante', 'Fertilizante'],
  ], cambios: [
    ['Producción', 'Muestra lo que fijes y lo nuevo. Con «Ver todo» sale la lista completa.'],
    ['Abono', 'El SL28 pide abono premium. El Geisha pide abono premium y fertilizante a la vez.'],
    ['Garruchas y subterráneas', 'Se pueden girar o invertir desde su ficha.'],
  ] },
  { version: '0.3.1', fecha: '29 de diciembre de 2026', titulo: 'Arreglo de la garrucha', cambios: [
    ['Brazos', 'También toman café de garruchas, subterráneas, divisores y filtros: el cable ya no se tranca.'],
  ] },
  { version: '0.3.0', fecha: '29 de diciembre de 2026', titulo: 'Cables, túneles y prioridades', dibujos: [
    ['pieza-garrucha', 'Garrucha'], ['pieza-subterraneo', 'Subterránea'], ['pieza-divisor', 'Divisor'], ['pieza-filtro', 'Filtro'], ['pieza-recibo', 'Recibo'],
  ], cambios: [
    ['Garrucha', 'Tres velocidades, precio según la distancia y torres que se ponen solas.'],
    ['Subterráneas', 'Se ponen solas al cruzar otra línea y llegan más lejos en cada nivel.'],
    ['Divisores y filtros', 'Escoges qué salida se llena primero.'],
    ['Recibo', 'Caben 2, 4 o 6 trabajadores según el nivel.'],
    ['Despacho', 'Una tabla con iconos y el mejor precio en verde.'],
  ] },
  { version: '0.2.0', fecha: '29 de diciembre de 2026', titulo: 'Más control de la finca', dibujos: [
    ['pieza-brazo', 'El brazo'], ['pieza-ensacadora', 'La ensacadora'], ['pieza-puente', 'El puente'],
  ], cambios: [
    ['Brazo «Solo lo que sobre»', 'Vende el abono solo cuando el campo ya no recibe más.'],
    ['Ensacadora', 'Empaca un solo producto a la vez.'],
    ['Puentes y subterráneas', 'Se mejoran junto con las bandas.'],
    ['Borrador con Shift', 'Con Shift hundido, dibujas sin gastar.'],
    ['Nombre de la finca', 'Lo cambias con el lápiz.'],
  ] },
  { version: '0.1.0', fecha: '29 de diciembre de 2026', titulo: 'Tintorio abre sus puertas', dibujos: [
    ['casa-vallecito-1', 'Valle del Cauca'], ['casa-cauca-1', 'Cauca'], ['casa-huila-1', 'Huila'], ['casa-sierra-1', 'Sierra Nevada'],
  ], cambios: [
    ['Cuatro fincas', 'Valle del Cauca, Cauca, Huila y Sierra Nevada, con la historia del abuelo.'],
    ['Del cafetal a la taza', 'Lavado, honey, natural y cofermentado, cada uno con sus máquinas.'],
  ] },
];
