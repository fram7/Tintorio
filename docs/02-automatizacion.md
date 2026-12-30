# 02 · Automatización

> **Diseño a futuro.** Lo que ya se puede jugar está en [Cómo funciona hoy](07-como-funciona-hoy.md). Lo marcado con † todavía no existe.

Las cifras son **valores iniciales de juego** para balancear jugando. No pretenden ser reales.

**Convención:** 1 unidad en una banda = 1 kg. Así los precios pueden usar pesos parecidos a los reales.

## Transporte

| Pieza | Función | Capacidad |
|---|---|---|
| Banda | Mueve objetos por la cuadrícula | 120/min |
| Banda rápida | Mejora; se pone encima de la normal | 240/min |
| Brazo | Pasa objetos entre banda, máquina y bodega. Solo toma lo que el destino necesita | 20, 40 y 75/min según su nivel |
| Divisor | Reparte por igual entre frente y lados; ocupa una casilla | Igual que la banda rápida |
| Filtro | Lo escogido sigue derecho y lo demás sale por los lados; el producto se escoge al tocarlo | Igual que la banda rápida |
| Banda subterránea | Cruza por debajo de lo que haya, hasta 5 casillas | Igual que la banda rápida |
| Brazo largo | Alcanza a 2 casillas | 30/min |
| Gancho rápido | Brazo con filtro | Más de 80/min |
| Garrucha † | Une dos puntos y salta río o desnivel | 90/min |
| Dron arriero † | Reparto a distancia, al final del juego | Variable |

**Altura:** el mapa tiene terrazas. Las bandas solo suben por rampas. La garrucha salta terrazas.

**Sin agua ni energía:** las máquinas trabajan apenas se construyen. Hubo ruedas, postes, bombas y tuberías, y se quitaron porque no sumaban al juego. No volver a proponerlas.

## Cadena principal

```text
cereza → baba → baba fermentada → pergamino húmedo → pergamino seco → verde → tostado → bolsa
   ├─ pulpa → abono ─→ cafetal                                         └─ cisco → abono premium
```

| Máquina | Entrada | Salida | Tiempo |
|---|---|---|---:|
| Biorreactor | 20 cereza | 20 cereza fermentada | 90 s |
| Camas africanas | Como la marquesina, un 30 % más rápido; no reciben café lavado | Pergamino seco o cereza seca | 42 a 84 s |
| Lote de café 3×3, en el Valle | 1 abono/min (opcional) | 6 cereza/min; 10 con abono, 14 con premium | – |
| Recolector, a mano | Café maduro cerca | Unos 20 cereza/min por persona | – |
| Despulpadora | 4 cereza | 2 baba + 2 pulpa | 4 s |
| Tanque de fermentación | 10 baba | 10 baba fermentada | 60 s |
| Lavadora | 2 baba fermentada | 2 pergamino húmedo | 4 s |
| Marquesina | 10 pergamino húmedo | 5 pergamino seco | 60 s |
| Silo secador † | 10 pergamino húmedo | 5 pergamino seco | 20 s |
| Trilladora | 4 pergamino seco | 3 verde + 1 cisco | 8 s |
| Tostadora † | 5 verde | 4 tostado | 20 s |
| Empacadora † | Tostado + bolsas + etiquetas | Bolsas terminadas | 4 s |
| Compostera | 10 pulpa | 4 abono | 40 s |
| Compostera, mezcla | 10 pulpa + 2 cisco | 4 abono premium | 40 s |

## La línea base: 60 cereza/min

| Paso | Máquinas | Flujo de salida |
|---|---:|---:|
| Lotes con abono | 6 | 60 cereza/min |
| Recolectores | 4 en papel; 8 en `?linea` | 60 cereza/min |
| Despulpadora | 1 | 30 baba + 30 pulpa/min |
| Tanques | 3 | 30/min |
| Lavadora | 1 | 30 pergamino húmedo/min |
| Marquesinas | 3 (o 1 silo) | **15 pergamino seco/min** |
| Trilladora | 0,5 | 11,25 verde/min |
| Tostadora | 0,75 | **9 tostado/min** |
| Composteras | 2 | 12 abono/min; los lotes gastan 6 |

- **Venta:** 15 kg/min × unos $17.700/kg ≈ **$265.000/min** en plena producción.

## Insumos †

| Insumo | Al inicio | Más adelante |
|---|---|---|
| Almácigos | Se compran | Vivero automático |
| Abono | Se compra | Compostera; mezcladora para abono mejorado |
| Costales y bolsas | Se compran | Fábrica de empaques con fique y papel |
| Etiquetas | Se compran | Imprenta: papel + tinta |
| Repuestos | Se compran | Taller |

Llegan en Willys a un **muelle de carga**, con pedidos automáticos cuando baja la bodega.

## Investigación †
Las máquinas, métodos, variedades y tiendas se desbloquean con muestras que produce tu propia fábrica. Ver el [árbol de investigación](06-arbol-de-investigacion.md).

| Máquina | Entrada | Salida | Tiempo |
|---|---|---|---:|
| Mesa de muestras | Según la muestra | 1 muestra | 5 s |
| Laboratorio de catación | 1 muestra | Avance del tema | 10 s |

## Problemas en lugar de *aliens* †

| Evento | Efecto | Defensa |
|---|---|---|
| Aguacero | Frena marquesinas | Silo, bodega intermedia |
| Roya (ya existe) | Baja la producción de Caturra y Geisha | Castillo, abono, fumigar o sombrío |
| Broca | Baja calidad | Trampas, recolección completa |
| Derrumbe | Corta bandas o la vía | Árboles, muros, garrucha |
| Desgaste | Máquinas más lentas | Taller y repuestos |

Siempre hay aviso previo. Un evento debe obligar a adaptarse, no borrar una hora de trabajo.
