---
description: Transforma uma apresentação simples (PDF/PPTX/material) numa aula que impressiona — mundo 3D contínuo, simulações, mecanismos por clique, vídeo por capítulos — com QA completo
argument-hint: "<material-original> [pasta-do-deck] [observações]"
---

Aplique o fluxo overdrive a: $ARGUMENTS

1. Leia `${CLAUDE_PLUGIN_ROOT}/skills/slidex-create/references/fluxo-overdrive.md` e siga as etapas na ordem (inventário → fio condutor → inventar a solução de cada slide → construção → ver/corrigir → portões → validação → entrega).
2. Para cada slide, **invente** a solução a partir do assunto com `${CLAUDE_PLUGIN_ROOT}/skills/slidex-design/references/pensamento-cinematico.md` (pergunta → verbo → meio → fio condutor → três alternativas → primitivas → referência real → ver). Não transplante efeitos de outra aula. Depois de ter a ideia, consulte a técnica de execução em `cinematic.md`, `receitas.md` (exemplos) e o mundo 3D genérico em `${CLAUDE_PLUGIN_ROOT}/templates/world/mundo.js`.
3. Não invente conteúdo técnico: cada efeito ilustra o que já está no original; uma diferença que o original não afirma vira pergunta ao autor. Fiel no conteúdo, ambicioso na encenação — mesmo sem o autor por perto. Liste toda decisão de leitura e toda substituição de imagem/texto para o autor validar. Foto de paciente identificável: olhos desfocados por padrão.
4. Só entregue com `snapshot` sem erros nem avisos (ele também olha os pixels do 3D e o texto dos canvas), `clickthrough` limpo (normal e reduzido, sem rede nenhuma) e o HTML único testado offline. Os portões são o piso: aprove o 3D e as simulações olhando os quadros (`frames.mjs`, pelo teclado e em movimento reduzido).
