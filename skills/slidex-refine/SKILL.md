---
name: slidex-refine
description: Refina um deck Slidex existente com verbos de design (estilo Impeccable) — critique, audit, polish, bolder, quieter, distill, typeset, colorize, layout, animate, delight, clarify, overdrive, harden, learn-taste. Use quando o usuário pedir para melhorar, revisar, criticar, deixar mais ousado/limpo/impactante/didático, ajustar fontes, cores, animações ou espaçamento de slides já feitos, ou para aprender o gosto dele a partir de referências.
---

# Slidex — Refinar um deck

Esta skill é a adaptação para slides do conjunto de comandos do [Impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0) e das skills de animação e gosto de [Emil Kowalski](https://github.com/emilkowalski/skills) (MIT). Veja `THIRD_PARTY_NOTICES.md` na raiz do plugin.

> **Aprendizado:** antes de começar, leia as lições ativas desta skill (`node scripts/aprender.mjs ler --skill refine`, a partir da raiz do plugin); no fim da sessão, registre o que ela ensinou conforme `skills/slidex-aprender/SKILL.md`.

`SLIDEX` = raiz do plugin (dois níveis acima desta skill). Referências desta skill em `references/`; o sistema de design em `SLIDEX/skills/slidex-design/`.

## Princípios

- **Termine o trabalho.** Sem meias-soluções: o deck sai melhor e verificado, exceto arquivos que só o usuário pode fornecer (fotos, vídeos de IA, logo).
- **Refinar preserva; redesenhar substitui.** Um verbo de refino mantém a identidade do deck, o conteúdo, os fatos e tudo fora do escopo pedido. Pergunte antes de trocar texto factual ou acrescentar afirmações. Se o usuário quer um mundo visual novo, isso é redesenho: siga `SLIDEX/skills/slidex-design/references/direction.md` e reconstrua, sem polir o visual descartado.
- **Ambição na medida do modo.**
  - **Pitch e lançamento** (persuadir, experiência): ousadia e ponto de vista.
  - **Aula** (leitura): precisão, contenção e clareza; o "uau" é o entendimento.
- **Verifique olhando.** Rode o snapshot, olhe o contact sheet e os slides afetados, corrija em lote e só então olhe de novo. Para motion, capture quadros no meio da animação.
- **O piso não é negociável.** Leia `SLIDEX/skills/slidex-design/references/craft.md` antes de qualquer edição. Os sinais `[IA]` do QA são regras, não sugestões: corrija ou declare a exceção com `data-lint-ignore` e um comentário explicando o motivo.

## Preparação (sempre)

1. Localize o deck (`index.html` com `.sx-deck`). Leia o HTML inteiro.
2. Rode `node SLIDEX/scripts/snapshot.mjs <deck>` e olhe `contact-sheet.png`. O relatório traz erros de layout, avisos de legibilidade e os sinais `[IA]`.
3. Se existir `DIRECAO.md` na pasta do deck, leia: é a direção visual combinada com o usuário e vence o seu gosto.
4. Carregue a referência do verbo (tabela abaixo) e siga-a.

## Verbos

| Verbo | Para quê | Referência |
|---|---|---|
| `critique` | Crítica pontuada do deck inteiro; termina recomendando os próximos verbos | `references/critique.md` |
| `audit` | Auditoria técnica e de acessibilidade, P0–P3 | `references/audit.md` |
| `polish` | Passe final antes de apresentar | `references/polish.md` |
| `bolder` | Amplificar um deck seguro ou sem graça | `references/bolder.md` |
| `quieter` | Acalmar um deck barulhento ou cansativo | `references/quieter.md` |
| `distill` | Cortar ao essencial: menos texto, menos elementos, menos slides | `references/distill.md` |
| `typeset` | Fontes, hierarquia, tamanhos, quebras de linha | `references/typeset.md` |
| `colorize` | Cor estratégica num deck monocromático ou sem função de cor | `references/colorize.md` |
| `layout` | Espaçamento, ritmo, alinhamento, composição | `references/layout.md` |
| `animate` | Adicionar ou afinar motion, passos e transições | `references/animate.md` (+ `motion-review.md`) |
| `delight` | Toques de personalidade e momentos memoráveis | `references/delight.md` |
| `clarify` | Títulos, rótulos e textos mais claros e diretos | `references/clarify.md` |
| `overdrive` | Um momento tecnicamente extraordinário (3D, portal, vídeo guiado…) | `references/overdrive.md` (+ `SLIDEX/skills/slidex-design/references/cinematic.md`) |
| `harden` | Testar o design contra conteúdo real e extremos | `references/harden.md` |
| `learn-taste` | Aprender o gosto do usuário a partir de referências e virar direção/tema | `references/learn-taste.md` |

## Roteamento

- **Sem verbo** ("melhore este deck"): rode `critique`, mostre o resultado em poucas linhas e proponha os 2–3 verbos com maior ganho. Não execute tudo sem perguntar.
- **Verbo explícito ou claramente implícito:** carregue a referência e execute.
  - "Mais impacto", "está sem graça" → `bolder`.
  - "Poluído", "cansativo", "exagerado" → `quieter` ou `distill`.
  - "Muito texto" → `distill`.
  - "A fonte não combina" → `typeset`.
  - "Sem vida", "tudo cinza" → `colorize`.
  - "Desalinhado", "apertado" → `layout`.
  - "Animações estranhas", "lento" → `animate` com `motion-review.md`.
  - "Os títulos não dizem nada" → `clarify`.
  - "Quero um uau" → `overdrive`.
  - "Vai ser traduzido", "o conteúdo muda" → `harden`.
  - "Quero do meu jeito, olha essas referências" → `learn-taste`.
- **Dois verbos servem:** pergunte uma vez qual priorizar.
- **Overdrive e redesenho:** proponha 2–3 direções antes de construir (veja a referência).

## Fechamento (sempre)

1. `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros. Avisos e sinais `[IA]` corrigidos ou declarados como exceção.
2. Para mudanças de motion: quadros capturados no meio das animações e conferidos.
3. Resuma para o usuário:
   - o que mudou, por slide;
   - o que você deliberadamente **não** mudou e por quê;
   - o próximo verbo recomendado.
