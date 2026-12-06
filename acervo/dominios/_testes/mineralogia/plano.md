# Plano da esteira · Por que o quartzo cresce em prismas de seis faces (teste)

> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.

Gerado por `node acervo/ferramentas/esteira.mjs plano acervo/dominios/_testes/mineralogia/pedidos.json` em 2026-12-06. Domínio: **mineralogia**. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.

## Resumo

- 4 pedidos: 3 objeto novo + primitiva · 1 externo
- Dossiê: mineralogia existe (pesquisado)
- Estimativa: **340–740 min de agente** (~US$ 85–185). Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.

| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |
|---|---|---|---|---|---|---|---|
| 1 | 1 | um cristal de quartzo girando: o prisma hexagonal e a terminação piramidal | forma | girar, aproximar | **objeto novo + primitiva** | primitiva que falta: rede periódica / molécula (célula unitária + simetria; PDB, CIF) → acervo/geradores/cristal.js; depois o objeto fino com a fonte | 100–220 |
| 2 | 2 | os tetraedros SiO4 se ligando pelos vértices e a rede crescendo | forma, dado | montar, crescer, girar | **objeto novo + primitiva** | primitiva que falta: rede periódica / molécula (célula unitária + simetria; PDB, CIF) → acervo/geradores/cristal.js; depois o objeto fino com a fonte | 100–220 |
| 3 | 3 | dois cristais de tamanhos diferentes lado a lado, com o ângulo entre faces medido igual nos dois | forma, abstracao | comparar, ler | **objeto novo + primitiva** | primitiva que falta: rede periódica / molécula (célula unitária + simetria; PDB, CIF) → acervo/geradores/cristal.js; depois o objeto fino com a fonte | 100–220 |
| 4 | 4 | a foto de um geodo de ametista de uma coleção pública | obra | aproximar | **externo** | imagem/modelo com licença registrada (CC BY-SA 4.0 (Wikimedia Commons; crédito ao fotógrafo)) em externos/<id>/LICENCA.md; crédito visível | 40–80 |

## Por pedido

### 1. s1-quartzo — objeto novo + primitiva

- **Ver:** um cristal de quartzo girando: o prisma hexagonal e a terminação piramidal · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** referencia-visual — webmineral.com/data/Quartz.shtml (hábito e ângulos); Mindat min-3337; fotos de espécimes com licença
- **Primitiva:** rede periódica / molécula (célula unitária + simetria; PDB, CIF) — **falta** (construir em acervo/geradores/) (por pedido (visual))
- **Caminho:** primitiva que falta: rede periódica / molécula (célula unitária + simetria; PDB, CIF) → acervo/geradores/cristal.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · forma: silhueta × foto (IoU), medidas da malha × tabela, paridade com um vizinho de família, encaixe · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de mineralogia
- **Enquanto isso (2D):** desenho em SVG do hábito do quartzo (vistas frontal e de topo), um passo por face

### 2. s2-tetraedros — objeto novo + primitiva

- **Ver:** os tetraedros SiO4 se ligando pelos vértices e a rede crescendo · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** base-publica — Crystallography Open Database (COD), CIF do quartzo-α; Gražulis et al. 2012 doi:10.1093/nar/gkr900 · licença: COD: dados abertos (domínio público segundo os mantenedores; conferir na página)
- **Primitiva:** rede periódica / molécula (célula unitária + simetria; PDB, CIF) — **falta** (construir em acervo/geradores/) (por natureza + verbos; alternativas: torno, volume)
- **Caminho:** primitiva que falta: rede periódica / molécula (célula unitária + simetria; PDB, CIF) → acervo/geradores/cristal.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · forma: silhueta × foto (IoU), medidas da malha × tabela, paridade com um vizinho de família, encaixe · dado: malha → dado (ler de volta), total/média × outro arquivo da mesma fonte, lacunas e mudanças de método marcadas · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de mineralogia
- **Enquanto isso (2D):** SVG de um tetraedro e da ligação por vértices, por passos

### 3. s3-steno — objeto novo + primitiva

- **Ver:** dois cristais de tamanhos diferentes lado a lado, com o ângulo entre faces medido igual nos dois · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** literatura — ângulos interfaciais da base (webmineral/Mindat) e um livro-texto de mineralogia citado pelo autor
- **Primitiva:** rede periódica / molécula (célula unitária + simetria; PDB, CIF) — **falta** (construir em acervo/geradores/) (por pedido (visual))
- **Caminho:** primitiva que falta: rede periódica / molécula (célula unitária + simetria; PDB, CIF) → acervo/geradores/cristal.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · forma: silhueta × foto (IoU), medidas da malha × tabela, paridade com um vizinho de família, encaixe · abstracao: teste numérico: vetores oficiais, invariantes, comparação com a implementação de referência · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de mineralogia
- **Enquanto isso (2D):** dois hexágonos em SVG com o transferidor, o ângulo igual

### 4. s4-geodo — externo

- **Ver:** a foto de um geodo de ametista de uma coleção pública · **prioridade:** baixa · **papel:** explica
- **Fonte de verdade:** licenca — foto no Wikimedia Commons (arquivo a escolher) · licença: CC BY-SA 4.0 (Wikimedia Commons; crédito ao fotógrafo)
- **Caminho:** imagem/modelo com licença registrada (CC BY-SA 4.0 (Wikimedia Commons; crédito ao fotógrafo)) em externos/<id>/LICENCA.md; crédito visível · **estimativa:** 40–80 min (US$ 10–20)
- **Portões:** referência/fonte antes · obra: status de domínio público e licença DA REPRODUÇÃO registrados; nada de "recriar" a obra como se fosse ela · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de mineralogia
- **Enquanto isso (2D):** foto do próprio autor, se houver

## O que falta do autor

1. nada

## Ordem sugerida

1. Pedido 1 (s1-quartzo, alta): objeto novo + primitiva, 100–220 min.
2. Pedido 2 (s2-tetraedros, alta): objeto novo + primitiva, 100–220 min.
3. Pedido 3 (s3-steno, media): objeto novo + primitiva, 100–220 min.
4. Pedido 4 (s4-geodo, baixa): externo, 40–80 min.

Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.
