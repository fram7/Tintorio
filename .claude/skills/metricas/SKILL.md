---
name: metricas
description: Mirar en PostHog cómo le va a la gente que juega Tintorio, dónde se va, cuánto se demora y qué usa. Úsala cuando pregunten por métricas, jugadores, el embudo o si el juego está balanceado.
---
# Cómo le va a la gente
Se consulta con la conexión `posthog` (`execute-sql`). Los eventos están en `docs/12`, y todo lo que trae cada uno, en `src/datos.ts`. En opencode esa conexión no está puesta: si no la tienes, dilo y pide que se mire desde Claude.

- **Siempre con fecha:** `timestamp > toDateTime('2026-12-30 03:31:00')`. Antes hay pruebas automáticas que contaron como personas.
- `finca` viene como `historia-valle`, `historia-cauca`, `historia-huila`, `historia-sierra` o `libre-…`.
- `minuto` es minuto de juego, no de reloj. `jugado` (minutos) y `tardo` (segundos desde la meta anterior) cuentan solo esa visita. `opina` guarda la respuesta en `que`.
- Preguntas de siempre: cuántos abren, venden y terminan cada finca; `tardo` y `monedas` por meta; en qué `meta` está el último `sale`.
- Di **cuántas personas** son. Con cinco no se saca un porcentaje, y una de las partidas puede ser del propio Francisco.
- A quien juega no se le nombra, ni en el código ni en los documentos.
- Para el balance, junta esto con `npm run medir` y las reglas de `docs/08`. Si solo piden un veredicto, no cambies nada.
