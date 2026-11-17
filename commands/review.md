---
description: Roda o QA visual de um deck Slidex (prints, contact sheet, lint de layout/contraste) e corrige os problemas
argument-hint: "<pasta-do-deck>"
---

Revise o deck Slidex em: $ARGUMENTS (se vazio, procure um `index.html` com `sx-deck` no diretório atual).

1. Rode `node ${CLAUDE_PLUGIN_ROOT}/scripts/snapshot.mjs <deck>`.
2. Leia o relatório e olhe `contact-sheet.png` e os slides com problemas.
3. Avalie contra os princípios e anti-padrões de `${CLAUDE_PLUGIN_ROOT}/skills/slidex-design/SKILL.md`.
4. Corrija erros e avisos, e melhore problemas visuais evidentes sem mudar o conteúdo nem a estrutura sem perguntar.
5. Rode o QA de novo até zerar erros. Resuma o que mudou.
