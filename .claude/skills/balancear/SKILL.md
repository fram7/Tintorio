---
name: balancear
description: Medir y ajustar el balance de Tintorio. Precios, costos, metas, ritmos, duración de cada finca y plata que sobra. Úsala cuando digan que algo está muy fácil, difícil, lento, caro o que no vale la pena, y antes de cambiar cualquier cifra.
---
# Balancear Tintorio
Primero lee **«Reglas vigentes»** en `docs/08`: están las duraciones, lo que debe pagar cada paso y lo que sigue abierto. Los topes de nivel de cada finca están en `AGENTS.md`. Más abajo es historia, con cifras viejas.

**Si piden un veredicto, solo opina.** No cambies números sin que Francisco lo apruebe.

## Pasos
1. **Di el problema en una frase:** quién lo siente, en qué finca y en qué minuto. «Está fácil» puede ser plata que sobra, metas cortas o nada en qué gastar.
2. **Mide antes:** `npm run medir` da la ganancia por producto y el ingreso de cada finca. Para saber qué hace la gente, usa la skill `metricas`.
3. **Propón 2 o 3 opciones** con su costo y tu recomendación.
4. Con el sí, cambia **una cosa a la vez** en `src/data/`. Mejor un precio que una mecánica nueva.
5. **Mide después** y compara la misma finca, antes y después.
6. Pruebas: `npx vitest run tests/balanceo.test.ts tests/historia.test.ts tests/muestra.test.ts`. Si una falla, no la aflojes para que pase: decide primero si la regla sigue siendo buena, y pregúntale a Francisco.
7. Anota en `docs/08` el antes, el después y el porqué, y corrige los precios de `docs/07`.

## Ojo con
- La medición usa fincas de muestra ya terminadas: **no dice cuánto se demora alguien ni si se aburre**. Solo el Valle tiene un jugador automático completo.
- El ingreso de una región no se compara con el de otra: las muestras tienen tamaños distintos.
- Unos minutos de diferencia pueden ser ruido, porque los costales caen de a uno.
- La entrada importa más que el final: si alguien se va en los primeros 10 minutos, ningún precio de la Sierra sirve.
- Quien ya tiene partida no pierde nada: cada pieza guarda lo que costó.
