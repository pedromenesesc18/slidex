---
description: Cria (ou adapta) um objeto 3D do acervo no padrão ultra — da pergunta da aula às medidas com fonte, construção pelo caminho certo (preset, espécie de dente, gerador, modelo externo), conferência por script e prévias
argument-hint: "<objeto que você quer> [para que aula / observações]"
---

Crie ou adapte para o acervo 3D: $ARGUMENTS

1. Antes de criar, pesquise referências reais do produto (fotos de vários fabricantes e ângulos, catálogos com medidas, a foto do autor; anatomia: cortes, radiografias, micro-CT publicados) e escreva `referencias.md` do objeto; no fim, compare lado a lado com a prévia. Leia `${CLAUDE_PLUGIN_ROOT}/skills/slidex-acervo/SKILL.md` e `${CLAUDE_PLUGIN_ROOT}/acervo/README.md`; depois `references/pensamento.md` (antes de começar), `references/caminhos.md` (na construção) e `references/criterios.md` (antes de entregar).
2. Comece pelo que já existe: o objeto é preset de um gerador, espécie do gerador de dente ou peça que reaproveita trilho, materiais e encaixe? Confira em `acervo/catalogo.json`.
3. Medidas só de fonte citável (tabela) ou declaradas como forma desenhada; o que for essencial e não tiver fonte vira pergunta ao autor, não número inventado.
4. Esqueleto com `node ${CLAUDE_PLUGIN_ROOT}/acervo/ferramentas/novo-objeto.mjs`, construção olhando prévias, `conferir.mjs` verde, catálogo mesclado, deck de teste com `snapshot`, `clickthrough`, `bundle` e quadros olhados.
5. Entregue: o que foi feito, fontes, números das conferências, prévias, a lista "para o autor conferir" e o nível (`piloto` até o autor conferir).
