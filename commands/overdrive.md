---
description: Transforma uma apresentação simples (PDF/PPTX/material) numa aula que impressiona — mundo 3D contínuo, simulações, mecanismos por clique, vídeo por capítulos — com QA completo
argument-hint: "<material-original> [pasta-do-deck] [observações]"
---

Aplique o fluxo overdrive a: $ARGUMENTS

1. Leia `${CLAUDE_PLUGIN_ROOT}/skills/slidex-create/references/fluxo-overdrive.md` e siga as etapas na ordem (inventário → fio condutor → mapa de receitas → construção → ver/corrigir → portões → validação → entrega).
2. Para cada slide, escolha a receita em `${CLAUDE_PLUGIN_ROOT}/skills/slidex-design/references/receitas.md` e os componentes em `cinematic.md`; o código de referência está em `receitas/` e o mundo 3D genérico em `${CLAUDE_PLUGIN_ROOT}/templates/world/mundo.js`.
3. Não invente conteúdo técnico: cada efeito ilustra o que já está no original. Liste toda decisão de leitura e toda substituição de imagem/texto para o autor validar.
4. Só entregue com `snapshot` sem erros nem avisos, `clickthrough` limpo (normal e reduzido, offline) e o HTML único testado offline.
