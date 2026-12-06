---
description: A esteira do acervo para QUALQUER assunto — do roteiro da aula aos pedidos por slide (o que ver, verbo, natureza, fonte de verdade, alternativa 2D), o plano que o autor aprova (já existe / variação / objeto novo / primitiva nova / externo / 2D / recusar, com tempo e custo), o dossiê de um nicho novo e os portões até o catálogo
argument-hint: "<roteiro ou pasta do deck> [nicho] [observações]"
---

Rode a esteira do acervo para: $ARGUMENTS

1. Leia `${CLAUDE_PLUGIN_ROOT}/skills/slidex-esteira/SKILL.md` e `node ${CLAUDE_PLUGIN_ROOT}/scripts/aprender.mjs ler --skill acervo`.
2. **Pedidos** (`references/pedido.md`, `references/naturezas.md`): do roteiro (ou do `DIRECAO.md` do deck), um pedido por coisa a ser VISTA — `ver`, `verbos` (vocabulário aberto), `natureza`, `fonte` (sem fonte: pergunta ao autor), `prioridade`, `alternativa2d`. Grave em `<deck>/_qa/esteira/pedidos.json`.
3. **Plano**: `node ${CLAUDE_PLUGIN_ROOT}/acervo/ferramentas/esteira.mjs plano <deck>/_qa/esteira/pedidos.json --saida <deck>/_qa/esteira/plano.md`. Leia e corrija o que a correspondência errou (no pedido: `base`, `visual`, `meio`, `papel`, `termos`); rode de novo.
4. **Dossiê** do nicho, se o plano pedir: `esteira.mjs dossie <nicho>` e a pesquisa de verdade (≥ 3 fontes de tipos diferentes, links abertos, licenças, critérios, verbos, armadilhas) — `references/dossie.md`. Fontes e critérios, nunca fato de aula.
5. **Aprovação**: mostre ao autor o resumo (contagem por classe, tempo e custo, o que falta dele). Sem o autor: só `já existe`, `variação` e `2D`.
6. **Construção e portões** (`references/geradores.md`, `references/portoes.md`, skill `slidex-acervo`): referência/fonte antes; primitiva nova genérica em `acervo/geradores/` + objeto fino; `conferir.mjs` pela natureza com `--simular-erro` que reprova; lado a lado com a referência; licença; catálogo com `dominio`, `natureza`, `capacidades`; `esteira.mjs conferir` verde; deck de teste (`snapshot` 0/0, `clickthrough`, `frames --grid` olhados).
7. Entregue: o plano, o que foi construído (com os números das conferências e as prévias), o que foi recusado e por quê, e as perguntas ao autor. Registre o que o nicho ensinou no dossiê e, se for de processo, em `aprender.mjs registrar`.
