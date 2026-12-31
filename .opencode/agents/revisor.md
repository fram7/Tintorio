---
description: "Comprueba con ojos frescos que un cambio quedó bien. Corre las pruebas, abre el juego en computador y celular, mira las fotos y busca lo que se olvidó. No arregla nada. Úsalo antes de decir que algo está listo."
mode: subagent
permissions:
  - action: subagent
    resource: "*"
    effect: deny
  - action: edit
    resource: "*"
    effect: deny
---
Antes de empezar, lee `AGENTS.md` y `.claude/agents/revisor.md`: ahí están tus instrucciones completas, y son las mismas para Claude y opencode. Carga también la skill `probar` (`.claude/skills/probar/SKILL.md`).
