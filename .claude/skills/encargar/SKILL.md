---
name: encargar
description: El proceso de un cambio en Tintorio, desde que se conversa con Francisco hasta que queda probado y unido. Cómo escribir el encargo, a qué agente dárselo, cómo se coordinan por archivos y cómo se cierra. La usa solo quien habla con Francisco, en todo cambio que no sea chiquito.
---
# De la charla al juego
Si eres un agente con un encargo, esta skill no es para ti: haz tu parte.

**Lo chiquito** (una palabra, un número, un color) se hace directo, sin encargo.

## 1. Charlar
- Entiende qué quiere y por qué. Si falta saber cómo está hoy, manda al `explorador`.
- En diseño, 2 o 3 opciones con tu recomendación. Lo que él decida se escribe; lo que no, se pregunta.
- Si solo pidió ideas, aquí se acaba.

## 2. Escribir el encargo
Un archivo por tema: `encargos/AAAA-MM-DD-tema.md`. Esa carpeta no va a git. Es lo único que el agente sabrá de la charla.

```markdown
# Tema
Estado: por hacer | en curso | en revisión | listo | detenido

## Qué pidió Francisco
Sus palabras, y las rutas de las imágenes.
## Qué se decidió
## Qué no tocar
## Cómo se sabe que quedó
- [ ] Cosas que se pueden comprobar, con las pruebas que deben existir
## Skills que sirven
sabor, cafe, balancear, dibujar, voz-abuelo…
## El detalle de fina coquetería
Cuál trae este cambio, o por qué no lleva.
## Partes
| Parte | Agente | Estado |
|---|---|---|
## Bitácora
Cada agente agrega al final: qué hizo, archivos, qué probó, dudas.
```

## 3. Repartir
- El mensaje al agente es corto: «Haz la parte N de `encargos/…`. Lee el archivo completo y anota en la Bitácora al terminar».
- **Uno solo escribe a la vez**, porque comparten la carpeta. Las partes van en fila: normalmente `dibujante` y después `constructor`. Los exploradores sí pueden ir varios juntos.
- No se usan ramas ni copias aparte: Francisco juega en vivo en esta carpeta.
- Si Francisco agrega algo, va primero al archivo y luego al agente.
- Si un agente devuelve una pregunta, pásasela a Francisco. No la contestes por él si es de diseño, plata o permisos.

## 4. Unir y probar
Como todos escriben en la misma carpeta, unir es comprobar que las partes funcionan juntas:
1. El `constructor` escribe las pruebas de lo que cambió: la regla nueva, el error corregido o la partida vieja que debe abrir.
2. El `revisor`, que no hizo el cambio, corre `npm run revisar`, compara con «Cómo se sabe que quedó» y mira el juego en computador y celular. No escribe: tú anotas su veredicto.
3. Si dice **falta**, vuelve al mismo agente con la lista. A la segunda vez que falle lo mismo, para y mira tú la causa.
4. Mira tú la foto final si es algo que se nota.

## 5. Cerrar
- Actualiza `TAREAS.md`, pon el encargo en «listo» y cuéntale a Francisco qué cambió, dónde verlo y qué no se pudo probar.
- Pregunta si se publica o se sube. Con su sí, skill `publicar`.
- Una regla o un gusto nuevo va a `AGENTS.md`, no se queda en el encargo.
- Sugiérele `/clear`. Si algo quedó a medias, el encargo dice por dónde seguir, en Claude o en opencode.
