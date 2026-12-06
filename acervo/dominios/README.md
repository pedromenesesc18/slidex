# Domínios: o que o acervo sabe de cada nicho

Uma pasta por nicho (`acervo/dominios/<nicho>/`), com o **dossiê** (`dossie.md`): onde está a verdade daquele nicho (fontes, normas, bases), que licenças valem, o que recusar, os critérios de "pronto" de um especialista, o vocabulário de verbos dos slides e as armadilhas — e onde estão os objetos e cenas do nicho no acervo (por caminho; os objetos **não** se movem para cá: decks dependem de `acervo/objetos/<id>/`).

**O dossiê guarda fontes e critérios, nunca fato de aula.** Procedimento: `skills/slidex-esteira/references/dossie.md`. Esqueleto de um nicho novo: `node acervo/ferramentas/esteira.mjs dossie <nicho> --nome "…"`. O campo `dominio` de cada entrada do catálogo aponta para uma pasta daqui; `node acervo/ferramentas/esteira.mjs conferir` reprova domínio sem dossiê.

| Nicho | Estado | Objetos no acervo |
|---|---|---|
| [`odontologia`](odontologia/dossie.md) | em uso (construído do que o acervo aprendeu em 27–28/11/2026) | 26 objetos e 4 cenas |
| [`climatologia`](climatologia/dossie.md) | em uso (piloto da esteira, 2026-12-06) | `co2-mauna-loa` |
| [`mineralogia`](mineralogia/dossie.md) | pesquisado (nicho de teste) | — |
| [`neurofisiologia`](neurofisiologia/dossie.md) | pesquisado (nicho de teste) | — |
| [`criptografia`](criptografia/dossie.md) | pesquisado (nicho de teste) | — |
| [`direito-legislativo`](direito-legislativo/dossie.md) | pesquisado (nicho de teste) | — |
| [`automobilismo`](automobilismo/dossie.md) | pesquisado (nicho de teste) | — |
| [`historia-da-arte`](historia-da-arte/dossie.md) | pesquisado (nicho de teste) | — |
| [`botanica`](botanica/dossie.md) | pesquisado (nicho de teste) | — |

Estados: `esqueleto` (TODOs) → `pesquisado` (fontes conferidas, sem especialista) → `em uso` (serviu a objetos que passaram nos portões) → `conferido` (um especialista do nicho confirmou; quem e quando).

## `_testes/`

A prova de generalidade da esteira (2026-12-06): 8 nichos escolhidos para serem radicalmente diferentes entre si e da odontologia (sem os exemplos do autor: machine learning, astronomia, culinária). Para cada um: `roteiro.md` (mini-roteiro **fictício**, 3–4 slides, só para o teste), `pedidos.json` e `plano.md` (saída de `esteira.mjs plano`). Os dossiês desses nichos ficam na pasta do nicho (as fontes são reais e reaproveitáveis); só o material fictício fica em `_testes/`. Ficam versionados porque são o teste de regressão da esteira: depois de mudar `esteira.mjs`, rode `bash acervo/dominios/_testes/rodar.sh` e compare os planos com `git diff`.

**Decisão do autor (2026-12-06):** os dossiês dos 8 testes em `_testes/` ficam no repositório como teste de regressão da esteira ("ficam").
