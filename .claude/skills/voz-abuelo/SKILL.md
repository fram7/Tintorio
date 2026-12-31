---
name: voz-abuelo
description: Grabar o regrabar frases del abuelo con ElevenLabs cuando cambia un texto que él lee (escuelita, clases, metas, cartas). Úsala si falla la prueba de las grabaciones o si piden cambiar algo que dice el abuelo.
---
# La voz del abuelo
Cada frase tiene su archivo en `src/abuelo/frases/`, con un nombre que sale de sus letras (`vozDeFrase` en `src/voz.ts`). Si cambia una letra, el abuelo se queda callado y `tests/musica.test.ts` falla.

1. **Mira la frase completa que se lee.** En la escuelita y las clases es `dice` + espacio + `haz`, juntos. Grabar solo `dice` bota los créditos.
2. **Di el costo y espera el sí:** unos 0,4 créditos por letra. Pedir que se regrabe ya es un sí para esas frases, no para otras.
3. Cambia la frase en `borradores/voces/frases.json` y corre `node pedir.mjs <grupo>` en esa carpeta, con `LIMITE=` un poco por encima del costo. Solo pide las que falten.
   La clave se carga sin mostrarla: `export ELEVENLABS_API_KEY="$(node "$(git rev-parse --show-toplevel)/herramientas/clave.mjs")"`.
4. Transcribe lo grabado y compáralo: `npx --yes hyperframes transcribe X.mp3 -l es --json`.
5. Primero copia el audio nuevo a `src/abuelo/frases/`, después cambia el texto y al final borra el viejo. Así nunca queda callado.
6. `npx vitest run tests/musica.test.ts`, y pídele a Francisco que lo oiga: una IA no puede.

La fórmula de la voz está en `docs/13`. No rehagas audio que ya existe.
