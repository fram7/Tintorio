---
name: cafe
description: Las reglas del café y de la finca en Tintorio. Qué proceso usa qué máquinas, qué recibe y saca cada una, variedades, abonos, roya, sobrantes y quién compra. Úsala al crear o cambiar una máquina, un proceso, una variedad, una receta, una meta o un texto que explique café, y para contestar dudas de cómo funciona el juego.
---
# El café en Tintorio
**Manda el código; después `docs/07`.** Aquí está lo que no se puede dañar, no las cifras. Busca la vigente antes de decir un número.

| Qué | Dónde |
|---|---|
| Recetas, compradores, precios, variedades | `src/data/catalogo.ts` |
| Qué se aprende en cada finca y sus metas | `src/data/niveles.ts`, `src/data/mejoras.ts` |
| Explicado en palabras | `docs/07`: «El cultivo», «Procesos», «Selección y tueste», «A quién se le vende» |
| Las clases y los tips | `src/data/clases.ts`, `src/sim/tips.ts`, `src/sim/destinos.ts` |

## Los caminos
| Proceso | Pasa por | Su gracia y su pero |
|---|---|---|
| Lavado | Despulpadora, tanque, lavadora, marquesina | Seca rápido y deja pulpa; pide más máquinas |
| *Honey* | Despulpadora de honey, marquesina o camas | Paga más y no lava; seca más lento |
| Natural | Cereza entera a la marquesina o a las camas | Sin despulpar; el que más demora secando y sin pulpa |
| Anaeróbico | Biorreactor y camas africanas; más adelante, también secadora. **Nunca marquesina** | El que mejor paga; pide más desbloqueos |
| Cofermentado | Cofermentador con fruta y secadora | Rápido y con pocas máquinas; hay que pagar la fruta |

## Reglas que no se rompen
- Cada variedad lleva su apellido hasta el final (`verde_geisha`; Castillo, sin apellido) y nunca se mezclan. Las sobras, la pasilla y el café corriente no llevan (`RESTOS`).
- Una máquina o bodega, un producto a la vez. Una salida llena la para, también si es pulpa, cisco o pasilla: **todo sobrante necesita una salida**. Solo al empezar, sin Bodega ni Abono, la pulpa y el cisco se botan solos (`seBota`).
- Pulpa y cisco se vuelven abono; la pasilla se tuesta como café corriente.
- SL28 pide abono premium. Geisha, premium y fertilizante a la vez. La roya nunca le da a Castillo.
- Todo producto tiene quién lo compre, y ningún comprador gana en todo. El abono solo lo compra la Federación; la cereza la recibe quien diga el catálogo.
- Un café nuevo necesita **un pero**: rinde menos, demora más o pide algo.
- Se cosecha a mano. La máquina puede ser fantasiosa; el sabor cafetero, no.

## Antes de entregar
1. ¿Se puede armar la línea completa con lo que esa finca ya desbloqueó, sin quedar trancada?
2. ¿Se entiende sin leer? Un brazo que lleva el café adonde no lo reciben debe avisar.
3. ¿Coinciden la receta, la guía (`RUTAS` en `src/guia/guia.ts`), la clase y `docs/07`?
4. Pruebas: `abonos`, `calidad`, `clases`, `cofermentado`, `empaque` y la de la finca que toque.

Si un dato del café real no está en el proyecto, búscalo y di la fuente; no lo inventes. Si realismo y diversión chocan, gana la diversión.
