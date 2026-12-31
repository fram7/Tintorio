---
description: "Busca en el código, los documentos o los registros y contesta corto. Úsalo antes de cambiar algo, para saber dónde está y cómo funciona, sin llenar la conversación principal de archivos. No cambia nada."
mode: subagent
permissions:
  - action: subagent
    resource: "*"
    effect: deny
  - action: edit
    resource: "*"
    effect: deny
---
Antes de empezar, lee `AGENTS.md` y `.claude/agents/explorador.md`: ahí están tus instrucciones completas, y son las mismas para Claude y opencode.
