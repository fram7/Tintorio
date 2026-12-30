# 05 · MVP y técnica

> El alcance es el plan original. Lo que ya se puede jugar está en [Cómo funciona hoy](07-como-funciona-hoy.md).

## Qué debe demostrar el MVP
Que **construir una línea de café, verla fluir y arreglar sus cuellos de botella engancha**. Si eso no divierte, sumar regiones no lo salva.

## Alcance

| Entra | Queda para después |
|---|---|
| Capítulos 1 a 3, en versión corta | Capítulos 4 y 5 |
| Un mapa del Valle del Cauca de 128 × 128: zona plana y media ladera | Otras regiones |
| Nombres del jugador, abuelo o abuela, mascota, finca y marca | Más personalización |
| Castillo y Caturra | Las otras cinco variedades |
| Lavado y *honey* | Natural, anaeróbico, doble |
| Bandas normales, rápidas y subterráneas, brazos, divisor, filtros | Garrucha, drones |
| Compostera; compra de insumos | Vivero, imprenta, taller |
| Laboratorio y 9 temas de investigación (muestras verde y roja) | Muestras dorada y azul |
| Precio variable, Federación e intermediario | Contratos, crédito avanzado, subastas |
| Lluvia | Roya, broca, derrumbe |
| Tostado, bolsas de 250 g y 500 g y etiqueta básica | Editor completo y más tamaños |
| Guardado local | Cuentas y nube |

**Final del MVP:** pagas la finca y sale por la banda la **primera bolsa con tu etiqueta**.

**Lo que cambió en el camino:** se adelantaron Cauca y Huila, en un modo historia de tres fincas que empieza en el Valle, el natural, el anaeróbico, Geisha, la roya y los compradores. Las 9 investigaciones con laboratorio son por ahora un árbol que se compra con monedas. Faltan la historia, los nombres, la marca, el precio variable y la lluvia.

Cambio frente a lo hablado antes: la garrucha sale del MVP y entran tostado, empaque y etiqueta. En 2D las bandas cubren el transporte, y la marca propia da un mejor cierre.

## Precios en pesos, sin usar
El juego hoy funciona con monedas. Esta tabla era el plan inicial; falta decidir si vuelve.

| Elemento | Precio |
|---|---:|
| Banda (casilla) | $2.000 |
| Brazo | $30.000 |
| Tanque / compostera | $150.000 |
| Marquesina | $180.000 |
| Despulpadora | $250.000 |
| Lavadora | $300.000 |
| Mesa de muestras | $200.000 |
| Laboratorio de catación | $600.000 |
| Trilladora | $1.200.000 |
| Empacadora | $1.500.000 |
| Tostadora | $2.500.000 |

**Arranque del capítulo 3:** cuota inicial de $2.000.000, deuda de $20.000.000, crédito de $1.500.000 para trabajar y una despulpadora y un tanque viejos ya instalados.

## Tecnología
- **TypeScript + Vite**
- **PixiJS** para el mundo
- **HTML y CSS** para menús, tienda y etiqueta: texto nítido y más fácil de usar
- **`localStorage`** para guardar, con número de versión; si las partidas crecen mucho, se pasa a IndexedDB
- **Vitest** para probar recetas, flujo, economía y guardado

## Arquitectura

```text
src/
  main.ts        arranque, ciclo de juego y guardado automático
  controles.ts   ratón, dedos y teclado
  sim/           reglas puras
    mundo.ts       construir, cobrar, bandas, brazos, máquinas y ventas
    campos.ts      cultivos, roya y recolectores
    uso.ts         eficiencia del último minuto
    mapa.ts        terreno, campos y casas de cada región
    historial.ts   deshacer y rehacer
    planos.ts      dibujar sin gastar y construir después
    llenado.ts     cuánto tiene cada edificio
    escenarios.ts  fábricas de prueba: ?linea y ?carga
  data/          todo el balance
    catalogo.ts    piezas, costos, recetas, variedades, compradores y mejoras de piezas
    mejoras.ts     árbol de mejoras
    finca.ts       mejoras de toda la finca
    niveles.ts     las tres fincas de la historia
  render/        PixiJS: vista.ts dibuja, atlas.ts crea los gráficos, cámara y terreno
  ui/            menú, fichas, árbol, panel de la finca y estilos
  save/          partida.ts: guardar, abrir y adaptar partidas viejas; fincas.ts: qué finca se abre y el avance
```

Reglas:
1. `sim/` no conoce PixiJS ni el navegador.
2. La simulación corre a **20 pasos por segundo**; el dibujo interpola entre pasos.
3. Con la misma semilla y las mismas acciones, el resultado es el mismo.
4. El balance vive en `data/`, no regado por el código.

## Celular
El juego debe funcionar igual con ratón y con dedos, en vertical y en horizontal. Reglas para lo que venga:
- Con el dedo se construye **al soltar**; dos dedos siempre mueven y acercan, nunca construyen.
- Tocar una banda o un brazo puestos lo gira 90°. Tocar otra vez la pieza escogida en el menú cambia su dirección antes de ponerla.
- El icono del menú siempre muestra hacia dónde quedará la pieza.
- Soltar el dedo sobre el menú cancela lo que se iba a construir.
- Toda acción de teclado necesita un botón visible en pantalla.
- Nada importante puede depender de pasar el cursor por encima.
- La barra de construir mide lo mismo en todas las pestañas; donde no hay pieza se ve un puesto vacío.
- Ningún panel puede tapar a otro, ni con el contador abierto.
- Los botones miden al menos 44 × 44 px y los paneles respetan la muesca de la pantalla.

## Decisiones delicadas
- **Calidad por objeto:** guardar todos los atributos en cada grano es costoso. Cada objeto lleva solo producto y un identificador de lote; los atributos viven en una tabla. Al mezclar, el puntaje se redondea para reutilizar identificadores.
- **Bandas:** se simulan casilla por casilla, de la salida hacia la entrada, con posiciones enteras. Es más simple que por tramos y sobra para el MVP; si Huila lo exige, se cambia dentro de `sim/`.
- **Etiqueta en el mundo:** se dibuja una vez como textura y se reutiliza en todas las bolsas iguales.
- **Varias regiones:** solo se simula al detalle la finca que estás viendo. Las demás producen según su ritmo medido y su clima. El mapa se guarda y se dibuja por bloques de 32 × 32, para que Huila no exija rehacer el motor.
- **Nombres del jugador:** los diálogos usan variables como `{jugador}`, `{abuelo}` y `{finca}`, con variantes para abuelo y abuela. Máximo 24 caracteres y siempre se muestran como texto, nunca como HTML.
- **Arte:** gráficos propios hechos por código, con pocas formas, paleta fuerte y siluetas claras.

## Hitos

| # | Entrega | Listo cuando |
|---:|---|---|
| 1 ✅ | Mapa, cámara, construcción, bandas y brazos | 5.000 objetos en movimiento a 60 fps en este equipo |
| 2 ✅ | Cadena hasta pergamino | La línea base produce 15/min en una prueba automática |
| 3 en curso | Listos: dinero, mejoras, compradores y guardado. Faltan: precio variable y lluvia | Se puede ganar plata, investigar, cerrar y continuar |
| 4 | Historia de los capítulos 1 a 3 | Una persona nueva llega a la finca sin ayuda |
| 5 | Calidad, *honey*, tostado, bolsas y etiqueta | Sale la primera bolsa con marca propia |
| 6 | Sonido, efectos y balance | Una partida completa se juega sin bloqueos |

**Medición del hito 1:** 60 fps con 5.280 objetos y unos 4,7 ms de trabajo por cuadro (Apple M5, 1440 × 900 Retina).

**Medición del hito 2:** la línea base produce 60 cerezas, 30 de baba y 15 kg de pergamino seco por minuto, igual que en el diseño. Tarda unos 10 minutos en llenarse. Se puede ver con `?linea`.

**Pendiente:**
- Los precios de construir y mejorar son un primer intento: falta ajustarlos jugando.
- Las bandas suben terrazas sin rampa.
- El cisco se mezcla con pulpa para hacer abono premium. También podría ser combustible.
- Lo que paga cada comprador no cambia con el tiempo; falta el precio variable (hito 3).
- Falta jugarlo con calma en un celular real.

## Cómo se prueba
- `npm test`: reglas de la simulación, ventas, guardado y partidas viejas.
- `?linea` abre una fábrica completa, `?carga` mide con 5.280 objetos y `?medir` muestra el rendimiento.
- `?region=valle` o `?region=huila` abre esa finca del juego libre, y `?nivel=valle`, `cauca` o `huila` una de la historia, sin recordarlas.
